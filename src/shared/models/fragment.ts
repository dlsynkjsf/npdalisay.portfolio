/** The element id a URL fragment points at: `#%65ducation` → `education`. Malformed escapes yield ''. */
export function fragmentId(hash: string): string {
  try {
    return decodeURIComponent(hash.replace(/^#/, ''));
  } catch {
    return '';
  }
}
