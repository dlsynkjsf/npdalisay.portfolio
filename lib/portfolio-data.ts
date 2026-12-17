import type { SectionId } from '@/src/shared/models/sections';

export type ZoneId = 'street' | 'shop' | 'server' | 'campus' | 'map' | 'save';

export const sectionTitles = {
  about: { game: 'Meet Player One', plain: 'About me' },
  skills: { game: 'Item shop', plain: 'Skills & tools' },
  party: { game: 'Choose your party', plain: 'The AI I work with' },
  quests: { game: 'World map', plain: 'Education & experience' },
  education: { game: 'Academy', plain: 'Education' },
  experience: { game: 'Missions', plain: 'Experience' },
  projects: { game: 'Stage select', plain: 'Projects' },
  contact: { game: 'Save game', plain: 'Get in touch' },
} satisfies Record<Exclude<SectionId, 'top'>, { game: string; plain: string }>;

export type PartyId = 'claude' | 'openai' | 'copilot' | 'gemini' | 'paseo';

export type PartyMember = { id: PartyId; name: string; via?: string; role: string; line: string };

export const party: PartyMember[] = [
  {
    id: 'claude',
    name: 'Claude',
    via: 'Claude Code',
    role: 'Main coder',
    line: 'My main coding partner, building and refactoring in the terminal.',
  },
  {
    id: 'openai',
    name: 'ChatGPT',
    via: 'Codex',
    role: 'Researcher',
    line: 'Where I send research: digging through docs and comparing options.',
  },
  {
    id: 'copilot',
    name: 'GitHub Copilot',
    role: 'Backup',
    line: 'The backup when I want a second agent on the job.',
  },
  {
    id: 'gemini',
    name: 'Gemini',
    role: 'Everyday sidekick',
    line: 'Quick everyday questions and the small stuff.',
  },
];

export const commandCenter: PartyMember = {
  id: 'paseo',
  name: 'Paseo',
  role: 'Command center',
  line: 'The agent orchestrator I run my coding agents from: one console for Claude Code, Codex, and Copilot.',
};

export const heroCopy = {
  fullName: 'Nikolas Josef Dalisay',
  ledeBefore: "I'm a ",
  ledeStrong: 'full-stack developer',
  ledeAfter: ' and Computer Science student building secure, human-centered products from interface to infrastructure.',
  ribbonBoxed: 'Full-Stack',
  ribbonRest: 'Developer',
  credit: '© Nikolas Josef Dalisay 2026',
  start: 'Press Start',
  motto: 'Define, align, streamline, refine.',
};

export const personal = {
  name: 'Nikolas Josef Dalisay',
  role: 'Full-Stack Developer',
  email: 'npdalisay@gmail.com',
  location: 'Bulacan, Philippines',
  availability: 'Available for opportunities!',
  linkedin: 'https://www.linkedin.com/in/npdalisay/',
  github: 'https://github.com/dlsynkjsf',
  resume: '/assets/Dalisay-Nikolas-Josef-P-Resume.pdf',
};

/** Short descriptions for the About menu. */
export const aboutMenu = {
  profile: 'I build projects and play games.',
  motto: 'Always take that step, then refine and fix it in the process.',
  resume: 'A senior student putting myself out there.',
  lookingFor: ['Full-stack', 'Freelance', 'Internship / OJT', 'Data science', 'QA'],
  portrait: '/assets/profile/portrait-halftone.png',
};

export const aboutCopy = [
  'I focus on translating complex requirements into seamless digital experiences, ensuring every detail is thoughtfully designed — from the underlying database schema to the final user interaction.',
  'My recent work spans AI-assisted data engineering, multi-modal machine learning, discord bots, and client-facing business systems. I am at my best when I can connect technical architecture, product thinking, and clear collaboration.',
  'Outside of work and classes, you will see me dive into open-world games like Wuthering Waves, catching up on the latest contents from Stray Kids and RIIZE, or just doomscrolling through Tiktok and Reddit...',
];

export const skillGroups = [
  {
    label: 'Languages',
    skills: ['Python', 'Java', 'JavaScript', 'TypeScript', 'PHP', 'Dart', 'HTML', 'CSS'],
  },
  {
    label: 'Frameworks & Runtime',
    skills: ['React', 'Node.js', 'Spring Boot', 'Flutter', 'Tailwind CSS', 'Vite', 'Motion', 'Apache Airflow'],
  },
  {
    label: 'Cloud, Data & DevOps',
    skills: ['AWS', 'Firebase', 'Supabase', 'Vercel', 'PostgreSQL', 'MySQL', 'Docker', 'Git'],
  },
  {
    label: 'Tools, Design & Productivity',
    skills: ['Postman', 'Bruno', 'n8n', 'Figma', 'Canva', 'Adobe Premiere Pro', 'Google Workspace', 'Microsoft Office'],
  },
];

export const education = [
  {
    period: '2023 — Present',
    school: 'University of Santo Tomas',
    program: 'Bachelor of Science in Computer Science (Data Science Track)',
    /** Quest-log label. */
    short: 'BS Computer Science',
    highlights: ['Cumulative GWA: 1.28', 'DOST Merit Scholar'],
  },
  {
    period: '2023',
    school: 'Immaculate Conception Child Development Center, Inc.',
    program: 'Science, Technology, Engineering, and Mathematics',
    short: 'STEM Track',
    highlights: ['With High Honors'],
  },
];

export const experience = [
  {
    period: 'Sept — Dec 2026',
    role: 'Full-Stack Developer Intern',
    organization: 'Alphaexplora IT Services',
    detail:
      'Developed high-performance full-stack applications by integrating React UIs with Node.js REST APIs and PostgreSQL.',
  },
  {
    period: 'May — Aug 2026',
    role: 'Data Modeling Intern',
    organization: 'Eskwelabs',
    detail:
      'Architected an AI-driven course proposal with n8n and Google Workspace, translating iterative research into a production-ready data engineering framework.',
  },
  {
    period: 'Aug 2026 — Present',
    role: 'Auditor',
    organization: 'UST Computer Science Society',
    detail:
      'Audits financial records, event budgets, and expenditure reports to maintain transparency and compliance with university guidelines.',
  },
  {
    period: 'Aug 2025 — May 2026',
    role: '3rd-Year Level Representative',
    organization: 'UST Computer Science Society',
    detail:
      'Represented student concerns and led departmental initiatives including CodeSprint, the CS Research Colloquium, and OlympiCSS.',
  },
  {
    period: 'Sep 2024 — May 2025',
    role: 'Executive Associate',
    organization: 'UST Computer Science Society',
    detail:
      'Supported student advocacy and coordinated planning, logistics, and delivery for batch-wide academic events.',
  },
];

export type Project = {
  number: string;
  title: string;
  subtitle: string;
  summary: string;
  stack: string[];
  challenge: string;
  role: string;
  approach: string;
  outcome: string;
  /** Who can see the code: Public needs a public `repositoryUrl`. Drives the stage chip. */
  status: 'Public' | 'Private' | 'NDA';
  accessNote?: string;
  image?: string;
  imageFocus?: 'word-tiles';
  repositoryUrl?: string;
  websiteUrl?: string;
  placeholder?: boolean;
};

export const projects: Project[] = [
  {
    number: '01',
    title: 'SeePAT',
    subtitle: 'Multi-modal synthetic media forensics',
    summary:
      'A thesis-led forensic framework that studies biological speech constraints and micro-temporal sync gaps to support synthetic media analysis.',
    stack: ['Python', 'Machine Learning', 'Neural Networks', 'Computer Vision', 'NLP'],
    challenge:
      'Synthetic media detection needs signals that remain useful as generation models improve. The project investigates biological timing constraints as a harder-to-fake forensic clue.',
    role: 'Project leader responsible for research direction, system framing, coordination, and end-to-end development.',
    approach:
      'Combine audio-visual feature extraction with multi-modal analysis, then evaluate micro-temporal inconsistencies against biologically grounded speech behavior.',
    outcome:
      'Research and implementation are ongoing. Evaluation metrics, findings, and publication details will be added as the study progresses.',
    status: 'Public',
    image: '/assets/projects/seepat-cover.webp',
    repositoryUrl: 'https://github.com/dlsynkjsf/SeePAT',
  },
  {
    number: '02',
    title: 'MaridOne',
    subtitle: 'HRIS and payroll management system',
    summary:
      'A secure, custom HR and payroll platform created for Marid Industries with a modern React interface and a structured Spring Boot backend.',
    stack: ['React', 'Spring Boot', 'PostgreSQL'],
    challenge:
      'Translate an organization’s payroll and HR processes into a maintainable system while preserving accuracy, security, and alignment with client expectations.',
    role: 'Project leader overseeing technical delivery, client communication, and the complete software development lifecycle.',
    approach:
      'Model business rules in a Java service layer, use PostgreSQL for durable records, and build task-focused React interfaces for day-to-day operations.',
    outcome:
      'Delivered through final defense with a secure backend, modern frontend, and consistent client alignment throughout development.',
    status: 'NDA',
    accessNote: 'Confidential under a non-disclosure agreement.',
    image: '/assets/projects/maridone-cover.png',
  },
  {
    number: '03',
    title: 'ShopZada',
    subtitle: 'Data warehousing project',
    summary:
      'An academic data warehousing solution designed to consolidate scattered departmental records into a unified, reliable system.',
    stack: ['Python', 'PostgreSQL', 'Docker', 'Apache Airflow', 'Data Warehousing'],
    challenge:
      'Consolidating fragmented data from various departments into a single source of truth while ensuring the infrastructure remains highly scalable and easy to deploy.',
    role: 'Project leader directing the end-to-end design, development, and team coordination.',
    approach:
      'Modeled the data warehouse using the Kimball dimensional methodology and architected a fully containerized environment using Docker Compose and PostgreSQL.',
    outcome:
      'Successfully delivered a unified data system with a highly scalable, containerized architecture that ensures consistent deployment.',
    status: 'Public',
    image: '/assets/projects/shopzada-cover.png',
    repositoryUrl: 'https://github.com/dlsynkjsf/dwh_finalproject_3csd_group_octobots',
    websiteUrl: 'https://app.powerbi.com/links/XN4sIE0wZC?ctid=2840082d-702c-4fb1-9885-abddd1ddaa1e&pbi_source=linkShare',
  },
  {
    number: '04',
    title: 'TermGuessr',
    subtitle: 'Wordle-inspired mobile word game',
    summary:
      'A Wordle-inspired Flutter game built as our Mobile Programming final project, where players guess a five-letter word in six attempts.',
    stack: ['Flutter', 'Dart', 'Firebase'],
    challenge:
      'Recreate the core Wordle gameplay with accurate letter feedback, repeated-letter handling, and consistent game state across guesses.',
    role: 'Backend developer responsible for all core gameplay features. Additional features, including authentication and player progression, were implemented by my backend teammate.',
    approach:
      'Implemented the Dart game model and controller for word selection, guess input and length validation, letter evaluation, keyboard feedback, win/loss detection, and game resets.',
    outcome:
      'Delivered the complete core Wordle-style gameplay, which the team extended with Firebase accounts and persistent XP and level tracking for the final project.',
    status: 'Public',
    image: '/assets/projects/termguessr-cover.png',
    imageFocus: 'word-tiles',
    repositoryUrl: 'https://github.com/dlsynkjsf/mobprog_group5_finalproj/',
  },
  {
    number: '05',
    title: 'BoneAppetite',
    subtitle: 'Dog-friendly restaurant locator',
    summary:
      'A responsive web application built during DLSU HackerCup 2025 that helps pet owners discover dog-friendly dining options across the Philippines.',
    stack: ['JavaScript', 'Tailwind CSS', 'Supabase'],
    challenge:
      'Addressing the lack of accessible, centralized information regarding pet-friendly dining options while delivering a functional prototype under strict hackathon time constraints.',
    role: 'Frontend Developer responsible for prototyping and delivering an intuitive, user-focused web interface.',
    approach:
      'Leveraged JavaScript and Tailwind CSS for rapid frontend development, integrating with Supabase to manage and retrieve location and amenity data seamlessly.',
    outcome:
      'Prototyped and delivered a highly responsive, centralized platform during the hackathon, providing a valuable tool for pet owners.',
    status: 'Public',
    image: '/assets/projects/boneappetite-cover.webp',
    repositoryUrl: 'https://github.com/crstntaro/SajaBoysRepo',
    websiteUrl: 'https://crstntaro.github.io/SajaBoysRepo/',
  },
];
