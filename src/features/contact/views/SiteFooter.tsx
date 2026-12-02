import { personal } from '@/lib/portfolio-data';
import './contact.css';

export function SiteFooter() {
  return (
    <footer className="save-footer">
      <div className="pixel-dither save-footer-edge" aria-hidden="true" />
      <div className="save-content save-footer-content">
        <span>© 2026 {personal.shortName}</span>
        <a href="#top">Back to top ↑</a>
      </div>
    </footer>
  );
}
