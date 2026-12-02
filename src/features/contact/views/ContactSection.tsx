import { ArrowUpRight, Code2, Download, Mail, SquareUserRound } from 'lucide-react';
import { personal, sectionTitles } from '@/lib/portfolio-data';
import { Reveal } from '@/src/shared/components/Reveal';
import { SectionHeading } from '@/src/shared/components/SectionHeading';
import { ContactForm } from './ContactForm';
import './contact.css';

export function ContactSection() {
  return (
    <section className="save-section" id="contact" aria-labelledby="contact-title">
      <div className="save-content">
        <SectionHeading id="contact-title" {...sectionTitles.contact} />

        <div className="save-grid">
          <Reveal className="save-copy" effect="fade">
            <p className="save-lede">
              Have a product to build, a system to improve, or a role where thoughtful engineering matters?
              Send me the context and I&apos;ll get back to you!
            </p>

            <a className="save-email" href={`mailto:${personal.email}`}>
              <Mail aria-hidden="true" />
              <span><small>Email</small>{personal.email}</span>
              <ArrowUpRight aria-hidden="true" />
            </a>

            <ul className="save-links" aria-label="Professional links">
              <li>
                <a className="arcade-button" href={personal.linkedin} target="_blank" rel="noreferrer">
                  <SquareUserRound aria-hidden="true" /> LinkedIn <ArrowUpRight aria-hidden="true" />
                </a>
              </li>
              <li>
                <a className="arcade-button" href={personal.github} target="_blank" rel="noreferrer">
                  <Code2 aria-hidden="true" /> GitHub <ArrowUpRight aria-hidden="true" />
                </a>
              </li>
              <li>
                <a className="arcade-button" href={personal.resume} download>
                  <Download aria-hidden="true" /> Resume
                </a>
              </li>
            </ul>
          </Reveal>

          <Reveal className="save-panel pixel-panel" effect="pop" delay={0.18}>
            <h3 className="save-title-bar">Save slot 01</h3>
            <ContactForm />
          </Reveal>
        </div>
      </div>
    </section>
  );
}
