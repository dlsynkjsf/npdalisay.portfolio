import { heroCopy } from '@/lib/portfolio-data';

export function SiteFooter() {
  return (
    <footer className="foot">
      <span>{heroCopy.credit}</span>
      <a href="#top">Back to top ↑</a>
    </footer>
  );
}
