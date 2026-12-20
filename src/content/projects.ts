export type ProjectImage = { src: string; alt: string; caption: string; width: number; height: number };
export type Stage = { label: string; detail: string; tech: string };
export type Project = {
  slug: string;
  title: string;
  short: string;
  category: string;
  summary: string;
  problem: string;
  solution: string;
  contribution: string;
  decisions: readonly { title: string; description: string }[];
  stack: readonly string[];
  stages: readonly Stage[];
  images: readonly ProjectImage[];
  results: readonly string[];
  accent: string;
  concept?: boolean;
  status?: string;
  repo?: string;
  demo?: string;
};

const shot = (name: string, alt: string, caption: string, width = 1540, height = 866): ProjectImage =>
  ({ src: `/media/${name}.webp`, alt, caption, width, height });

export const cropLabels = [
  'Chilli Disease', 'Cotton Disease', 'Groundnut Disease', 'Healthy',
  'Heat Stress', 'Maize Disease', 'Sorghum Disease',
] as const;

export const eventlyMetrics = [
  { value: '159', label: 'Passing tests', note: '90 backend · 69 frontend' },
  { value: '88%', label: 'Backend coverage', note: 'Statements and branches' },
  { value: '95.5%', label: 'Frontend line coverage', note: 'Reported in the project test run' },
] as const;

export const projects: readonly Project[] = [
  {
    slug: 'legal-rag', title: 'Multi-Agent RAG System for Indian Law', short: 'Multi-Agent RAG',
    category: 'AI Engineering · Flagship', accent: '#a6a6ff',
    summary: 'A legal research and debate system that retrieves Indian law documents and grounds answers in cited sources.',
    problem: 'A legal research interface has to help readers trace an answer back to the relevant provision. A debate workflow also needs to keep the opposing arguments distinct and preserve the question being argued.',
    solution: 'A Next.js research interface sends legal questions and debate requests to FastAPI. Semantic retrieval brings relevant Indian law passages into context, while LangGraph coordinates agent roles and the flow of a debate.',
    contribution: 'I built the retrieval, conversational memory, REST API, and React interface. I refined prompts and retrieval across question answering, document analysis, and debate workflows.',
    decisions: [
      { title: 'Separate retrieval and argument', description: 'ChromaDB ranks source passages before generation. Prosecutor and defense roles use the retrieved context to develop distinct arguments.' },
      { title: 'Preserve a reviewable trail', description: 'The system surfaces source citations and act or section references. The documented fallback keeps unsupported references out of the response.' },
      { title: 'Keep conversation context', description: 'Conversational memory preserves the subject of follow-up questions while the retrieval layer brings in the passages relevant to each request.' },
    ],
    stack: ['Next.js', 'React', 'FastAPI', 'Python', 'LangGraph', 'LangChain', 'ChromaDB', 'Ollama'],
    stages: [
      { label: 'Ask', tech: 'Next.js / FastAPI', detail: 'A legal question, uploaded document or debate prompt enters through the web interface. The API routes it to the relevant workflow.' },
      { label: 'Retrieve', tech: 'ChromaDB', detail: 'Semantic search ranks passages from the Indian law corpus. Relevant excerpts and conversation context give the agents evidence to work with.' },
      { label: 'Debate', tech: 'LangGraph', detail: 'The prosecution and defense reason from separate roles. Orchestration keeps their turns, retrieved evidence and conversation state together.' },
      { label: 'Review', tech: 'Sources & citations', detail: 'The response returns relevant act and section references, letting the reader inspect evidence alongside the answer or arguments.' },
    ],
    images: [
      shot('law-chat', 'Legal research chat with a question composer and suggested Indian law queries', 'Legal question interface', 1540, 765),
      shot('law-documents', 'Legal document analysis workspace with the source filename and case details redacted', 'Document analysis · case details redacted', 1540, 744),
      shot('law-upload', 'Document analysis interface showing the upload panel', 'Document intake', 1540, 765),
    ],
    results: ['Legal question answering, document analysis, and courtroom-style debate are documented in the public implementation.', 'The interface links answers to retrieved source material where available. The project is an educational research tool.'],
    repo: 'https://github.com/Naveen9850/law_ai',
  },
  {
    slug: 'evently', title: 'Evently', short: 'Evently', category: 'Full-stack · Test-driven development', accent: '#ee88a2',
    summary: 'A full-stack ticket booking system built around test-driven development and dependable inventory.',
    problem: 'A ticket catalog and checkout need to agree on what can still be booked, even as event timing and inventory change.',
    solution: 'A React and Tailwind interface handles discovery, booking and booking history. FastAPI and SQLAlchemy enforce application rules against SQLite and surface unavailable, expired or unauthorized operations.',
    contribution: 'I developed the authenticated application, event and booking workflows, and inventory rules. I used RED–GREEN–REFACTOR through backend and frontend implementation.',
    decisions: [
      { title: 'Recheck at checkout', description: 'Booking validation covers inventory and event state. Tests document a regression where an event began between discovery and checkout.' },
      { title: 'Separate test layers', description: 'Backend tests exercise API behavior. Frontend component tests mock the API boundary, while browser checks validate the integrated experience.' },
    ],
    stack: ['FastAPI', 'SQLAlchemy', 'SQLite', 'React', 'Tailwind CSS', 'Pytest', 'Vitest'],
    stages: [
      { label: 'Discover', tech: 'React', detail: 'Browse upcoming events and choose a listing.' },
      { label: 'Validate', tech: 'FastAPI', detail: 'Verify the authenticated request, ticket count and event eligibility.' },
      { label: 'Reserve', tech: 'SQLAlchemy + SQLite', detail: 'Keep event inventory and the confirmed booking consistent.' },
      { label: 'Confirm', tech: 'React', detail: 'Return the booking outcome and make it visible in booking history.' },
    ],
    images: [
      shot('evently-catalog', 'Evently catalog showing a series of colorful event listings', 'Event catalog', 1195, 1180),
      shot('evently-booking', 'An Evently ticket booking dialog showing quantity and total', 'Booking dialog', 1366, 900),
      shot('evently-confirmation', 'Evently confirms a completed booking', 'Booking confirmation', 1366, 900),
      shot('evently-mobile', 'Evently event cards in the narrow mobile layout', 'Mobile catalog', 375, 811),
    ],
    results: ['159 passing automated tests: 90 backend and 69 frontend.', '88% combined backend statement and branch coverage and 95.5% frontend line coverage.', 'The verification report records a clean-checkout production build.'],
    repo: 'https://github.com/Naveen9850/Incubyte-test',
  },
  {
    slug: 'plantx', title: 'PlantX', short: 'PlantX', category: 'Applied machine learning', accent: '#a3d8a6',
    summary: 'An image classification workflow for crop stress, with a ResNet50 model, a FastAPI inference service, and a React interface.',
    problem: 'A model prediction needs a clear interface that gives the user enough context to understand what the model reported and how to interpret the output.',
    solution: 'PlantX accepts a leaf image, runs the trained classifier through FastAPI, and presents a predicted class with contextual recommendations. The verified backend defines seven classes.',
    contribution: 'I built the classification workflow and connected it to the inference API and web interface for predictions and recommendations.',
    decisions: [
      { title: 'Use the model vocabulary', description: 'The interface is described using the actual backend classes. The portfolio treats these as prediction labels, rather than established diagnoses.' },
      { title: 'Separate inference from presentation', description: 'The backend owns image preprocessing and ResNet50 inference. The frontend handles image selection and presents the result.' },
    ],
    stack: ['PyTorch', 'ResNet50', 'Python', 'FastAPI', 'React', 'Vercel'],
    stages: [
      { label: 'Upload', tech: 'React', detail: 'Select a leaf image in the classification interface.' },
      { label: 'Prepare', tech: 'FastAPI', detail: 'The backend converts the image into the model’s input representation.' },
      { label: 'Classify', tech: 'ResNet50', detail: 'The trained model predicts one of the seven verified labels.' },
      { label: 'Explain', tech: 'React', detail: 'The prediction and contextual recommendations are presented to the user.' },
    ],
    images: [
      shot('plantx-detection', 'PlantX crop stress detection interface with the leaf image upload panel', 'Classification interface'),
      shot('plantx-intro', 'Black Soil Crop Stress Intelligence System introduction screen', 'Product introduction'),
    ],
    results: ['The public backend defines seven model labels.', 'The public frontend is reachable and opens at sign-in.'],
    repo: 'https://github.com/Naveen9850/backend_project_NPG', demo: 'https://frontend-project-npg.vercel.app/',
  },
  {
    slug: 'nemo-ai', title: 'Nemo AI Financial Assistant', short: 'Nemo AI',
    category: 'AI · Mobile application', accent: '#b9a8f5',
    status: 'Android emulator and synthetic web prototype',
    summary: 'An Expo financial assistant with a spending estimate, purchase scenarios, bank-statement review, and an AI chat grounded in the user’s recorded activity.',
    problem: 'People need to distinguish recorded income and expenses from estimates, understand a projected shortfall, and review imported transactions before saving them.',
    solution: 'Nemo shows actuals alongside SafeSpend estimates, models purchase scenarios, and previews supported PDF statement entries for review. Gemini selects available assistant tools, while FastAPI owns calculations and formats the results.',
    contribution: 'I brought the Expo screens and FastAPI service together around a typed API, integrated Supabase and Gemini, and verified the synthetic walkthrough and Android emulator preview.',
    decisions: [
      { title: 'Show actuals and estimates separately', description: 'Actuals come from recorded activity. SafeSpend and Future are estimates and can show a shortfall.' },
      { title: 'Review imported statements', description: 'SmartScan extracts entries from supported statement PDFs and presents a review step before saving selected entries.' },
      { title: 'Keep financial calculations in the backend', description: 'The assistant selects available tools. The backend computes figures and returns structured results.' },
    ],
    stack: ['Expo', 'React Native', 'TypeScript', 'Python', 'FastAPI', 'Supabase', 'PostgreSQL', 'Gemini', 'Render'],
    stages: [
      { label: 'Track', tech: 'Expo / React Native', detail: 'Record transactions and see actual income and expenses alongside the SafeSpend estimate.' },
      { label: 'Review', tech: 'FastAPI / SmartScan', detail: 'Review extracted entries from supported bank-statement PDFs before saving them.' },
      { label: 'Ask', tech: 'Gemini tools', detail: 'The assistant selects a backend tool to answer questions about recorded activity.' },
      { label: 'Plan', tech: 'Nemo Future', detail: 'Estimate the monthly amount needed for a purchase and see any projected shortfall.' },
    ],
    images: [
      { src: '/media/nemo/safespend.webp', alt: 'Nemo SafeSpend home with synthetic balances and spending categories', caption: 'SafeSpend · synthetic walkthrough', width: 412, height: 892 },
      { src: '/media/nemo/assistant.webp', alt: 'Ask Nemo screen with suggested money questions and a message composer', caption: 'Ask Nemo · synthetic walkthrough', width: 412, height: 892 },
      { src: '/media/nemo/plan.webp', alt: 'Nemo Future purchase estimate with synthetic savings and goals', caption: 'Nemo Future · synthetic walkthrough', width: 412, height: 892 },
    ],
    results: [
      'Verified the synthetic web walkthrough and installed and launched the preview on an Android emulator.',
      'The project recorded integration checks for Supabase authentication, Postgres and Gemini tool calling using disposable accounts.',
    ],
  },
  {
    slug: 'kvolt', title: 'KVolt', short: 'KVolt', category: 'EV charging · Client project', accent: '#e1b088',
    status: 'Ongoing Client Project — In Development', concept: true,
    summary: 'A client website in development for an EV charging business, with an interactive visual direction and a station discovery concept.',
    problem: 'Drivers and business visitors need clear station information, a quick path to contact, and a coherent explanation of the charging offering.',
    solution: 'An in-development presentation pairs a cinematic charging visual with practical station information and contact routes. Google Maps, payments and a dashboard are planned features.',
    contribution: 'I am working on the site’s interactive design direction, planned functionality, and development. The illustration shows the creative direction for the presentation.',
    decisions: [
      { title: 'Bring practical details forward', description: 'The planned experience prioritizes station locations, business information, and contact.' },
      { title: 'Sequence transactional work', description: 'Payment integration and a dashboard are planned follow-on work.' },
    ],
    stack: ['Interactive 3D direction', 'Web development', 'Planned Google Maps integration'],
    stages: [
      { label: 'Explore', tech: 'In development', detail: 'Establish an interactive charging introduction and product direction.' },
      { label: 'Locate', tech: 'Planned', detail: 'Surface stations and map-based location information.' },
      { label: 'Connect', tech: 'Planned', detail: 'Make business details and contact accessible.' },
      { label: 'Manage', tech: 'Planned', detail: 'Explore payment integration and a supporting dashboard.' },
    ],
    images: [shot('kvolt', 'Concept illustration of an electric vehicle beneath a charging canopy at dusk', 'AI-generated concept illustration', 1500, 900)],
    results: ['Development is ongoing. The website, payment integrations, and dashboard are presented as project scope.'],
  },
  {
    slug: 'payments', title: 'Payments Checkout & Webhook Service', short: 'Payments', category: 'Backend reliability', accent: '#b9a8f5', concept: true,
    summary: 'A Stripe test-mode checkout with signed webhooks, idempotent processing and deliberate failure-case testing.',
    problem: 'A payment gateway can retry the same event after a network failure. Checkout and local records still need to agree on the outcome.',
    solution: 'The service initiates payment in Stripe test mode, verifies the webhook signature, and reconciles payment state with SQL persistence. Its event handling is idempotent.',
    contribution: 'I implemented the checkout, confirmation, refunds and webhook processing, and tested declined payments, duplicate events and retry scenarios.',
    decisions: [
      { title: 'Verify the source first', description: 'Webhook signatures are checked before the service applies business logic.' },
      { title: 'Handle repeated delivery', description: 'Idempotent event processing protects local payment state when the same event arrives more than once.' },
    ],
    stack: ['Stripe API test mode', 'Node.js', 'React / Next.js', 'SQL'],
    stages: [
      { label: 'Checkout', tech: 'Test-mode Stripe', detail: 'Start a checkout and create the payment in Stripe test mode.' },
      { label: 'Verify', tech: 'Signed webhook', detail: 'Check the event signature before processing the submitted event.' },
      { label: 'Reconcile', tech: 'Idempotent event handling', detail: 'Process event state consistently, including during duplicate delivery and retries.' },
      { label: 'Record', tech: 'SQL', detail: 'Persist the payment outcome for confirmation or follow-up.' },
    ],
    images: [shot('payments', 'Concept illustration of machined metal layers joined by a gold circuit trace', 'AI-generated concept illustration', 1500, 900)],
    results: ['Validated declined payments, duplicate webhook delivery, and network retry behavior in test mode.'],
  },
  {
    slug: 'llm-fine-tuning', title: 'Domain-Specific LLM Fine-Tuning', short: 'LLM Fine-Tuning', category: 'Model adaptation', accent: '#a5bdfa', concept: true,
    summary: 'An open-source language model adapted with 4-bit QLoRA, evaluated against its base model, and exported for local inference.',
    problem: 'Adapting a language model to a domain takes a repeatable way to prepare instructions, compare outputs, and run the result outside the training environment.',
    solution: 'A workflow in Google Colab prepares instructions, fine-tunes with Unsloth and QLoRA, compares responses with the base model, and exports GGUF for inference through Ollama.',
    contribution: 'I prepared the training data, carried out the fine-tuning, compared outputs, and exported a locally runnable model.',
    decisions: [
      { title: 'Use parameter-efficient adaptation', description: 'The adaptation uses 4-bit QLoRA to make the training workflow practical in the available environment.' },
      { title: 'Separate training from serving', description: 'GGUF export enables deployment to a local Ollama workflow, independent of the Colab training environment.' },
    ],
    stack: ['Python', 'Unsloth', 'QLoRA', 'Hugging Face', 'TRL', 'Google Colab', 'GGUF', 'Ollama'],
    stages: [
      { label: 'Prepare', tech: 'Instruction data', detail: 'Format domain examples as instructions for the training run.' },
      { label: 'Adapt', tech: 'Unsloth + 4-bit QLoRA', detail: 'Fine-tune the open-source model using parameter-efficient adaptation.' },
      { label: 'Compare', tech: 'Base model', detail: 'Review domain responses against outputs from the base model.' },
      { label: 'Serve', tech: 'GGUF + Ollama', detail: 'Export the result and run inference locally through Ollama.' },
    ],
    images: [shot('llm', 'Concept illustration of perforated titanium plates gathering around a light prism', 'AI-generated concept illustration', 1500, 900)],
    results: ['Completed a base-model output comparison and a GGUF export for local serving.'],
  },
];

export const archive = [
  { title: 'Copy Application Management System', category: 'Workflow interfaces', description: 'Separate interfaces for citizens, staff and administrators in a court copy-application workflow.', repo: 'https://github.com/Naveen9850/CA-application', demo: 'https://ca-application-three.vercel.app/' },
  { title: 'Patient Dashboard', category: 'Data visualization', description: 'A responsive Chart.js dashboard that consumes REST API data.' },
  { title: 'Virtual Hub', category: 'Real-time collaboration', description: 'Synchronized video, chat and calls with SQL-backed storage.' },
  { title: 'Smart Contracts', category: 'Blockchain development', description: 'Solidity implementation and testing using Remix and MetaMask.' },
] as const;

export const earlierPortfolioProjects = [
  { title: 'Custom Object Detection', category: 'Computer vision', description: 'YOLO-based object detection using Roboflow for dataset annotation and Google Colab for training.' },
  { title: 'SmartVision Image Classifier', category: 'Deep learning', description: 'Image classification using TensorFlow, CNNs, and MobileNetV2 transfer learning.' },
  { title: 'Responsive AI Chatbot', category: 'AI and NLP', description: 'Python chatbot with natural language processing and a designed conversational flow.' },
] as const;
