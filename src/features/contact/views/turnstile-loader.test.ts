import { expect, test } from 'vitest';
import { loadTurnstile } from './turnstile-loader';

function fakeDoc(script?: EventTarget & { dataset: Record<string, string> }) {
  return { querySelector: () => script ?? null } as unknown as Document;
}

function fakeScript(dataset: Record<string, string> = {}) {
  return Object.assign(new EventTarget(), { dataset });
}

test('resolves immediately when the API is already present', async () => {
  const api = {} as never;
  await expect(loadTurnstile(fakeDoc(), { turnstile: api })).resolves.toBe(api);
});

test('rejects at once when a tagged script already errored', async () => {
  const script = fakeScript({ turnstileScript: 'true', turnstileState: 'error' });
  await expect(loadTurnstile(fakeDoc(script), {})).rejects.toThrow('could not be loaded');
});

test('resolves on load and marks the script', async () => {
  const script = fakeScript({ turnstileScript: 'true' });
  const win: { turnstile?: never } = {};
  const loading = loadTurnstile(fakeDoc(script), win);
  const api = {} as never;
  win.turnstile = api;
  script.dispatchEvent(new Event('load'));
  await expect(loading).resolves.toBe(api);
  expect(script.dataset.turnstileState).toBe('loaded');
});

test('aborting detaches listeners and rejects', async () => {
  const script = fakeScript({ turnstileScript: 'true' });
  const controller = new AbortController();
  const loading = loadTurnstile(fakeDoc(script), {}, controller.signal);
  controller.abort();
  await expect(loading).rejects.toThrow('aborted');
  script.dispatchEvent(new Event('error'));
  expect(script.dataset.turnstileState).toBeUndefined();
});

test('records a script failure that happens after an aborted load', async () => {
  const created = Object.assign(new EventTarget(), { dataset: {} as Record<string, string>, src: '', async: false, defer: false });
  let attached: typeof created | null = null;
  const doc = {
    querySelector: () => attached,
    createElement: () => created,
    head: { append: (el: typeof created) => { attached = el; } },
  } as unknown as Document;
  const controller = new AbortController();
  const first = loadTurnstile(doc, {}, controller.signal);
  controller.abort();
  await expect(first).rejects.toThrow('aborted');
  created.dispatchEvent(new Event('error'));
  await expect(loadTurnstile(doc, {})).rejects.toThrow('could not be loaded');
});
