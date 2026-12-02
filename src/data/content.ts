/**
 * ─────────────────────────────────────────────────────────────────────────────
 *  SITE CONTENT: edit everything here. Components only render this data.
 *
 *  Search for "TODO" to find every placeholder that still needs your input.
 * ─────────────────────────────────────────────────────────────────────────────
 */

/* ── Site / SEO ─────────────────────────────────────────────────────────── */

export const site = {
  name: 'Khalil Bou Khalil',
  title: 'Khalil Bou Khalil · AI Engineer',
  description:
    'AI Engineer turning business needs into production AI systems: agents, RAG, LLM routing and automation, with governance built in. M2 AI student at CNAM Paris, available for a 6-month internship from January 2027.',
  /** Absolute URL of the deployed site (trailing slash). Used for canonical, OG and sitemap. */
  url: 'https://khalil-boukhalil.github.io/Portfolio/',
  /** Open Graph image, relative to `url`. Regenerate with `npm run assets`. */
  ogImage: 'og-image.png',
  locale: 'en_US',
  themeColor: '#0a0a0b',
  /** File in /public. TODO: add public/Khalil_Bou_Khalil_CV.pdf */
  cvFile: 'Khalil_Bou_Khalil_CV.pdf',
  location: 'Paris, France',
}

/* ── Navigation ─────────────────────────────────────────────────────────── */

export const nav = [
  { id: 'about', label: 'About' },
  { id: 'experience', label: 'Experience' },
  { id: 'projects', label: 'Projects' },
  { id: 'skills', label: 'Skills' },
  { id: 'education', label: 'Education' },
  { id: 'languages', label: 'Languages' },
  { id: 'contact', label: 'Contact' },
] as const

/* ── Section headings (mono label + headline) ───────────────────────────── */

export const sections = {
  about: { index: '01', label: 'About', title: 'Engineering AI that fits the business it serves.' },
  experience: { index: '02', label: 'Experience', title: 'From workflow analysis to production systems.' },
  projects: { index: '03', label: 'Selected projects', title: 'Systems I have designed and built.' },
  skills: { index: '04', label: 'Skills', title: 'Technical depth with business context.' },
  education: { index: '05', label: 'Education', title: 'Academic foundation.' },
  languages: { index: '06', label: 'Languages', title: 'Working languages.' },
  contact: { index: '07', label: 'Contact', title: "Let's build something that ships." },
}

/* ── Hero ───────────────────────────────────────────────────────────────── */

export const hero = {
  /** Small status chip above the name. */
  status: 'available · Jan 2027 · Paris',
  name: 'Khalil Bou Khalil',
  roles: ['AI Engineer', 'AI Business Analysis', 'Generative AI'],
  /** Typed line under the name: cycles through these words. */
  typed: { prefix: 'building', words: ['AI agents', 'RAG pipelines', 'LLM routing', 'workflow automation', 'AI governance'] },
  pitch:
    'I turn business needs into production AI systems: agents, RAG, LLM routing and automation, with governance built in.',
  specs: [
    { label: 'Status', value: 'Open to a 6-month internship' },
    { label: 'From', value: 'January 2027' },
    { label: 'Based in', value: 'Paris, France' },
  ],
  /**
   * LLM router visualization. Purely a simulation: every number it shows is
   * generated in the browser and labelled "SIMULATION · illustrative".
   */
  router: {
    title: 'router.live',
    tag: 'SIMULATION · illustrative',
    sources: ['chat', 'agent', 'batch'],
    models: ['GPT', 'Claude', 'Gemini'],
    intents: ['classify', 'summarise', 'extract', 'draft', 'reason', 'code', 'translate'],
    priorities: ['cost', 'latency', 'quality'],
  },
  cta: {
    primary: { label: 'View work', href: '#projects' },
    cv: { label: 'Download CV' },
    contact: { label: 'Contact', href: '#contact' },
  },
}

/* ── About ──────────────────────────────────────────────────────────────── */

export const about = {
  paragraphs: [
    'I am an M2 student in Artificial Intelligence at CNAM Paris with a hybrid profile: I build AI systems end to end, and I also do the business-analysis work that decides what should be built in the first place: mapping workflows, defining requirements and shaping AI roadmaps.',
    'I founded Tyrvon, an AI solutions company building agents, workflow automation and custom AI platforms for businesses. I am available for a 6-month internship in Paris from January 2027.',
  ],
  facts: [
    { label: 'Studying', value: 'M2 AI · CNAM Paris' },
    { label: 'Profile', value: 'Engineering + Business Analysis' },
    { label: 'Founder', value: 'Tyrvon' },
    { label: 'Available', value: 'Jan 2027 · 6 months · Paris' },
  ],
}

/* ── Experience ─────────────────────────────────────────────────────────── */

export type Link = { label: string; href: string }

export type Experience = {
  role: string
  company: string
  location?: string
  period: string
  summary?: string
  tagline?: string
  bullets?: string[]
  /** Labelled highlights rendered with a mono tag (e.g. RAG, ROUTING). */
  highlights?: { label: string; text: string }[]
  clients?: string[]
  links?: Link[]
  tags?: string[]
  current?: boolean
}

export const experience: Experience[] = [
  {
    role: 'Founder',
    company: 'Tyrvon',
    period: '2026 – Present',
    current: true,
    tagline: 'Intelligence, engineered.',
    summary:
      'AI solutions company building AI agents, workflow automation and custom AI platforms for businesses.',
    clients: ['CTC-ARCH', 'DIA Construction'],
    links: [
      { label: 'tyrvon.com', href: 'https://tyrvon.com' },
      { label: 'LinkedIn', href: 'https://www.linkedin.com/company/tyrvon' },
    ],
  },
  {
    role: 'AI Engineer Intern',
    company: 'CTC-ARCH Pty Ltd',
    location: 'Remote · Sydney, Australia',
    period: 'Jul 2026 – Nov 2026',
    bullets: [
      'Analysed workflows across four business areas (architecture, construction, estimating, operations) to identify AI use cases, define requirements and build an AI transformation roadmap.',
      'Designed an internal AI platform of 11 services; personally built six core services automating workflows and centralising company knowledge for ~12 employees.',
    ],
    highlights: [
      {
        label: 'RAG',
        text: 'Question answering over company PDF, Word and Excel files.',
      },
      {
        label: 'Routing',
        text: 'Multi-model LLM routing system (inspired by RouteLLM and Arch-Router): intent-based model selection optimising cost, quality and latency across OpenAI, Anthropic and Google models; evaluated on ~400 benchmark samples and eight routing signals.',
      },
      {
        label: 'Governance',
        text: 'Role-based access, human review, employee quotas, audit logs, usage monitoring and cost tracking.',
      },
    ],
  },
  {
    role: 'AI Agents Developer Intern',
    company: 'Safo Systems',
    location: 'Tripoli, Lebanon',
    period: 'Jul 2025 – Sep 2025',
    bullets: [
      'Built Python multi-agent workflows for document generation: drafting, validation and human approval.',
      'Worked with LLM APIs, tool calling and backend integration.',
    ],
    tags: ['Python', 'Multi-agent', 'Tool calling', 'LLM APIs'],
  },
  {
    role: 'Full-Stack Developer Intern',
    company: 'MA Tech',
    location: 'Minieh-Dannieh, Lebanon',
    period: 'Jun 2024 – Sep 2024',
    bullets: ['Built React.js and Node.js features: dashboards, backend services and APIs.'],
    tags: ['React.js', 'Node.js', 'REST APIs'],
  },
]

/* ── Projects ───────────────────────────────────────────────────────────── */

export type Project = {
  title: string
  context?: string
  problem: string
  solution: string
  result: string
  /** Short pipeline rendered as a mini flow diagram on the card. */
  flow: string[]
  stack: string[]
  /** TODO: paste the repository URL. Leave '' to show "link pending". */
  github: string
  /** TODO: optional screenshot path in /public (e.g. 'projects/router.png'). */
  image?: string
}

/*
 * NOTE: problem / solution / result wording below is drafted only from the facts
 * in your brief. Review it, and add real outcomes or metrics if you have them.
 */
export const projects: Project[] = [
  {
    title: 'Multi-Model LLM Router',
    context: 'Built during the CTC-ARCH internship',
    problem:
      'Sending every request to the same model wastes money on simple tasks and under-serves hard ones.',
    solution:
      'Intent-based routing, inspired by RouteLLM and Arch-Router, that selects a model per request across OpenAI, Anthropic and Google to balance cost, quality and latency.',
    result:
      'Evaluated on ~400 benchmark samples and eight routing signals; part of the internal AI platform used at CTC-ARCH.',
    flow: ['request', 'intent + signals', 'router', 'model'],
    stack: ['LLM routing', 'OpenAI', 'Anthropic', 'Google', 'Evaluation'],
    github: '', // TODO: add GitHub link
    image: undefined, // TODO: add screenshot
  },
  {
    title: 'DocuRAG',
    context: 'Document Q&A with source citations',
    problem: 'Answers drawn from internal documents are only useful if people can verify where they came from.',
    solution:
      'Hybrid retrieval combining FAISS vector search with BM25 keyword search, returning answers with source citations, behind JWT auth and rate limiting.',
    result: 'Every answer links back to its sources; packaged with Docker for repeatable deployment.',
    flow: ['documents', 'FAISS + BM25', 'LLM', 'cited answer'],
    stack: ['Python', 'FastAPI', 'React', 'FAISS', 'BM25', 'JWT', 'Docker'],
    github: '', // TODO: add GitHub link
    image: undefined, // TODO: add screenshot
  },
  {
    title: 'GenAI Multi-Agent Automation System',
    context: 'Extraction, drafting and human validation',
    problem: 'Document workflows need automation, but the final call has to stay with a person.',
    solution:
      'Three LLM agents handle extraction, drafting and human validation, with a FastAPI backend and a Streamlit review UI.',
    result: 'Non-technical users can review and approve agent output without touching code.',
    flow: ['extract', 'draft', 'human review', 'approved'],
    stack: ['Python', 'FastAPI', 'Streamlit', 'LLM agents', 'Human-in-the-loop'],
    github: '', // TODO: add GitHub link
    image: undefined, // TODO: add screenshot
  },
  {
    title: 'Tyrvon Atlas',
    context: 'Desktop app',
    problem: 'Progress across interdependent pieces of work is hard to keep accurate by hand.',
    solution: 'A desktop app with a dependency graph where progress rolls up automatically.',
    result: 'Built with Tauri v2, React and SQLite as a native desktop application.',
    flow: ['tasks', 'dependency graph', 'progress rollup'],
    stack: ['Tauri v2', 'React', 'SQLite'],
    github: '', // TODO: add GitHub link
    image: undefined, // TODO: add screenshot
  },
]

/* ── Skills ─────────────────────────────────────────────────────────────── */

export const skills: { group: string; items: string[] }[] = [
  {
    group: 'Business Analysis & AI Governance',
    items: [
      'Requirements',
      'Workflow analysis',
      'Stakeholder communication',
      'AI use-case identification',
      'AI roadmaps',
      'ROI & cost assessment',
      'AI governance',
      'Human-in-the-loop',
    ],
  },
  {
    group: 'Data Science & ML',
    items: ['Python', 'SQL', 'Data preprocessing', 'Model evaluation', 'Scikit-learn', 'PyTorch', 'TensorFlow'],
  },
  {
    group: 'Generative AI',
    items: [
      'LLM APIs (OpenAI, Anthropic, Google)',
      'RAG',
      'AI agents',
      'Multi-model routing',
      'Prompt engineering',
    ],
  },
  {
    group: 'Software Engineering',
    items: ['FastAPI', 'Next.js', 'React', 'REST APIs', 'PostgreSQL', 'pgvector', 'FAISS', 'Docker', 'Git', 'Linux'],
  },
]

/* ── Education ──────────────────────────────────────────────────────────── */

export const education = [
  {
    school: 'CNAM Paris',
    degree: "Master's in AI for Connected Industries (AI4CI)",
    period: '2024 – Present',
    current: true,
  },
  {
    school: 'Lebanese International University',
    degree: 'BSc Computer Science',
    period: '2021 – 2024',
  },
]

/* ── Languages ──────────────────────────────────────────────────────────── */

export const languages = [
  { name: 'Arabic', level: 'Native' },
  { name: 'English', level: 'B2 · Professional' },
  { name: 'French', level: 'B1' },
]

/* ── Contact ────────────────────────────────────────────────────────────── */

export const contact = {
  text: 'Open to a 6-month AI engineering internship in Paris from January 2027. The fastest way to reach me is email.',
  email: 'khalil_bou_khalil@hotmail.com',
  links: [
    { label: 'LinkedIn', handle: 'in/khalilbou-khalil', href: 'https://www.linkedin.com/in/khalilbou-khalil' },
    { label: 'GitHub', handle: 'Khalil-Boukhalil', href: 'https://github.com/Khalil-Boukhalil' },
  ],
}
