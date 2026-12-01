export type BranchKey =
  | 'head'
  | 'design'
  | 'coordination'
  | 'product'
  | 'content'
  | 'campaign'
  | 'motion';

export type MainColumnKey = 'design' | 'coordination' | 'content' | 'campaign' | 'motion';

export type ProjectCategoryKey = 'citi' | 'client' | 'internal' | 'pitch' | 'manage';

export type ToolCategoryKey = 'ai' | 'design' | 'creative' | 'office';

export interface Person {
  id: string;
  name: string;
  branch: BranchKey;
  col?: MainColumnKey;
  isHead?: boolean;
  isLead?: boolean;
  reportsTo?: string;
  role: string;
  location: string;
  resp: string;
  projects: string[];
  tools: string[];
  skills: string[];
  doj?: string;
  tag?: string;
}

export interface ProjectInfo {
  cat: ProjectCategoryKey;
  desc: string;
}

export interface CollabItem {
  branch: BranchKey;
  lead: string;
  desc: string;
}

export const STORE_KEY = 'xerago-team-structure-v1';

export const BRANCH_META: Record<BranchKey, { label: string }> = {
  head: { label: 'Leadership' },
  design: { label: 'Creative · UX/UI · Product' },
  coordination: { label: 'Client Coordination' },
  product: { label: 'Product Design' },
  content: { label: 'Content Strategy' },
  campaign: { label: 'Campaign Messaging' },
  motion: { label: 'Video & Motion' },
};

export const BRANCH_ORDER: MainColumnKey[] = [
  'design',
  'coordination',
  'content',
  'campaign',
  'motion',
];

export const BRANCH_CHOICES: Exclude<BranchKey, 'head'>[] = [
  'design',
  'coordination',
  'product',
  'content',
  'campaign',
  'motion',
];

const DOJ: Record<string, string> = {
  'Lawrance Doss': '2025-10-22',
  'Arun Kumar': '2023-04-12',
  'Vinoth Raj': '2026-07-13',
  'Akash G Varadaraj': '2026-07-22',
  'Jeeva M': '2026-04-01',
  'Navin Kumar R': '2026-04-01',
  Deepika: '2026-06-05',
  'Tinky Manisha': '2026-07-08',
  'Yuvaraj K': '2026-02-18',
  'Abishek A': '2025-04-16',
  'Sabari B': '2026-03-16',
  Cyril: '2024-11-01',
  Ahilan: '2025-07-20',
  Kavyadharshini: '2026-09-23',
};

const RAW_PEOPLE: Omit<Person, 'id' | 'doj'>[] = [
  {
    name: 'Lawrance Doss',
    branch: 'head',
    isHead: true,
    role: 'Head of Strategy & Design',
    location: 'Chennai',
    resp: 'Leads the creative function, sets priorities, reviews key projects, supports functional leads and makes sure client and internal requirements land well.',
    projects: [],
    tools: ['ChatGPT', 'Claude', 'Canva', 'MS Office', 'Illustrator', 'Photoshop'],
    skills: [
      'Design Leadership',
      'UX Strategy',
      'Digital Experience Strategy',
      'Product Strategy',
      'Creative Direction',
      'Design Thinking',
      'Customer Experience',
      'Design Systems',
      'Stakeholder Management',
      'Client Consulting',
      'Team Leadership',
      'Digital Transformation',
      'AI-led Experience Design',
      'Strategic Planning',
      'Pitch & Proposal Development',
    ],
  },
  {
    name: 'Yuvaraj K',
    branch: 'design',
    isLead: true,
    role: 'Team Lead — Client Pitch + Product',
    location: 'Ramanathapuram',
    resp: 'Leads the creative team — allocates work, reviews design quality and drives client pitch designs, presentation concepts, product screens, prototypes and UX/UI solutions.',
    projects: ['Citi HK', 'Client Pitch Creatives', 'Website Revamp', 'Team Management'],
    tools: ['ChatGPT', 'Claude', 'Gemini AI', 'Figma'],
    skills: [
      'UX Strategy',
      'UI Design',
      'Product Design',
      'Gamification',
      'Creative Approach',
      'Prototyping',
      'UX Research',
      'Team Collaboration',
      'AI Tool Exploration',
      'Business-metric Approach',
    ],
  },
  {
    name: 'Abishek A',
    branch: 'design',
    role: 'Citi + Product + X.ai',
    location: 'Chennai',
    resp: 'Works on Citi projects, product UX/UI, X.ai interfaces, prototypes and visual enhancements.',
    projects: ['Citi SG', 'Citi HK', 'Citi UAE', 'Client Pitch Creatives', 'Aura RCM', 'UDB'],
    tools: ['ChatGPT', 'Claude', 'Gemini AI', 'Figma', 'Photoshop', 'Illustrator'],
    skills: [
      'UI Design',
      'Visual Design',
      'Figma',
      'Wireframing',
      'Responsive Design',
      'Graphic Design',
      'Typography',
      'Layout Design',
      'Design Thinking',
      'Prototyping',
      'Brand Design',
      'Creative Ideation',
      'AI-assisted Design',
      'Design Collaboration',
      'Visual Research',
    ],
  },
  {
    name: 'Jeeva M',
    branch: 'design',
    role: 'Citi + Product',
    location: 'Namakkal',
    resp: 'Supports Citi design requirements, product screens, UI improvements, responsive layouts and design adaptations.',
    projects: ['Citi HK', 'Client Pitch Creatives', 'Aura RCM'],
    tools: ['Figma', 'Claude', 'ChatGPT', 'Stitch', 'Gemini AI', 'Canva', 'Figma Make', 'Midjourney'],
    skills: [
      'UI Design',
      'Product Design',
      'User Research',
      'Design Systems',
      'Plugin Automation',
      'Communication',
      'Team Work',
    ],
  },
  {
    name: 'Navin Kumar R',
    branch: 'design',
    role: 'Citi + MISC Works',
    location: 'Erode',
    resp: 'Citi creatives, presentations, banners and quick-turnaround creative requirements.',
    projects: ['Citi SG', 'Citi HK', 'Citi UAE'],
    tools: ['ChatGPT', 'Claude', 'Gemini AI', 'Figma', 'Photoshop', 'Illustrator'],
    skills: [
      'UI Design',
      'Visual Design',
      'Figma',
      'Wireframing',
      'Responsive Design',
      'Graphic Design',
      'Typography',
      'Layout Design',
      'Design Thinking',
      'Prototyping',
      'Brand Design',
      'Creative Ideation',
      'AI-assisted Design',
      'Design Collaboration',
      'Visual Research',
    ],
  },
  {
    name: 'Tinky Manisha',
    branch: 'design',
    role: 'Citi + POC',
    location: 'Chennai',
    resp: 'Works on Citi designs and proof-of-concepts — new layouts, interactions, prototypes and experience ideas.',
    projects: ['Citi HK', 'Premji Invest'],
    tools: ['Figma', 'ChatGPT', 'Claude', 'Gemini AI', 'Stitch'],
    skills: [
      'UX Strategy',
      'UI Design',
      'Product Design',
      'Prototyping',
      'Research',
      'Graphic Design',
      'Team Collaboration',
    ],
  },
  {
    name: 'Senior UX Designer',
    branch: 'design',
    role: 'Experienced Hire — UX/UI + Design Reviews',
    location: 'Chennai',
    resp: "Experienced designer joining Yuvaraj's team — owns complex UX/UI and pitch work, supports design reviews, mentors the team and keeps quality consistent across Citi and product projects.",
    projects: ['Citi HK', 'Client Pitch Creatives', 'Website Revamp'],
    tools: ['Figma', 'ChatGPT', 'Claude', 'Gemini AI', 'Photoshop', 'Illustrator'],
    skills: [],
  },
  {
    name: 'Cyril',
    branch: 'coordination',
    reportsTo: 'Lawrance Doss',
    role: 'Client Co-ordinator — Citi Core Jobs',
    location: 'Thanjavur',
    resp: 'Coordinates client requirements, runs R&D, gathers feedback, clarifies briefs and connects client needs with internal teams.',
    projects: ['Citi SG', 'Citi UAE', 'Client Pitch Creatives'],
    tools: ['Figma', 'ChatGPT', 'Claude', 'Midjourney', 'Stitch', 'Gemini AI'],
    skills: [
      'UI/UX Design',
      'UX Strategy',
      'Interaction Design',
      'User Journey Mapping',
      'Information Architecture',
      'Wireframing',
      'Prototyping',
      'Design Systems',
      'Responsive Design',
      'UX Audits',
      'Usability Testing',
      'Design Thinking',
      'Stakeholder Management',
      'Client Communication',
      'Team Mentoring',
      'Cross-functional Collaboration',
    ],
  },
  {
    name: 'UI/UX Design Intern',
    branch: 'coordination',
    role: 'UI/UX Design Intern',
    location: 'Chennai',
    resp: 'Supports Cyril on client coordination — UI/UX design tasks, design adaptations and research for client requirements.',
    projects: [],
    tools: [],
    skills: [],
  },
  {
    name: 'Vinoth Raj',
    branch: 'content',
    isLead: true,
    role: 'Content Lead',
    location: 'Chennai',
    resp: 'Leads content strategy, B2B and enterprise communication, campaign messaging, website copy, UX content and tone consistency.',
    projects: [
      'Citi SG',
      'Xerago Internal Products',
      'Client Pitch Creatives',
      'Content Creatives',
      'Premji Invest',
    ],
    tools: ['ChatGPT', 'Claude', 'MS Office', 'Canva'],
    skills: [
      'Content Strategy',
      'UX Writing',
      'Website Content Strategy',
      'Brand Messaging',
      'Content Architecture',
      'Content Leadership',
      'Digital Content',
      'Copywriting',
      'Content Audits',
      'Content Governance',
      'Stakeholder Management',
      'Client Consulting',
      'Team Mentoring',
      'AI-assisted Content',
      'Cross-functional Collaboration',
    ],
  },
  {
    name: 'Ahilan',
    branch: 'product',
    col: 'content',
    role: 'Client + Product + X.ai',
    location: 'Madurai',
    resp: 'Creates client-facing designs, product UX design, X.ai and supporting design work.',
    projects: ['Citi SG', 'Merz', 'Xerago Internal Products'],
    tools: ['Figma', 'ChatGPT', 'Claude', 'Gemini AI', 'Midjourney'],
    skills: [
      'UX & Product Design',
      'UI Design',
      'Research',
      'Design System Management',
      'Information Architecture',
      'Interaction Design',
      'AI & Design Automation',
    ],
  },
  {
    name: 'Deepika',
    branch: 'product',
    col: 'content',
    role: 'Product',
    location: 'Chennai',
    resp: 'Focuses on product UX/UI — wireframes, user flows, prototypes, components and usability improvements.',
    projects: ['Citi SG', 'Citi HK', 'Citi UAE', 'Xerago Internal Products'],
    tools: ['Figma', 'ChatGPT', 'Claude', 'Gemini AI', 'Stitch'],
    skills: [
      'UX Strategy',
      'UI Design',
      'Product Design',
      'ERP',
      'Prototyping',
      'Wireframing',
      'User Research',
      'User Flows',
      'Information Architecture',
      'Graphic Design',
      'Team Collaboration',
    ],
  },
  {
    name: 'Kavyadharshini',
    branch: 'product',
    col: 'content',
    role: 'Citi + Product + MISC Works',
    location: 'Madurai',
    resp: 'Supports Citi and product design requirements — research, drafting, design enhancements and miscellaneous work.',
    projects: ['Citi SG', 'Citi UAE', 'Xerago Internal Products'],
    tools: ['Figma', 'ChatGPT', 'Claude', 'Cursor', 'Codex', 'Gemini AI', 'Stitch', 'Midjourney'],
    skills: [
      'End-to-End Product Design',
      'AI-assisted UI/UX',
      'Interaction Design',
      'Information Architecture',
      'Wireframing',
      'Prototyping',
      'Usability Testing',
      'UX Research',
      'User Flows',
      'Visual Design',
      'Design Critiques',
      'Design Workflow Management',
      'Front End',
      'Back End',
    ],
  },
  {
    name: 'UI/UX Design Intern ',
    branch: 'product',
    col: 'content',
    role: 'UI/UX Design Intern',
    location: 'Chennai',
    resp: "Supports Vinoth's team on product design — UI/UX design tasks, wireframes, research and design enhancements.",
    projects: [],
    tools: [],
    skills: [],
  },
  {
    name: 'Akash G Varadaraj',
    branch: 'campaign',
    reportsTo: 'Lawrance Doss',
    role: 'Copy and Communications Lead',
    location: 'Chennai',
    resp: 'Develops B2B and enterprise campaign messaging, communication frameworks and value propositions with the creative and content teams.',
    projects: [
      'Citi HK',
      'Citi SG',
      'Citi UAE',
      'Content Creatives',
      'Xerago Digital Marketing Activities',
    ],
    tools: ['ChatGPT', 'Claude', 'Gemini AI', 'MS Office'],
    skills: [
      'Content Marketing Strategy',
      'UI/UX Copywriting',
      'Performance Marketing Copy',
      'Social Media Marketing',
      'UGC Ideation & Execution',
      'Video Scripting',
      'AI Content Generation',
      'SEO & Blog Strategy',
      'Strategy & Copywriting',
      'Team Handling',
      'Public Communication',
      'Leadership',
      'Client Communication',
      'Content Architecture',
      'AEO Writing',
      'Conversion Copywriting',
      'Content Editing and Auditing',
    ],
  },
  {
    name: 'Arun Kumar',
    branch: 'motion',
    reportsTo: 'Lawrance Doss',
    role: 'Motion Lead — Video Design',
    location: 'Chennai',
    resp: 'Leads video design, motion graphics, visual storytelling, product videos, R&D and client-facing motion requirements.',
    projects: [
      'Citi HK',
      'Citi SG',
      'Citi UAE',
      'Ujjivan',
      'Viewqwest',
      'Internal Product Videos',
    ],
    tools: ['Adobe Suite', 'Photoshop', 'After Effects', 'Illustrator', 'ChatGPT', 'Claude', 'Midjourney'],
    skills: [
      'Creative Direction & Strategy',
      'Video Direction',
      'Creative Video Strategy',
      'Campaign Creative Strategy',
      'Motion Design Direction',
      'Visual Storytelling',
      'Concept Development',
      'Brand Communication',
      'Content Strategy for Video',
      'Storyboarding',
      'Art Direction Support',
    ],
  },
  {
    name: 'Sabari B',
    branch: 'motion',
    role: 'Motion Designer',
    location: 'Vellore',
    resp: 'Creates motion graphics, product videos, animations, edits, transitions and channel-specific video adaptations.',
    projects: [
      'Citi HK',
      'Citi SG',
      'Citi UAE',
      'Ujjivan',
      'Viewqwest',
      'Internal Product Videos',
    ],
    tools: [
      'After Effects',
      'Premiere Pro',
      'Photoshop',
      'Illustrator',
      'Claude',
      'ChatGPT',
      'Gemini AI',
      'Midjourney',
    ],
    skills: [
      'Motion Graphics',
      '2D Animation',
      'Video Editing',
      'After Effects',
      'Premiere Pro',
      'Kinetic Typography',
      'Visual Storytelling',
      'Storyboarding',
      'Compositing',
      'UI Animation',
      'Social Media Creatives',
      'Graphic Design',
      'Brand Design',
      'AI-assisted Video',
      'Creative Collaboration',
    ],
  },
];

export function createInitialPeople(): Person[] {
  return RAW_PEOPLE.map((person, index) => ({
    ...person,
    projects: [...person.projects],
    tools: [...person.tools],
    skills: [...person.skills],
    id: `${person.branch}-${person.name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${index}`,
    doj: DOJ[person.name],
  }));
}

export const COLLAB: CollabItem[] = [
  { branch: 'head', lead: 'Lawrance', desc: 'overall leadership and prioritisation' },
  { branch: 'design', lead: 'Yuvaraj + design team', desc: 'creative, UX/UI, product and Citi design' },
  { branch: 'coordination', lead: 'Cyril + intern', desc: 'client coordination and requirements' },
  { branch: 'content', lead: 'Vinoth + team', desc: 'content strategy and messaging' },
  {
    branch: 'product',
    lead: 'Ahilan, Deepika, Kavya + intern',
    desc: 'end-to-end product design (Vinoth’s team)',
  },
  { branch: 'campaign', lead: 'Akash', desc: 'campaign messaging and strategy' },
  { branch: 'motion', lead: 'Arun + Sabari', desc: 'video, animation and motion graphics' },
];

export const PJ_CATS: Record<ProjectCategoryKey, { label: string }> = {
  citi: { label: 'Citi engagements' },
  client: { label: 'Client accounts' },
  internal: { label: 'Internal products' },
  pitch: { label: 'Pitch & content' },
  manage: { label: 'Management' },
};

const RAW_PROJECTS: Record<string, ProjectInfo> = {
  'Citi SG': {
    cat: 'citi',
    desc: 'Citi Singapore — the widest Citi engagement, spanning campaign creative and product design.',
  },
  'Citi HK': {
    cat: 'citi',
    desc: 'Citi Hong Kong — campaign creatives, banners and always-on design requests.',
  },
  'Citi UAE': {
    cat: 'citi',
    desc: 'Citi UAE — regional adaptations and campaign rollouts.',
  },
  'Citi Creatives': {
    cat: 'citi',
    desc: 'Shared Citi creative pool — artwork, adaptations and quick-turnaround requests.',
  },
  Ujjivan: {
    cat: 'client',
    desc: 'Client creatives for Ujjivan — campaign and brand assets.',
  },
  Viewqwest: {
    cat: 'client',
    desc: 'Client creatives for Viewqwest — campaign and brand assets.',
  },
  'Premji Invest': {
    cat: 'client',
    desc: 'Premji Invest — content creatives and presentation design.',
  },
  Merz: {
    cat: 'client',
    desc: 'Merz — client-facing design support.',
  },
  'Aura RCM': {
    cat: 'client',
    desc: 'Aura RCM — product screens and interface design.',
  },
  UDB: {
    cat: 'client',
    desc: 'UDB — product design support.',
  },
  'Xerago Internal Products': {
    cat: 'internal',
    desc: 'The Xone internal product suite — UX, UI and design-system work.',
  },
  'Internal Product Videos': {
    cat: 'internal',
    desc: 'Product films, motion graphics and explainers for the internal suite.',
  },
  'Website Revamp': {
    cat: 'internal',
    desc: 'Xerago website revamp — structure, pages and visual system.',
  },
  'Xerago Digital Marketing Activities': {
    cat: 'internal',
    desc: "Xerago's own digital marketing — campaign copy, communications and channel content.",
  },
  'Client Pitch Creatives': {
    cat: 'pitch',
    desc: 'Pitch decks, concept creatives and new-business proposals.',
  },
  'Content Creatives': {
    cat: 'pitch',
    desc: 'Content-led creatives — copy, messaging and campaign narrative.',
  },
  'Team Management': {
    cat: 'manage',
    desc: 'Work allocation, design reviews, quality and delivery oversight.',
  },
};

export function createInitialProjects(): Record<string, ProjectInfo> {
  const out: Record<string, ProjectInfo> = {};
  for (const [k, v] of Object.entries(RAW_PROJECTS)) {
    out[k] = { ...v };
  }
  return out;
}

export function loadSavedState(): { people: Person[]; projects: Record<string, ProjectInfo> } {
  const fallbackPeople = createInitialPeople();
  const fallbackProjects = createInitialProjects();
  if (typeof window === 'undefined') {
    return { people: fallbackPeople, projects: fallbackProjects };
  }

  try {
    const raw = window.localStorage.getItem(STORE_KEY);
    if (!raw) return { people: fallbackPeople, projects: fallbackProjects };
    const parsed = JSON.parse(raw);
    if (parsed && Array.isArray(parsed.people) && parsed.people.length) {
      const LEADS = ['Yuvaraj K', 'Vinoth Raj'];
      const people: Person[] = parsed.people.map((q: Partial<Person>, idx: number) => {
        const name = String(q.name ?? '');
        const trimmed = name.trim();
        let isLead = Boolean(q.isLead);
        let reportsTo = q.reportsTo;
        if (parsed.v !== 2 && isLead && !LEADS.includes(trimmed)) {
          isLead = false;
          if (!reportsTo) reportsTo = 'Lawrance Doss';
        }
        return {
          id: q.id || `${q.branch || 'design'}-${trimmed.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${idx}`,
          name,
          branch: (q.branch as BranchKey) || 'design',
          ...(q.col ? { col: q.col } : {}),
          ...(q.isHead ? { isHead: true } : {}),
          ...(isLead ? { isLead: true } : {}),
          ...(reportsTo ? { reportsTo } : {}),
          role: q.role || 'Team member',
          location: q.location || '—',
          resp: q.resp || 'Responsibilities to be added.',
          projects: Array.isArray(q.projects) ? q.projects : [],
          tools: Array.isArray(q.tools) ? q.tools : [],
          skills: Array.isArray(q.skills) ? q.skills : [],
          ...(q.doj ? { doj: q.doj } : {}),
          ...(q.tag ? { tag: q.tag } : {}),
        };
      });

      const projects: Record<string, ProjectInfo> =
        parsed.projects && typeof parsed.projects === 'object'
          ? parsed.projects
          : fallbackProjects;

      return { people, projects };
    }
  } catch {
    // ignore storage errors
  }

  return { people: fallbackPeople, projects: fallbackProjects };
}

export function saveState(people: Person[], projects: Record<string, ProjectInfo>): void {
  try {
    window.localStorage.setItem(STORE_KEY, JSON.stringify({ v: 2, people, projects }));
  } catch {
    // ignore storage errors
  }
}

export function clearSavedState(): void {
  try {
    window.localStorage.removeItem(STORE_KEY);
  } catch {
    // ignore storage errors
  }
}

export const getTeamOf = (people: Person[], projectKey: string): Person[] =>
  people.filter((p) => (p.projects || []).includes(projectKey));

export const getProjectColor = (
  projects: Record<string, ProjectInfo>,
  projectKey: string
): string => `var(--c-${(projects[projectKey] || { cat: 'manage' }).cat})`;

const PJ_CAT_ORDER = Object.keys(PJ_CATS) as ProjectCategoryKey[];

export function sortProjectKeys(
  projects: Record<string, ProjectInfo>,
  people: Person[]
): string[] {
  return Object.keys(projects).sort((a, b) => {
    const d = PJ_CAT_ORDER.indexOf(projects[a].cat) - PJ_CAT_ORDER.indexOf(projects[b].cat);
    return d || getTeamOf(people, b).length - getTeamOf(people, a).length || a.localeCompare(b);
  });
}

export const TOOL_CATS: Record<ToolCategoryKey, { label: string; c: BranchKey }> = {
  ai: { label: 'AI & assistants', c: 'coordination' },
  design: { label: 'Design & prototyping', c: 'design' },
  creative: { label: 'Creative & motion', c: 'motion' },
  office: { label: 'Productivity', c: 'head' },
};

export const TOOL_CAT_OF: Record<string, ToolCategoryKey> = {
  ChatGPT: 'ai',
  Claude: 'ai',
  'Gemini AI': 'ai',
  Midjourney: 'ai',
  Stitch: 'ai',
  Cursor: 'ai',
  Codex: 'ai',
  Figma: 'design',
  'Figma Make': 'design',
  Canva: 'design',
  Photoshop: 'creative',
  Illustrator: 'creative',
  'After Effects': 'creative',
  'Premiere Pro': 'creative',
  'Adobe Suite': 'creative',
  'MS Office': 'office',
};

export const TOOL_LABELS: Record<string, string> = {
  ChatGPT: 'ChatGPT',
  Claude: 'Claude',
  'Gemini AI': 'Gemini',
  Figma: 'Figma',
  'Figma Make': 'Figma Make',
  Photoshop: 'Photoshop',
  Illustrator: 'Illustrator',
  'After Effects': 'After Effects',
  'Premiere Pro': 'Premiere Pro',
  'Adobe Suite': 'Adobe',
  Canva: 'Canva',
  'MS Office': 'MS Office',
  Midjourney: 'Midjourney',
  Stitch: 'Stitch',
  Cursor: 'Cursor',
  Codex: 'Codex',
};

export const ALL_TOOL_KEYS: string[] = Object.keys(TOOL_LABELS);

export const toolCat = (t: string): ToolCategoryKey => TOOL_CAT_OF[t] ?? 'office';
export const toolColor = (t: string): string => `var(--c-${TOOL_CATS[toolCat(t)].c})`;
export const toolLabel = (t: string): string => TOOL_LABELS[t] ?? t;
export const getUsersOf = (people: Person[], tool: string): Person[] =>
  people.filter((p) => (p.tools || []).includes(tool));

export function computeToolStats(people: Person[]): { toolKeys: string[]; toolMax: number } {
  const toolKeys = Array.from(new Set(people.flatMap((p) => p.tools || [])));
  const toolMax = Math.max(1, ...toolKeys.map((t) => getUsersOf(people, t).length));
  return { toolKeys, toolMax };
}

export const cleanInput = (s: string): string => s.replace(/[<>&"]/g, '').trim();

export const initials = (name: string): string =>
  name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0] || '')
    .join('')
    .toUpperCase();

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

export const dojDate = (doj: string): Date => new Date(`${doj}T00:00:00`);
export const dojDay = (doj: string): string => String(dojDate(doj).getDate()).padStart(2, '0');
export const dojMon = (doj: string): string => MONTHS[dojDate(doj).getMonth()];
export const dojYear = (doj: string): number => dojDate(doj).getFullYear();
export const dojLong = (doj: string): string => `${dojDay(doj)} ${dojMon(doj)} ${dojYear(doj)}`;

export function monthsSince(doj: string, now: Date = new Date()): number {
  const d = dojDate(doj);
  let m = (now.getFullYear() - d.getFullYear()) * 12 + (now.getMonth() - d.getMonth());
  if (now.getDate() < d.getDate()) m -= 1;
  return Math.max(0, m);
}

export function tenureText(doj: string): string {
  const m = monthsSince(doj);
  if (m < 1) return 'This month';
  if (m < 12) return m + (m === 1 ? ' month' : ' months');
  const y = Math.floor(m / 12);
  const r = m % 12;
  return y + (y === 1 ? ' yr' : ' yrs') + (r ? ` ${r} mo` : '');
}
