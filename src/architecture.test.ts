import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { dirname, join, relative, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import ts from 'typescript';
import { expect, test } from 'vitest';

const src = fileURLToPath(new URL('.', import.meta.url));
const features = join(src, 'features');
const featureAlias = '@/src/features';

function sourceFiles(directory: string): string[] {
  if (!existsSync(directory)) return [];

  return readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const file = join(directory, entry.name);
    if (entry.isDirectory()) return sourceFiles(file);
    return /\.tsx?$/.test(entry.name) && !entry.name.endsWith('.test.ts')
      ? [file]
      : [];
  });
}

function readSource(file: string) {
  const source = readFileSync(file, 'utf8');
  return {
    file,
    path: relative(src, file).split(sep).join('/'),
    source,
    imports: ts
      .preProcessFile(source, true, true)
      .importedFiles.map(({ fileName }) => fileName),
  };
}

const featureFiles = sourceFiles(features).map(readSource);
const sharedFiles = sourceFiles(join(src, 'shared')).map(readSource);
const files = [...featureFiles, ...sharedFiles];

test('models files are .ts and stay pure', () => {
  const violations: string[] = [];
  for (const { path, source, imports } of files.filter(({ path }) =>
    path.includes('/models/'),
  )) {
    if (!path.endsWith('.ts')) violations.push(`${path}: models must use .ts`);
    for (const specifier of imports) {
      if (/^(?:react(?:\/|$)|react-dom$|motion\/react$)/.test(specifier)) {
        violations.push(`${path}: imports ${specifier}`);
      }
    }
    if (/\b(?:window|document)\./.test(source))
      violations.push(`${path}: uses window or document`);
  }
  expect(violations).toEqual([]);
});

test('models and view models do not depend on higher UI layers', () => {
  const violations: string[] = [];
  for (const { path, imports } of files) {
    const model = path.includes('/models/');
    if (!model && !path.includes('/viewModels/')) continue;
    for (const specifier of imports) {
      if (
        specifier.includes('/views/') ||
        specifier.includes('/components/') ||
        (model &&
          (specifier.includes('/viewModels/') || specifier.includes('/hooks/')))
      ) {
        violations.push(path + ': imports ' + specifier);
      }
    }
  }
  expect(violations).toEqual([]);
});

test('view models leave DOM queries, scrolling and focus to views', () => {
  const violations = files
    .filter(
      ({ path, source }) =>
        path.includes('/viewModels/') &&
        /\bdocument\.|\b(?:querySelector(?:All)?|scrollIntoView|focus)\s*\(/.test(
          source,
        ),
    )
    .map(({ path }) => path);
  expect(violations).toEqual([]);
});

test('shared never imports features', () => {
  const violations: string[] = [];
  for (const { file, path, imports } of sharedFiles) {
    for (const specifier of imports) {
      const target = resolve(dirname(file), specifier);
      if (
        specifier === featureAlias ||
        specifier.startsWith(`${featureAlias}/`) ||
        (/^\.\.?\//.test(specifier) &&
          (target === features || target.startsWith(features + sep)))
      ) {
        violations.push(`${path}: imports ${specifier}`);
      }
    }
  }
  expect(violations).toEqual([]);
});

test('features import other features only through their index', () => {
  const violations: string[] = [];
  for (const { path, imports } of featureFiles) {
    const owner = path.split('/')[1];
    for (const specifier of imports) {
      if (!specifier.startsWith(`${featureAlias}/`)) continue;
      const [target, ...rest] = specifier
        .slice(featureAlias.length + 1)
        .split('/');
      if (!target || target === owner || rest.length)
        violations.push(`${path}: imports ${specifier}`);
    }
  }
  expect(violations).toEqual([]);
});

test('views never touch fetch or storage', () => {
  const violations = files
    .filter(
      ({ path, source }) =>
        path.includes('/views/') &&
        /\b(?:fetch\s*\(|sessionStorage\b|localStorage\b)/.test(source),
    )
    .map(({ path }) => path);
  expect(violations).toEqual([]);
});

test('App imports features only through their index', () => {
  const { imports } = readSource(join(src, 'App.tsx'));
  const violations = imports.filter(
    (specifier) =>
      specifier.startsWith(`${featureAlias}/`) &&
      !/^@\/src\/features\/[^/]+$/.test(specifier),
  );
  expect(violations).toEqual([]);
});
