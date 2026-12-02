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
  { id: 'tyrvon', label: 'Tyrvon' },
  { id: 'experience', label: 'Experience' },
  { id: 'projects', label: 'Projects' },
  { id: 'skills', label: 'Skills' },
  { id: 'education', label: 'Education' },
  { id: 'contact', label: 'Contact' },
] as const

/* ── Project architecture diagrams ───────────────────────────────────────────
 * Stage labels and tooltips for the interactive diagrams on the project cards
 * and in the case studies. Multi-agent stages follow the GenAi repo README.
 */

export type DiagramStage = { label: string; sub?: string; tip: string }

export const projectDiagrams = {
  docurag: {
    title: 'docurag.pipeline',
    summary:
      'DocuRAG pipeline: a user query is embedded, then searched two ways in parallel, with FAISS vector search and BM25 keyword search. Hybrid fusion merges both result lists, an LLM writes the answer from the retrieved passages, and the answer cites its sources as [1] and [2].',
    stages: {
      query: { label: 'User query', sub: 'question', tip: 'A question about internal documents, asked in plain language.' },
      embed: { label: 'Embedding', sub: 'query vector', tip: 'The query is turned into a vector so it can be compared by meaning.' },
      faiss: { label: 'FAISS', sub: 'vector search', tip: 'Vector search: finds passages that mean the same thing, even in other words.' },
      bm25: { label: 'BM25', sub: 'keyword search', tip: 'Keyword search: catches exact terms, names and codes that vectors can miss.' },
      fusion: { label: 'Hybrid fusion', sub: 'merge + rank', tip: 'Merges both result lists into one ranked set of passages.' },
      llm: { label: 'LLM', sub: 'grounded answer', tip: 'Writes the answer from the retrieved passages.' },
      answer: { label: 'Answer', tip: 'The answer with source citations: each marker links back to the passage it came from.' },
    } satisfies Record<string, DiagramStage>,
    chunks: { faiss: 'chunk 1', bm25: 'chunk 2' },
    citations: [
      { mark: '[1]', from: 'faiss', tip: '[1] cites source chunk 1, found by FAISS vector search.' },
      { mark: '[2]', from: 'bm25', tip: '[2] cites source chunk 2, found by BM25 keyword search.' },
    ],
  },
  'multi-agent': {
    title: 'memo.crew',
    summary:
      'Multi-agent pipeline: a document comes in, the analyst agent extracts intent, constraints and tone, the drafting agent writes the memo draft, and at the approval gate a person approves the draft or sends it back for revision. Approved drafts become the final business memo.',
    stages: {
      doc: { label: 'Document', sub: 'input case', tip: 'The input case: what the memo is about, with its constraints.' },
      analyst: { label: 'Analyst agent', sub: 'extraction', tip: 'Extracts the intent, constraints and tone from the request.' },
      drafting: { label: 'Drafting agent', sub: 'memo draft', tip: "Writes the memo draft from the analyst's brief." },
      gate: {
        label: 'Human approval',
        sub: 'approval gate',
        tip: 'The approval agent reviews the draft and a person makes the final call: approve it, or send it back for revision.',
      },
      memo: { label: 'Approved memo', sub: 'business memo', tip: 'The approved business memo. Each run is logged for evaluation.' },
    } satisfies Record<string, DiagramStage>,
    revise: 'revise',
  },
  'tyrvon-atlas': {
    title: 'atlas.graph',
    note: 'example tasks',
    summary:
      'Tyrvon Atlas dependency tree, with example tasks: a milestone depends on Phase A and Phase B, and each phase depends on its own subtasks. As subtasks complete one by one, each phase and the milestone update their progress automatically.',
    stages: {
      root: { label: 'Milestone', tip: 'Depends on both phases: its progress rolls up from every task below it.' },
      pa: { label: 'Phase A', tip: 'Depends on tasks A.1 and A.2: progress rolls up as they complete.' },
      pb: { label: 'Phase B', tip: 'Depends on tasks B.1, B.2 and B.3: progress rolls up as they complete.' },
      a1: { label: 'Task A.1', tip: 'Subtask of Phase A. Completing it updates Phase A and the milestone.' },
      a2: { label: 'Task A.2', tip: 'Subtask of Phase A. Completing it updates Phase A and the milestone.' },
      b1: { label: 'Task B.1', tip: 'Subtask of Phase B. Completing it updates Phase B and the milestone.' },
      b2: { label: 'Task B.2', tip: 'Subtask of Phase B. Completing it updates Phase B and the milestone.' },
      b3: { label: 'Task B.3', tip: 'Subtask of Phase B. Completing it updates Phase B and the milestone.' },
    } satisfies Record<string, DiagramStage>,
  },
}

export type DiagramSlug = keyof typeof projectDiagrams
export const hasDiagram = (slug: string): slug is DiagramSlug => slug in projectDiagrams

/* ── Section headings (mono label + headline) ───────────────────────────── */

export const sections = {
  about: { index: '01', label: 'About', title: 'Engineering AI that fits the business it serves.' },
  founder: { index: '02', label: 'Founder', title: 'Tyrvon' },
  experience: {
    index: '03',
    label: 'Experience',
    title: 'From workflow analysis to production systems.',
    intro:
      'Three internships, each closer to production AI: full-stack features, then multi-agent workflows, then an internal AI platform.',
  },
  projects: { index: '04', label: 'Selected projects', title: 'Systems I have designed and built.' },
  skills: { index: '05', label: 'Skills', title: 'Technical depth with business context.' },
  education: { index: '06', label: 'Education & languages', title: 'Academic foundation.' },
  contact: { index: '07', label: 'Contact', title: "Let's build AI that ships." },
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
  cta: {
    primary: { label: 'View work', href: '#projects' },
    cv: { label: 'Download CV' },
    contact: { label: 'Contact', href: '#contact' },
  },
}

/* ── LLM router demo (preview on the Multi-Model LLM Router project card) ─── */

/**
 * Purely a simulation: every number it shows is generated in the browser and
 * labelled "SIMULATION · illustrative".
 */
export const routerDemo = {
  title: 'router.live',
  tag: 'SIMULATION · illustrative',
  sources: ['chat', 'agent', 'batch'],
  models: ['GPT', 'Claude', 'Gemini'],
  intents: ['classify', 'summarise', 'extract', 'draft', 'reason', 'code', 'translate'],
  priorities: ['cost', 'latency', 'quality'],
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
  /** What the company builds (founder band). */
  focus?: string[]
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
    focus: ['AI agents', 'Workflow automation', 'Custom AI platforms'],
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
  /** Used for anchors (#project-<slug>) and the career graph. */
  slug: string
  title: string
  context?: string
  problem: string
  solution: string
  result: string
  /** Short pipeline rendered as a mini flow diagram on the card. */
  flow: string[]
  stack: string[]
  /** Public repository URL. Leave '' when the repo is private (no label is shown). */
  github: string
  /** Live preview shown on the card. */
  preview?: 'router'
  /** Set to false to show "Case study soon" instead of opening a case study. */
  caseStudy?: boolean
  /** TODO: optional screenshot path in /public (e.g. 'projects/router.png'). */
  image?: string
}

/*
 * NOTE: problem / solution / result wording below is drafted only from the facts
 * in your brief. Review it, and add real outcomes or metrics if you have them.
 */
export const projects: Project[] = [
  {
    slug: 'llm-router',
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
    preview: 'router',
    github: '', // private repo
    image: undefined, // TODO: add screenshot
  },
  {
    slug: 'docurag',
    title: 'DocuRAG',
    context: 'Document Q&A with source citations',
    problem: 'Answers drawn from internal documents are only useful if people can verify where they came from.',
    solution:
      'Hybrid retrieval combining FAISS vector search with BM25 keyword search, returning answers with source citations, behind JWT auth and rate limiting.',
    result: 'Every answer links back to its sources; packaged with Docker for repeatable deployment.',
    flow: ['documents', 'FAISS + BM25', 'LLM', 'cited answer'],
    stack: ['Python', 'FastAPI', 'React', 'FAISS', 'BM25', 'JWT', 'Docker'],
    github: '', // private repo
    image: undefined, // TODO: add screenshot
  },
  {
    slug: 'multi-agent',
    title: 'GenAI Multi-Agent Automation System',
    context: 'Extraction, drafting and human validation',
    problem: 'Document workflows need automation, but the final call has to stay with a person.',
    solution:
      'Three LLM agents handle extraction, drafting and human validation, with a FastAPI backend and a Streamlit review UI.',
    result: 'Non-technical users can review and approve agent output without touching code.',
    flow: ['extract', 'draft', 'human review', 'approved'],
    stack: ['Python', 'FastAPI', 'Streamlit', 'LLM agents', 'Human-in-the-loop'],
    github: 'https://github.com/Khalil-Boukhalil/GenAi',
    image: undefined, // TODO: add screenshot
  },
  {
    slug: 'tyrvon-atlas',
    caseStudy: false,
    title: 'Tyrvon Atlas',
    context: 'Tyrvon Atlas, a Tyrvon desktop app',
    problem: 'Progress across interdependent pieces of work is hard to keep accurate by hand.',
    solution: 'Tyrvon Atlas, a Tyrvon desktop app, maps work as a dependency graph where progress rolls up automatically.',
    result: 'Built with Tauri v2, React and SQLite as a native desktop application.',
    flow: ['tasks', 'dependency graph', 'progress rollup'],
    stack: ['Tauri v2', 'React', 'SQLite'],
    github: '', // private repo
    image: undefined, // TODO: add screenshot
  },
]

/* ── Career graph (hero) ──────────────────────────────────────────────────
 *  My career drawn as a neural network, read left → right in layers.
 *  Edit freely: nodes are placed automatically by `layer` and list order
 *  (top → bottom on desktop, left → right on mobile). Edges always point
 *  from an earlier layer to a later one.
 */

export type GraphNodeType = 'education' | 'experience' | 'skill' | 'project' | 'founder'

export type GraphNode = {
  id: string
  /** Label on the graph. Use \n for a second line. */
  label: string
  /** 0 input · 1 experience · 2 capabilities · 3 projects · 4 output */
  layer: 0 | 1 | 2 | 3 | 4
  type: GraphNodeType
  /** 1 – 3: node size. */
  weight: 1 | 2 | 3
  /** Tooltip */
  title: string
  role: string
  dates?: string
  description: string
  tags: string[]
  /** Click target: a section (#experience) or a project card (#project-<slug>). */
  href: string
}

export const careerGraph: {
  title: string
  layers: string[]
  nodes: GraphNode[]
  /** [from, to]. A third value `true` marks a long-range link (drawn fainter). */
  edges: [string, string, true?][]
  /**
   * Optional node order per layer for the phone layout (< 768px), where a
   * crowded layer is staggered over two rows. Tuned so no line passes behind
   * an unrelated node. Layers not listed use the order of `nodes`.
   */
  mobileOrder?: Partial<Record<0 | 1 | 2 | 3 | 4, string[]>>
} = {
  title: 'career.graph',
  mobileOrder: { 2: ['governance', 'fullstack', 'rag', 'agents', 'ba', 'routing'] },
  layers: ['Input', 'Experience', 'Capabilities', 'Projects', 'Output'],
  nodes: [
    // ── Input: education
    {
      id: 'liu',
      label: 'LIU',
      layer: 0,
      type: 'education',
      weight: 2,
      title: 'Lebanese International University',
      role: 'BSc Computer Science',
      dates: '2021 – 2024',
      description: 'Bachelor of Science in Computer Science.',
      tags: ['BSc', 'Computer Science'],
      href: '#education',
    },
    {
      id: 'cnam',
      label: 'CNAM\nParis',
      layer: 0,
      type: 'education',
      weight: 3,
      title: 'CNAM Paris',
      role: "Master's in AI for Connected Industries (AI4CI)",
      dates: '2024 – Present',
      description: 'M2 in Artificial Intelligence, in Paris.',
      tags: ['M2', 'Artificial Intelligence', 'AI4CI'],
      href: '#education',
    },
    // ── Hidden 1: experience
    {
      id: 'matech',
      label: 'MA Tech',
      layer: 1,
      type: 'experience',
      weight: 1,
      title: 'MA Tech',
      role: 'Full-Stack Developer Intern',
      dates: 'Jun – Sep 2024',
      description: 'Built React.js and Node.js features: dashboards, backend services and APIs.',
      tags: ['React.js', 'Node.js', 'REST APIs'],
      href: '#experience',
    },
    {
      id: 'safo',
      label: 'Safo\nSystems',
      layer: 1,
      type: 'experience',
      weight: 2,
      title: 'Safo Systems',
      role: 'AI Agents Developer Intern',
      dates: 'Jul – Sep 2025',
      description: 'Python multi-agent workflows for document generation: drafting, validation and human approval.',
      tags: ['Python', 'Multi-agent', 'Tool calling', 'LLM APIs'],
      href: '#experience',
    },
    {
      id: 'ctc',
      label: 'CTC-ARCH',
      layer: 1,
      type: 'experience',
      weight: 3,
      title: 'CTC-ARCH Pty Ltd',
      role: 'AI Engineer Intern · Remote, Sydney',
      dates: 'Jul – Nov 2026',
      description: 'Designed an internal AI platform of 11 services and built six core services for ~12 employees.',
      tags: ['RAG', 'LLM routing', 'AI governance', 'Workflow analysis'],
      href: '#experience',
    },
    // ── Hidden 2: capabilities
    {
      id: 'fullstack',
      label: 'Full-Stack',
      layer: 2,
      type: 'skill',
      weight: 1,
      title: 'Full-Stack',
      role: 'Capability',
      description: 'The APIs, dashboards and apps around the AI.',
      tags: ['FastAPI', 'React', 'Next.js', 'PostgreSQL'],
      href: '#skills',
    },
    {
      id: 'agents',
      label: 'AI Agents',
      layer: 2,
      type: 'skill',
      weight: 2,
      title: 'AI Agents',
      role: 'Capability',
      description: 'Multi-agent workflows with tool calling and human approval.',
      tags: ['Multi-agent', 'Tool calling', 'LLM APIs', 'Human-in-the-loop'],
      href: '#skills',
    },
    {
      id: 'rag',
      label: 'RAG',
      layer: 2,
      type: 'skill',
      weight: 2,
      title: 'RAG',
      role: 'Capability',
      description: 'Question answering over company documents, with hybrid retrieval and source citations.',
      tags: ['FAISS', 'BM25', 'pgvector', 'Citations'],
      href: '#skills',
    },
    {
      id: 'routing',
      label: 'LLM\nRouting',
      layer: 2,
      type: 'skill',
      weight: 2,
      title: 'LLM Routing',
      role: 'Capability',
      description: 'Intent-based model selection balancing cost, quality and latency across OpenAI, Anthropic and Google.',
      tags: ['RouteLLM', 'Arch-Router', 'Evaluation'],
      href: '#skills',
    },
    {
      id: 'governance',
      label: 'AI\nGovernance',
      layer: 2,
      type: 'skill',
      weight: 2,
      title: 'AI Governance',
      role: 'Capability',
      description: 'Role-based access, human review, quotas, audit logs, usage monitoring and cost tracking.',
      tags: ['RBAC', 'Audit logs', 'Human review', 'Cost tracking'],
      href: '#skills',
    },
    {
      id: 'ba',
      label: 'Business\nAnalysis',
      layer: 2,
      type: 'skill',
      weight: 2,
      title: 'Business Analysis',
      role: 'Capability',
      description: 'Workflow analysis, requirements and AI transformation roadmaps.',
      tags: ['Requirements', 'Workflow analysis', 'AI roadmaps', 'ROI & cost'],
      href: '#skills',
    },
    // ── Hidden 3: projects
    {
      id: 'atlas',
      label: 'Tyrvon\nAtlas',
      layer: 3,
      type: 'project',
      weight: 1,
      title: 'Tyrvon Atlas',
      role: 'Project · Tyrvon desktop app',
      description: 'A dependency graph where progress rolls up automatically.',
      tags: ['Tauri v2', 'React', 'SQLite'],
      href: '#project-tyrvon-atlas',
    },
    {
      id: 'multiagent',
      label: 'Multi-Agent\nSystem',
      layer: 3,
      type: 'project',
      weight: 2,
      title: 'GenAI Multi-Agent System',
      role: 'Project',
      description: 'Three LLM agents for extraction, drafting and human validation.',
      tags: ['Python', 'FastAPI', 'Streamlit', 'Human-in-the-loop'],
      href: '#project-multi-agent',
    },
    {
      id: 'docurag',
      label: 'DocuRAG',
      layer: 3,
      type: 'project',
      weight: 2,
      title: 'DocuRAG',
      role: 'Project',
      description: 'Document Q&A with source citations, using FAISS + BM25 hybrid retrieval.',
      tags: ['FastAPI', 'React', 'FAISS', 'Docker'],
      href: '#project-docurag',
    },
    {
      id: 'router',
      label: 'LLM\nRouter',
      layer: 3,
      type: 'project',
      weight: 3,
      title: 'Multi-Model LLM Router',
      role: 'Project · CTC-ARCH internship',
      dates: '2026',
      description: 'Routes each request across OpenAI, Anthropic and Google models; evaluated on ~400 benchmark samples.',
      tags: ['LLM routing', 'Evaluation', '8 routing signals'],
      href: '#project-llm-router',
    },
    // ── Output
    {
      id: 'tyrvon',
      label: 'TYRVON',
      layer: 4,
      type: 'founder',
      weight: 3,
      title: 'Tyrvon',
      role: 'Founder',
      dates: '2026 – Present',
      description: 'AI solutions company building AI agents, workflow automation and custom AI platforms.',
      tags: ['AI agents', 'Automation', 'AI platforms'],
      href: '#tyrvon',
    },
  ],
  edges: [
    ['liu', 'matech'],
    ['cnam', 'safo'],
    ['cnam', 'ctc'],
    ['matech', 'fullstack'],
    ['safo', 'agents'],
    ['ctc', 'rag'],
    ['ctc', 'routing'],
    ['ctc', 'governance'],
    ['ctc', 'ba'],
    ['ctc', 'tyrvon', true], // CTC-ARCH is a Tyrvon client
    ['fullstack', 'atlas'],
    ['fullstack', 'multiagent'],
    ['fullstack', 'docurag'],
    ['fullstack', 'tyrvon', true],
    ['agents', 'multiagent'],
    ['agents', 'tyrvon', true],
    ['rag', 'docurag'],
    ['routing', 'router'],
    ['governance', 'multiagent'],
    ['governance', 'tyrvon', true],
    ['ba', 'tyrvon', true],
    ['atlas', 'tyrvon'],
  ],
}

/* ── Skills ─────────────────────────────────────────────────────────────── */

/** Rendered top → bottom as an architecture stack: business on top, engineering at the base. */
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
    group: 'Data Science & ML',
    items: ['Python', 'SQL', 'Data preprocessing', 'Model evaluation', 'Scikit-learn', 'PyTorch', 'TensorFlow'],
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
    { label: 'LinkedIn', handle: 'in/khalil-bou-khalil-0587bb235', href: 'https://www.linkedin.com/in/khalil-bou-khalil-0587bb235/' },
    { label: 'GitHub', handle: 'Khalil-Boukhalil', href: 'https://github.com/Khalil-Boukhalil' },
  ],
}
