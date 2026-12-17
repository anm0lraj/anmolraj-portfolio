/**
 * Site-wide content. Edit text here; layouts read from this file.
 *
 * Contact and resume values stay `null` until real details are supplied.
 * While `null`, the site shows a clearly marked placeholder instead of a link.
 */

export const profile = {
  name: 'Anmol Raj',
  role: 'Product Designer',
  experienceRole: 'Product/UX Designer',
  experience: '2.5+ years',
  company: 'Ramco Systems',
  location: 'Bangalore, India (hybrid)',
  education: {
    school: 'SASTRA University',
    degree: 'B.Tech in Computer Science Engineering',
    specialisation: 'Cyber Security and Blockchain Technology',
  },
  positioning:
    'I design scalable enterprise experiences by combining product thinking, systems thinking, and technical understanding.',
};

export const hero = {
  eyebrow: 'Product designer · Enterprise UX · Systems',
  headline: 'Designing complex products into clear, scalable experiences.',
  /** The hero's swapping phrase: "Designing ___ into clear, scalable experiences." The first is the brief's own wording. */
  rotating: ['complex products', 'enterprise workflows', 'design systems', 'AI-assisted tools'],
  intro:
    'I’m a Product Designer with 2.5+ years of experience working across enterprise products, design systems, and AI-assisted workflows. I enjoy simplifying complex business processes and connecting thoughtful UX with practical implementation.',
};

export const contact: {
  email: string | null;
  linkedin: string | null;
  resume: string | null;
} = {
  /** e.g. 'name@example.com' — replaces the [ADD EMAIL] placeholder. */
  email: null,
  /** Full URL, e.g. 'https://www.linkedin.com/in/…' — replaces [ADD LINKEDIN URL]. */
  linkedin: null,
  /** Path to a PDF in /public, e.g. '/Anmol_Raj_Resume.pdf' — replaces [ADD RESUME PDF]. */
  resume: null,
};

export const placeholders = {
  email: '[ADD EMAIL]',
  linkedin: '[ADD LINKEDIN URL]',
  resume: '[ADD RESUME PDF]',
  screenshot: '[ADD APPROVED PROJECT SCREENSHOT]',
  recording: '[ADD SCREEN RECORDING]',
  outcome: '[ADD VERIFIED OUTCOME]',
  timeline: '[Add confirmed timeline]',
};

export const experience = {
  company: 'Ramco Systems',
  role: 'Product/UX Designer',
  duration: '2.5+ years',
  /** Joined mid-March 2024 as an intern, full time after four months. */
  timeline: [
    { period: 'Jul 2024 to present', role: 'Product/UX Designer, full time' },
    { period: 'Mar 2024 to Jul 2024', role: 'UX Design Intern' },
  ],
  points: [
    'Enterprise products across SRP, HRP, ERP, Logistics and Aviation',
    'RXD Design System: components, colour tokens and a documentation portal',
    'AI-assisted design, including aviation application designs created with Claude',
    'Cross-functional collaboration and mentoring',
  ],
};

export const capabilities = [
  {
    group: 'Product & UX',
    items: ['UX/UI Design', 'User Flows', 'Information Architecture', 'Enterprise Workflow Design', 'Prototyping'],
  },
  {
    group: 'Design systems',
    items: ['Component Design', 'Reusable Patterns', 'Accessibility', 'Design Documentation'],
  },
  {
    group: 'Design & build tools',
    items: ['Figma', 'Framer', 'HTML', 'CSS', 'JavaScript', 'React'],
  },
  {
    group: 'AI-assisted workflow',
    items: ['Lovable', 'Figma Make', 'GitHub Copilot', 'NotebookLM', 'Claude Code'],
  },
];

export const about = {
  intro: [
    'I’m Anmol, a Product Designer with an engineering background and 2.5+ years of experience at Ramco Systems. I work across enterprise UX, design systems, and AI-assisted experiences.',
    'My engineering education helps me understand implementation constraints and collaborate closely with developers. My design practice focuses on making complex workflows clearer, building reusable patterns, and creating experiences that work beyond the screen.',
  ],
  /** How Anmol's design tools changed over time (design work in general, not RXD). */
  toolShift: [
    { stage: 'Started with', tool: 'Figma', body: 'Design work in Figma.' },
    { stage: 'Then', tool: 'Lovable', body: 'Moved design work to Lovable.' },
    { stage: 'Now', tool: 'Claude', body: 'Designing fully with Claude.' },
  ],
  /** Broader Ramco work, from the chat context. Not featured as case studies. */
  otherWork: [
    'HRP modernization: payroll inputs, SPOC and FC app screens, bulk data upload',
    'Logistics: resource and vehicle masters, a division, location and role side drawer',
    'Optiverse: Figma design and a Framer website for AI-driven cement process optimization',
    'Aviation: application designs created with Claude, using Ramco’s components, patterns and layouts',
    'Payroll compliance pages, Ramco Cements mobile screens and other aviation pages',
    'Design-team knowledge sessions and support for new members',
  ],
};
