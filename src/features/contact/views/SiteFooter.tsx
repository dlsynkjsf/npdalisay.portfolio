import { heroCopy } from '@/lib/portfolio-data';

export function SiteFooter() {
  return (
    <footer className="foot">
      {heroCopy.credit} · <a href="#top">Back to top ↑</a>
    </footer>
  );
}
