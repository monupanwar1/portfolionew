export type ProjectItem = {
  id: string;
  projectName: string;
  projectTitle: string;
  bgImage: string;
  projectVideo: string;
  exploreLink: string;
  category: string;
  featured: boolean;
  order: number;
};

export type SkillGroupItem = {
  id: string;
  title: string;
  items: string[];
  order: number;
};

export type ExperienceItem = {
  id: string;
  role: string;
  company: string;
  period: string;
  type: string;
  highlights: string[];
  order: number;
};

export type ServiceStackItem = {
  number: string;
  stacks: string;
};

export type ServiceItem = {
  id: string;
  number: string;
  title: string;
  description: string;
  stack: ServiceStackItem[];
  order: number;
};

export type ProfileItem = {
  id: string;
  name: string;
  role: string;
  tagline: string;
  location: string;
  availabilityText: string;
  bio1: string;
  bio2: string;
  resumeUrl: string;
  githubUrl: string;
  linkedinUrl: string;
  twitterUrl: string;
  email: string;
};

export type ContactItem = {
  id: string;
  name: string;
  email: string;
  message: string;
  status: string;
  notes: string | null;
  createdAt: string;
};

export const DEFAULT_PROJECTS: Omit<ProjectItem, 'id'>[] = [
  {
    bgImage: '/bg3.jpg',
    projectVideo: '/video5.mp4',
    projectName: 'Dinex',
    projectTitle: 'Food Ordering Platform',
    exploreLink: 'https://dinex-cyan.vercel.app/',
    category: 'Full-Stack',
    featured: true,
    order: 0,
  },
  {
    bgImage: '/bg1.jpg',
    projectVideo: '/video1.mp4',
    projectName: 'Evento',
    projectTitle: 'DJ Event Management Platform',
    exploreLink: 'https://evento-kappa-ten.vercel.app/',
    category: 'Full-Stack',
    featured: true,
    order: 1,
  },
  {
    bgImage: '/bg2.jpg',
    projectVideo: '/video2.mp4',
    projectName: 'Pawsoft',
    projectTitle: 'Smart Pet Management System',
    exploreLink: 'https://pawsoft.vercel.app/',
    category: 'SaaS',
    featured: true,
    order: 2,
  },
  {
    bgImage: '/bg3.jpg',
    projectVideo: '/video3.mp4',
    projectName: 'ProfilePilot',
    projectTitle: 'AI-Powered Social Media Profile Generator',
    exploreLink: 'https://postpilot-pi.vercel.app/',
    category: 'AI',
    featured: true,
    order: 3,
  },
  {
    bgImage: '/bg4.jpg',
    projectVideo: '/video4.mp4',
    projectName: 'Personal Portfolio',
    projectTitle: 'High-Performance Interactive Developer Portfolio',
    exploreLink: 'https://portfolionew-neon-zeta.vercel.app/',
    category: 'Frontend',
    featured: true,
    order: 4,
  },
];

export const DEFAULT_SKILLS: Omit<SkillGroupItem, 'id'>[] = [
  {
    title: 'Languages',
    items: ['JavaScript', 'TypeScript', 'C++', 'Go', 'HTML5', 'CSS3'],
    order: 0,
  },
  {
    title: 'Frontend',
    items: [
      'React.js',
      'Next.js',
      'Tailwind CSS',
      'shadcn/ui',
      'Framer Motion',
      'GSAP',
    ],
    order: 1,
  },
  {
    title: 'Backend',
    items: [
      'Node.js',
      'Express.js',
      'REST APIs',
      'Go REST APIs',
      'JWT Authentication',
      'Prisma',
    ],
    order: 2,
  },
  {
    title: 'Databases',
    items: ['PostgreSQL', 'MongoDB', 'SQLite', 'Supabase', 'Redis', 'GORM'],
    order: 3,
  },
  {
    title: 'Tools & DevOps',
    items: ['Git', 'GitHub', 'Postman', 'Docker', 'Vercel', 'CI/CD', 'Linux', 'Kafka'],
    order: 4,
  },
  {
    title: 'Core CS',
    items: [
      'Data Structures & Algorithms',
      'OOP',
      'DBMS',
      'Operating Systems',
      'Computer Networks',
      'Problem Solving',
    ],
    order: 5,
  },
];

export const DEFAULT_EXPERIENCES: Omit<ExperienceItem, 'id'>[] = [
  {
    role: 'Frontend Developer Intern',
    company: 'ThunderTribes · Lashvae',
    period: 'May 2026 — Aug 2026',
    type: 'Internship',
    highlights: [
      'Shipped 10+ UI features across Dashboard v2 and the Lashvae website revamp.',
      'Built a unified chat experience supporting 6+ social platforms and integrated REST APIs.',
      'Deployed frontend and backend applications using Docker and Nginx.',
    ],
    order: 0,
  },
  {
    role: 'Freelance Full-Stack Developer',
    company: 'Self-employed · Remote',
    period: '2026 — Present',
    type: 'Freelance',
    highlights: [
      'Build full-stack applications using Next.js, TypeScript, Node.js, Prisma, and PostgreSQL.',
      'Implement authentication, REST APIs, database operations, and reusable UI components.',
    ],
    order: 1,
  },
];

export const DEFAULT_SERVICES: Omit<ServiceItem, 'id'>[] = [
  {
    number: '(01)',
    title: 'Full-Stack Development',
    description:
      'I architect and build end-to-end, production-grade web platforms with a focus on scalability, performance, and systems that are built to last.',
    stack: [
      { number: '01', stacks: 'React, Next.js, Tailwind, TypeScript' },
      { number: '02', stacks: 'Node.js, Express, MongoDB, Prisma' },
      { number: '03', stacks: 'Docker, Firebase, REST APIs, CI/CD' },
    ],
    order: 0,
  },
  {
    number: '(02)',
    title: 'UI/UX & Frontend',
    description:
      'I craft visually striking, buttery-smooth, and highly interactive user experiences that feel fast, modern, and delightful across all devices.',
    stack: [
      { number: '01', stacks: 'Framer Motion, GSAP, Micro Animations' },
      { number: '02', stacks: 'Design Systems, Responsive UI, Accessibility' },
      { number: '03', stacks: 'Interaction Design, Motion Systems' },
    ],
    order: 1,
  },
  {
    number: '(03)',
    title: 'Performance',
    description:
      'I obsess over speed, efficiency, and scalability by optimizing rendering, networking, data flow, and algorithms for real-world, high-traffic applications.',
    stack: [
      { number: '01', stacks: 'DSA, Problem Solving, System Thinking' },
      { number: '02', stacks: 'Code Splitting, Lazy Loading, Bundling' },
      { number: '03', stacks: 'Caching, CDN, Performance Profiling' },
    ],
    order: 2,
  },
];

export const DEFAULT_PROFILE: ProfileItem = {
  id: 'default',
  name: process.env.NEXT_PUBLIC_NAME || 'MONU PANWAR',
  role: process.env.NEXT_PUBLIC_ROLE || 'Software Engineer · Creative Problem Solver',
  tagline:
    'I turn complex ideas into clean interfaces, scalable applications, and reliable digital products. From frontend experiences to backend systems.',
  location: 'INDIA · WORLDWIDE',
  availabilityText: 'OPEN TO OPPORTUNITIES',
  bio1: "I'm a full-stack software engineer who builds modern, high-performance web applications using Next.js, React, TypeScript, and Node.js. I enjoy turning complex ideas into scalable products with clean interfaces, reliable APIs, and maintainable code.",
  bio2: 'From shipping product features during my frontend internship to building full-stack applications independently, I focus on solving real-world problems and delivering software that is both functional and intuitive.',
  resumeUrl: process.env.NEXT_PUBLIC_RESUME || '',
  githubUrl: process.env.NEXT_PUBLIC_GITHUB || '',
  linkedinUrl: process.env.NEXT_PUBLIC_LINKEDIN || '',
  twitterUrl: process.env.NEXT_PUBLIC_TWITTER || '',
  email: '',
};
