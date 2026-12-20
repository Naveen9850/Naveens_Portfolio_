import contact from './public-contact.json';

export const profile = {
  name: 'Naveen Mustipalli',
  role: 'AI & Full Stack Engineer',
  email: contact.email,
  publicPhone: { value: '+91 63052 47401', href: 'tel:+916305247401' },
  github: 'https://github.com/Naveen9850',
  linkedin: 'https://www.linkedin.com/in/naveenm/',
  resume: '/naveen-mustipalli-resume.pdf',
  summary: 'I build full-stack products, AI agents, and reliable backend services. I enjoy the work between an idea and a dependable implementation: designing an API, understanding what a model can prove, and testing the edge cases people will actually hit.',
};

export const portfolioAbout = {
  location: 'Andhra Pradesh, India',
  availability: 'Open to opportunities',
  focus: 'AI agents, RAG & full-stack apps',
  specialties: ['Python', 'LangGraph', 'LangChain', 'FastAPI', 'React', 'ChromaDB', 'Ollama', 'AWS'],
  spokenLanguages: ['English (professional)', 'Telugu (native)'],
};

export const degree = {
  title: 'B.Tech in Computer Science & Engineering',
  focus: 'Artificial Intelligence & Machine Learning',
  institution: 'KKR & KSR Institute of Technology & Sciences',
  date: '2022–2026',
  result: '8.71 CGPA',
};

export const skills = [
  { name: 'AI & LLMs', short: 'AI systems', items: ['RAG', 'LangGraph', 'LangChain', 'Ollama', 'Hugging Face', 'Unsloth', 'QLoRA'] },
  { name: 'Machine Learning & Vision', short: 'Vision', items: ['PyTorch', 'ResNet50', 'Image classification', 'Model evaluation'] },
  { name: 'Frontend Development', short: 'Frontend', items: ['React', 'Next.js', 'JavaScript', 'Tailwind CSS', 'Chart.js'] },
  { name: 'Backend Development', short: 'Backend', items: ['Python', 'FastAPI', 'Node.js', 'REST APIs', 'Stripe API'] },
  { name: 'Databases & Retrieval', short: 'Data', items: ['SQL', 'SQLAlchemy', 'SQLite', 'ChromaDB', 'Semantic search'] },
  { name: 'Cloud & Deployment', short: 'Deployment', items: ['Vercel', 'AWS', 'Google Colab', 'Docker (basic)', 'Kubernetes (basic)'] },
  { name: 'Engineering & Testing', short: 'Testing', items: ['TDD', 'Pytest', 'Automated testing', 'Git', 'SOLID', 'API documentation'] },
  { name: 'AI-Assisted Development', short: 'AI tooling', items: ['OpenAI Codex', 'Claude Code', 'GitHub Copilot', 'Prompt engineering', 'Critical review'] },
] as const;

export const experience = [
  { date: 'January 2026', title: 'Unpaid Blockchain Internship Program', place: 'Plasmid Innovation Pvt Ltd', description: 'Implemented and tested Solidity smart-contract features with Remix and MetaMask and maintained technical documentation.' },
  { date: 'May–June 2025', title: 'AI Intern', place: 'Blackbucks', description: 'Designed, tested and refined AI prompts with a focus on output accuracy and reliability.' },
  { date: '2022–2026', title: 'B.Tech in Computer Science & Engineering', place: 'KKR & KSR Institute of Technology & Sciences', description: 'Artificial Intelligence & Machine Learning. CGPA 8.71.' },
  { date: 'Professional development', title: 'Certifications & Leadership', place: 'NPTEL · AIMER Society · Innovation Club', description: 'Programming in Java, chatbot development and cybersecurity fundamentals. Participated in AI-Quest and helped organize coding challenges and quizzes as Resource Head.' },
] as const;

export const portfolioSkillGroups = [
  { id: 'ai', name: 'AI & machine learning', stationLabel: 'AI/ML', items: ['RAG', 'Multi-agent orchestration', 'Agent memory', 'Semantic search', 'Generative AI', 'Deep learning', 'Computer vision', 'PyTorch', 'TensorFlow', 'CNNs', 'MobileNetV2', 'ResNet50', 'QLoRA', 'Model evaluation'] },
  { id: 'languages', name: 'Languages', stationLabel: 'Languages', items: ['Python', 'JavaScript', 'Java', 'SQL', 'Solidity', 'HTML', 'CSS'] },
  { id: 'frameworks', name: 'Frameworks & libraries', stationLabel: 'Frameworks', items: ['React', 'Next.js', 'Expo / React Native', 'Node.js', 'FastAPI', 'REST APIs', 'Tailwind CSS', 'Bootstrap', 'LangGraph', 'LangChain', 'Ollama', 'Hugging Face', 'Unsloth', 'ChromaDB', 'SQLAlchemy'] },
  { id: 'cloud', name: 'Cloud, DevOps & testing', stationLabel: 'Cloud', items: ['AWS', 'Vercel', 'Render', 'Supabase', 'Google Colab', 'Roboflow', 'Git', 'TDD', 'Pytest', 'Docker (basic)', 'Kubernetes (basic)'] },
  { id: 'blockchain', name: 'Blockchain', stationLabel: 'Blockchain', items: ['Smart contracts', 'Solidity', 'Ethereum', 'DApps', 'Remix', 'MetaMask'] },
  { id: 'team', name: 'Leadership & teamwork', stationLabel: 'Soft Skills', items: ['Leadership', 'Technical coordination', 'Technical documentation', 'Problem-solving', 'Adaptability'] },
] as const;

export const earlierEducation = [
  { title: 'Pre-University Course', institution: 'RGUKT-IIIT Srikakulam', date: '2020–2022', result: '91%' },
  { title: 'Secondary School Certificate', institution: 'The Central School, Andhra Pradesh', date: '2020', result: '99%' },
] as const;

export const additionalExperience = [
  { title: 'AI Internship', place: 'AIMER Society · APSCHE', description: 'Gained practical experience with AI tools and their applications.' },
  { title: 'Resource Head, Innovation Club', place: 'KKR & KSR Institute of Technology & Sciences', description: 'Organized Techie Brains and coordinated coding challenges and technical quizzes.' },
] as const;

export const portfolioTimeline = [
  {
    ...experience[0],
    highlights: ['Implemented and tested Solidity smart-contract features with Remix and MetaMask.', 'Maintained technical documentation for future releases.'],
    stack: ['Solidity', 'Ethereum', 'DApps', 'Remix', 'MetaMask'],
  },
  {
    ...experience[1],
    highlights: ['Designed and tested prompts for AI models.', 'Iterated on the prompts to improve output accuracy and reliability.'],
    stack: ['Prompt engineering', 'LLMs', 'Model evaluation'],
  },
  {
    ...additionalExperience[0], date: 'Short-term internship',
    highlights: [additionalExperience[0].description],
    stack: ['AI tools', 'Applied AI'],
  },
  {
    ...additionalExperience[1], date: 'During college',
    highlights: ['Organized Techie Brains as Resource Head.', 'Coordinated coding challenges and technical quizzes during the college fest.'],
    stack: ['Leadership', 'Event coordination', 'Technical teamwork'],
  },
] as const;

type Credential = {
  title: string;
  issuer: string | null;
  description: string;
  category: string;
  year?: string;
  url?: string;
  image?: { src: string; width: number; height: number };
};

export const credentials: readonly Credential[] = [
  { title: 'Programming in Java', issuer: 'NPTEL', category: 'Programming', description: 'Object-oriented programming, data structures, exception handling, multithreading, and GUI development.' },
  { title: 'Chatbot Development', issuer: null, category: 'Conversational AI', description: 'Conversational flows, natural language processing, and messaging integration.' },
  { title: 'Cybersecurity Fundamentals', issuer: null, category: 'Security', description: 'Phishing, social engineering, threat identification, and security operations centre fundamentals.' },
];

export const process = [
  { title: 'Frame the problem', detail: 'Define the user, the behavior they need, and the evidence that will show whether the solution works.' },
  { title: 'Design the boundaries', detail: 'Decide where state belongs, how data moves, and what each part of the system can guarantee.' },
  { title: 'Build in small slices', detail: 'Make a narrow path work end to end, keep interfaces readable, and review AI-assisted changes before relying on them.' },
  { title: 'Test the difficult cases', detail: 'Use tests, debugging and browser checks to exercise failures, retries, accessibility and real user interactions.' },
  { title: 'Measure and ship', detail: 'Check build output and runtime behavior, then document how the system works and how to operate it.' },
] as const;
