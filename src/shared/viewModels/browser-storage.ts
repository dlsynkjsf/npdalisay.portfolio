/** Accessing a storage property can throw before the first read in a restricted browser. */
export function browserStorage(
  key: 'localStorage' | 'sessionStorage',
): Storage | undefined {
  try {
    return window[key];
  } catch {
    return undefined;
  }
}
