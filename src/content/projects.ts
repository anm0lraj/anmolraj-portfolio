/**
 * Case-study content. Each project fills the same template
 * (src/pages/work/[slug].astro), so every case study keeps one structure.
 *
 * Content integrity: no metrics, dates, team sizes or business outcomes are
 * stated here. Add measured results to `verifiedOutcomes` only with evidence.
 * Add approved, sanitized images by setting `image` on a solution area
 * (file in /public/work/<slug>/).
 */

export interface SolutionArea {
  title: string;
  body: string;
  /** Path in /public once an approved, sanitized visual exists. */
  image?: { src: string; alt: string; width: number; height: number };
  /** What the visual slot should eventually hold. */
  assetNote: string;
}

export interface Project {
  slug: string;
  number: string;
  title: string;
  cardDescription: string;
  tags: string[];
  /** Shown in the hero when the work was not shipped as described. */
  status?: { label: string; note: string };
  summary: string;
  glance: { label: string; value: string | null }[];
  context: string[];
  problem: string[];
  role: string[];
  constraints: string[];
  approach: string[];
  decisions: { title: string; body: string }[];
  solutions: SolutionArea[];
  outcomes: string[];
  /** Measured results with evidence only. Empty shows a placeholder. */
  verifiedOutcomes: string[];
  reflection: string;
  /** Words drawn in the card's typographic placeholder. Real project vocabulary, not UI. */
  cardVisual: { caption: string; items: string[] };
  /** Renders a labelled conceptual diagram (AI-Assisted ERP only). */
  conceptDiagram?: boolean;
  seoDescription: string;
}

export const projects: Project[] = [
  {
    slug: 'srp-modernization',
    number: '01',
    title: 'SRP: Modernized Product Experience',
    cardDescription:
      'Modernizing core enterprise workflows across resource planning, employee management, time, attendance, billing, and applicant management.',
    tags: ['Enterprise UX', 'Product Design', 'Workflow Modernization'],
    summary:
      'Bringing consistency and clearer structure to six core modules of an enterprise service resource planning product.',
    glance: [
      { label: 'Product', value: 'SRP, Service Resource Planning (Ramco Systems)' },
      { label: 'Role', value: 'Product/UX Designer' },
      { label: 'Scope', value: 'Six core modules, from employee records to bulk invoicing' },
      { label: 'Timeline', value: null },
    ],
    context: [
      'SRP is an enterprise product supporting service resource planning and related operational workflows.',
      'My work involved modernizing multiple core modules and bringing greater consistency and usability to complex enterprise experiences.',
    ],
    problem: [
      'Enterprise workflows can involve dense information, multiple dependencies, and operationally important actions.',
      'The challenge was to make these workflows easier to understand and use while supporting consistency and implementation constraints.',
    ],
    role: [
      'Led design work across the six SRP modules listed below.',
      'Worked through stakeholder discussions and requirement clarification.',
      'Explored workflows and translated business needs into structured user experiences.',
      'Created reusable patterns and structured designs with rAutoCode compatibility in mind.',
      'Collaborated with developers and stakeholders through reviews and implementation support.',
    ],
    constraints: [
      'Dense, interdependent data where one record affects others downstream.',
      'Operationally important actions, such as billing and invoicing, that need care and clarity.',
      'Consistency across several modules that people use side by side.',
      'Designs that needed to stay compatible with rAutoCode.',
    ],
    approach: [
      'Understand existing workflows and requirements.',
      'Identify usability and consistency opportunities.',
      'Structure information and simplify task flows.',
      'Apply reusable components and interaction patterns.',
      'Review designs with stakeholders and developers.',
    ],
    decisions: [
      {
        title: 'Design whole workflows, not single screens',
        body: 'Each module was mapped from start to finish, including its dependencies and edge cases, before individual screens were designed.',
      },
      {
        title: 'Reuse page structures across modules',
        body: 'Shared layouts and interaction patterns were designed to make modules feel like one product and to reduce one-off decisions.',
      },
      {
        title: 'Design with the build platform in mind',
        body: 'Screens were structured with rAutoCode compatibility in mind, so designs could move into implementation with less reinterpretation.',
      },
      {
        title: 'Review early with developers',
        body: 'Peer, stakeholder and developer reviews were part of the process, not a final handoff step.',
      },
    ],
    solutions: [
      {
        title: 'Employee and applicant management',
        body: 'The records and lists people use to find and update employee and applicant information.',
        assetNote: 'Redesigned employee or applicant screen, sanitized',
      },
      {
        title: 'Time, attendance and overtime',
        body: 'Timesheet, attendance and overtime flows that people return to regularly.',
        assetNote: 'Timesheet or attendance flow, sanitized',
      },
      {
        title: 'Billing consolidation and bulk invoice generation',
        body: 'Bulk actions with financial consequences, where clarity before running matters.',
        assetNote: 'Billing or bulk invoice screen, or its flow diagram',
      },
      {
        title: 'Reusable page structures and patterns',
        body: 'The shared layouts and interaction patterns applied across modules.',
        assetNote: 'Pattern or component examples used across modules',
      },
      {
        title: 'Design-to-development alignment',
        body: 'How designs were structured and reviewed for implementation.',
        assetNote: 'Annotated handoff example or workflow diagram',
      },
    ],
    outcomes: [
      'Modernized several core SRP workflows.',
      'Established more consistent and reusable design patterns across modules.',
      'Supported implementation through stakeholder and developer collaboration.',
      'Structured designs with rAutoCode compatibility in mind.',
    ],
    verifiedOutcomes: [],
    reflection:
      'Enterprise UX requires understanding operational context, dependencies, and edge cases. This work reinforced the importance of designing complete workflows and reusable patterns rather than treating screens in isolation.',
    cardVisual: {
      caption: 'Modules in scope',
      items: [
        'Employee Management',
        'Timesheets',
        'Attendance & Overtime',
        'Billing Consolidation',
        'Bulk Invoice Generation',
        'Applicant Management',
      ],
    },
    seoDescription:
      'Case study: modernizing six core workflows of SRP, an enterprise service resource planning product, by Product Designer Anmol Raj.',
  },
  {
    slug: 'rxd-design-system',
    number: '02',
    title: 'RXD Design System',
    cardDescription:
      'Designing and documenting reusable components and guidelines to support consistency across enterprise products.',
    tags: ['Design Systems', 'Accessibility', 'Documentation'],
    summary:
      'Contributing components, usage guidelines and accessibility knowledge to the design system behind Ramco’s enterprise products.',
    glance: [
      { label: 'Product', value: 'RXD, Ramco’s design system' },
      { label: 'Role', value: 'Product/UX Designer, contributor' },
      { label: 'Scope', value: 'Components, guidelines, HTML/CSS documentation, accessibility' },
      { label: 'Timeline', value: null },
    ],
    context: [
      'RXD is the design system I contributed to at Ramco Systems.',
      'My work focused on component design and enhancement, documentation, usage guidelines, and accessibility awareness.',
    ],
    problem: [
      'A design system needs more than a collection of components.',
      'Teams need clear component behavior, usage guidance, consistency, accessibility considerations, and documentation that makes the system understandable and maintainable.',
    ],
    role: [
      'Designed new components and updated existing ones.',
      'Contributed to component guidelines and design system documentation.',
      'Wrote documentation in HTML and CSS and published it on the internal platform.',
      'Learned and applied accessibility standards relevant to RXD components.',
      'Shared accessibility knowledge with the team through a presentation.',
      'Supported designers and developers in understanding component usage and patterns.',
    ],
    constraints: [
      'Two audiences: designers choosing components and developers building them.',
      'Components used across several enterprise products, so changes travel widely.',
      'Accessibility expectations that need to be part of each component, not an afterthought.',
      'Documentation that has to stay accurate as components change over time.',
    ],
    approach: [
      'Understand the existing component library and how it is used.',
      'Identify gaps or opportunities for component improvements.',
      'Design or refine component structure, states, and variants.',
      'Document usage and implementation considerations.',
      'Share knowledge and support consistent use.',
    ],
    decisions: [
      {
        title: 'Document behavior, not only appearance',
        body: 'Component documentation covered anatomy, variants and interaction states, so usage is clear beyond how a component looks.',
      },
      {
        title: 'Treat accessibility as part of the spec',
        body: 'Accessibility considerations were written into component guidance rather than kept as a separate checklist.',
      },
      {
        title: 'Write documentation in HTML and CSS',
        body: 'Publishing documentation as web pages kept it close to how components are actually built.',
      },
      {
        title: 'Keep track of how components change',
        body: 'Version history was considered so teams can see what changed and why.',
      },
    ],
    solutions: [
      {
        title: 'Component anatomy and variants',
        body: 'How a component is built up, and which variants exist for which use.',
        assetNote: 'Component anatomy or variants screenshot from RXD',
      },
      {
        title: 'Interaction states',
        body: 'Default, hover, focus, disabled and error states, documented together.',
        assetNote: 'State matrix for one component',
      },
      {
        title: 'Form controls and data entry',
        body: 'Patterns for the dense data entry that enterprise products depend on.',
        assetNote: 'Form control examples, sanitized',
      },
      {
        title: 'Accessibility considerations',
        body: 'Accessibility guidance as it appears alongside a component.',
        assetNote: 'Accessibility guidance example or presentation slide',
      },
      {
        title: 'HTML/CSS documentation',
        body: 'The published documentation pages and how they are organized.',
        assetNote: 'Documentation page screenshot',
      },
    ],
    outcomes: [
      'Contributed new and improved components to RXD.',
      'Helped make component usage clearer through documentation and guidelines.',
      'Supported consistency between design and implementation.',
      'Shared accessibility knowledge with the design team.',
    ],
    verifiedOutcomes: [],
    reflection:
      'A design system is an evolving product. Its value depends not only on component quality, but also on documentation, accessibility, collaboration, and how easily teams can apply it.',
    cardVisual: {
      caption: 'Documented for every component',
      items: ['Anatomy', 'Variants', 'States', 'Usage', 'Accessibility'],
    },
    seoDescription:
      'Case study: component design, documentation and accessibility contributions to the RXD Design System, by Product Designer Anmol Raj.',
  },
  {
    slug: 'ai-assisted-erp',
    number: '03',
    title: 'AI-Assisted ERP Experience',
    cardDescription:
      'Exploring AI-assisted and conversational interaction patterns to make complex ERP workflows easier to navigate.',
    tags: ['AI UX', 'Enterprise Software', 'Conversational UX'],
    status: {
      label: 'Design exploration',
      note: 'This is an AI-assisted UX exploration. It does not describe a shipped feature, live integrations or measured results.',
    },
    summary:
      'Exploring how conversational guidance can sit beside structured ERP screens while keeping people in control.',
    glance: [
      { label: 'Product', value: 'ERP workflows (Ramco Systems)' },
      { label: 'Role', value: 'Product/UX Designer' },
      { label: 'Scope', value: 'Conversational UX patterns, guided tasks, AI-assisted design and prototyping' },
      { label: 'Status', value: 'Design exploration' },
      { label: 'Timeline', value: null },
    ],
    context: [
      'This project explores how AI-assisted and conversational interaction patterns can support people working with complex ERP workflows.',
      'The focus is on designing AI as an assistive layer alongside established enterprise interfaces, not as a replacement for them.',
    ],
    problem: [
      'ERP users often work across dense screens, structured data, and multi-step processes.',
      'Some workflows require users to understand where to go, what information is needed, and which action to take next.',
    ],
    role: [
      'Explored AI-assisted UX opportunities for ERP workflows.',
      'Researched and designed conversational UX patterns.',
      'Considered how guided interactions could complement traditional interfaces.',
      'Used AI-enabled design tools, including Lovable, to explore and accelerate design work.',
      'More recently, used Claude to create aviation application designs from Ramco’s existing components, patterns and layouts.',
      'Considered how AI assistance could fit within enterprise product constraints.',
    ],
    constraints: [
      'Enterprise data and actions where mistakes have real consequences.',
      'Users who already know the existing screens and rely on them.',
      'AI output that can be uncertain or wrong, and has to be recoverable.',
      'An exploration, so patterns are concepts rather than a shipped system.',
    ],
    approach: [
      'Assist; do not take control away from the user.',
      'Keep users informed about what AI is doing.',
      'Make suggestions understandable and reviewable.',
      'Preserve manual control and familiar workflows.',
      'Make errors, uncertainty, and recovery paths clear.',
      'Require user confirmation for consequential actions.',
    ],
    decisions: [
      {
        title: 'AI as a layer beside the interface',
        body: 'The assistant sits alongside existing screens instead of replacing them, so familiar workflows stay intact.',
      },
      {
        title: 'Pair answers with structured UI',
        body: 'Conversational responses lead into the relevant form, table or record, where the work is actually done.',
      },
      {
        title: 'Confirm before anything consequential',
        body: 'Suggested actions are shown for review, and nothing with real consequences runs without explicit confirmation.',
      },
      {
        title: 'Always a manual path',
        body: 'People can switch between assisted and manual workflows at any point.',
      },
    ],
    solutions: [
      {
        title: 'Conversational entry point',
        body: 'Where and how someone starts a request in plain language.',
        assetNote: 'Prototype screenshot of the entry point',
      },
      {
        title: 'Guided task flow and contextual suggestions',
        body: 'Step-by-step guidance and suggestions based on where the user is.',
        assetNote: 'Guided flow or suggestion panel from the prototype',
      },
      {
        title: 'AI response paired with structured UI',
        body: 'A response that leads into the structured screen it relates to.',
        assetNote: 'Assistant panel beside an ERP screen',
      },
      {
        title: 'Review and confirmation',
        body: 'The moment before a consequential action, with the option to edit or cancel.',
        assetNote: 'Confirmation and recovery states',
      },
      {
        title: 'AI-assisted design for aviation',
        body: 'Recent work: using Claude to create aviation application designs that stay within Ramco’s components, patterns and layouts.',
        assetNote: 'Aviation application design created with Claude, sanitized',
      },
      {
        title: 'Switching between assisted and manual',
        body: 'Moving between the assistant and the standard workflow without losing context.',
        assetNote: 'Prototype frames showing the switch',
      },
    ],
    outcomes: [
      'Explored practical AI-assisted interaction patterns for ERP.',
      'Developed concepts for combining conversational guidance with structured enterprise UI.',
      'Established UX considerations around user control, clarity, and trust.',
    ],
    verifiedOutcomes: [],
    reflection:
      'AI should reduce friction without hiding system behavior or removing user agency. In enterprise software, trust, traceability, and clear confirmation are as important as conversational convenience.',
    cardVisual: {
      caption: 'Interaction model explored',
      items: ['Ask', 'Suggest', 'Review', 'Confirm', 'Continue manually'],
    },
    conceptDiagram: true,
    seoDescription:
      'Design exploration: conversational, AI-assisted patterns for complex ERP workflows that keep people in control, by Product Designer Anmol Raj.',
  },
];

export const getProject = (slug: string) => projects.find((p) => p.slug === slug);
