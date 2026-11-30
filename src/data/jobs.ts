import { JobListing } from '../types';

export const JOB_LISTINGS: JobListing[] = [
  {
    id: 'job-entry-python-java',
    title: 'Junior Software Developer (Python, Java & C++)',
    company: 'Zoho',
    companyStage: 'Enterprise SaaS · 15,000+ employees',
    location: 'Austin, TX / Chennai',
    workMode: 'On-site',
    seniority: 'Entry-Level',
    payTier: 'Basic / Entry',
    track: 'Core Programming',
    salaryRange: '$72,000 – $94,000',
    postedAgo: '1 day ago',
    summary:
      'Entry-level software development role focused on core programming fundamentals in Python, Java, or C++, clean object-oriented design, and collaborative team communication.',
    requiredSkills: ['Python', 'Java', 'C++', 'SQL', 'Git', 'Communication'],
    preferredSkills: ['Data Structures', 'OOP', 'REST APIs', 'Problem Solving'],
    communicationSkills: [
      'Clear written bug & PR explanations',
      'Active listening during code reviews',
      'Ability to walk interviewers through step-by-step logic',
    ],
    deliverables90Days: [
      'Resolve starter backend & utility tickets in Java or Python with unit test coverage.',
      'Write clean SQL queries and small API endpoints under senior engineer mentorship.',
      'Document onboarding setup steps and present sprint demos to product teammates.',
    ],
    practicalExpectation:
      'Strong grasp of loops, arrays, hash maps, OOP principles, basic SQL joins, and clear communication when explaining your code.',
    howToMakeResume:
      'Lead with 2–3 working academic or personal projects in Python/Java/C++, list exact tools used, and highlight teamwork or presentation experience.',
  },
  {
    id: 'job-entry-google-swe1',
    title: 'Software Engineer I, Early Career',
    company: 'Google',
    companyStage: 'Public · Global Technology',
    location: 'Mountain View, CA',
    workMode: 'Hybrid',
    seniority: 'Entry-Level',
    payTier: 'Basic / Entry',
    track: 'Core Programming',
    salaryRange: '$135,000 – $165,000',
    postedAgo: '2 days ago',
    summary:
      'Early-career engineering role building reliable backend services, internal developer tools, and data pipelines using Python, Java, or C++.',
    requiredSkills: ['Python', 'Java', 'C++', 'Data Structures', 'Algorithms', 'Communication'],
    preferredSkills: ['Linux', 'Git', 'Unit Testing', 'Distributed Systems'],
    communicationSkills: [
      'Structured technical problem-solving narration',
      'Concise design doc writing',
      'Cross-functional collaboration',
    ],
    deliverables90Days: [
      'Ship well-tested production CLs in C++, Java, or Python with peer review sign-off.',
      'Add automated regression tests and clear monitoring logs to team services.',
      'Collaborate with teammates to triage customer-facing latency issues.',
    ],
    practicalExpectation:
      'Clean algorithmic problem solving, readable modular code, edge-case testing, and clear verbal communication of trade-offs.',
    howToMakeResume:
      'Use Google X-Y-Z bullet format ("Accomplished X as measured by Y, by doing Z"), keep it to 1 page, and quantify project outcomes.',
  },
  {
    id: 'job-entry-support-dev',
    title: 'Associate Application & Python Engineer',
    company: 'CloudBridge Tech',
    companyStage: 'Growth · 420 employees',
    location: 'Chicago, IL',
    workMode: 'Remote',
    seniority: 'Entry-Level',
    payTier: 'Basic / Entry',
    track: 'Backend & Systems',
    salaryRange: '$68,000 – $88,000',
    postedAgo: '3 days ago',
    summary:
      'Ideal entry-level role for candidates strong in Python scripting, SQL troubleshooting, and clear client communication.',
    requiredSkills: ['Python', 'SQL', 'Linux', 'Git', 'Communication', 'Problem Solving'],
    preferredSkills: ['Java', 'REST APIs', 'Docker', 'JSON'],
    communicationSkills: [
      'Translating technical errors into plain language for stakeholders',
      'Timely status updates in Slack and Jira',
    ],
    deliverables90Days: [
      'Build Python automation scripts to validate CSV/JSON customer data imports.',
      'Debug SQL query bottlenecks and reproduce customer tickets in staging.',
      'Maintain internal runbooks and present weekly reliability summaries.',
    ],
    practicalExpectation:
      'Demonstrated Python automation scripts, SQL fluency, and dependable written communication.',
    howToMakeResume:
      'Emphasize troubleshooting wins, scripting automations, internships, and any customer-facing or team leadership communication.',
  },
  {
    id: 'job-moderate-atlassian-be',
    title: 'Software Engineer II, Platform APIs (Java & Python)',
    company: 'Atlassian',
    companyStage: 'Public · Collaboration Software',
    location: 'San Francisco, CA',
    workMode: 'Remote',
    seniority: 'Moderate',
    payTier: 'Moderate',
    track: 'Backend & Systems',
    salaryRange: '$145,000 – $178,000',
    postedAgo: '2 days ago',
    summary:
      'Mid-level backend role designing scalable REST and event-driven APIs in Java and Python serving millions of daily team workflows.',
    requiredSkills: ['Java', 'Python', 'PostgreSQL', 'REST APIs', 'Docker', 'Communication'],
    preferredSkills: ['Spring Boot', 'Kafka', 'AWS', 'CI/CD'],
    communicationSkills: [
      'Async RFC authoring for distributed teams',
      'Constructive code review mentorship',
    ],
    deliverables90Days: [
      'Migrate high-traffic webhook endpoints to async worker queues with retry policies.',
      'Optimize PostgreSQL indexes to trim p95 API response time by 30%.',
      'Partner with product managers on API schema versioning and rollout metrics.',
    ],
    practicalExpectation:
      'Solid production debugging history, clean API contracts, automated integration testing, and crisp async communication.',
    howToMakeResume:
      'Show ownership of production APIs, latency/uptime numbers, database tuning, and cross-team collaboration.',
  },
  {
    id: 'job-moderate-fullstack-beacon',
    title: 'Product Software Engineer (TypeScript & Python)',
    company: 'Beacon Health Ops',
    companyStage: 'Series A · 55 employees',
    location: 'Boston, MA',
    workMode: 'Hybrid',
    seniority: 'Moderate',
    payTier: 'Moderate',
    track: 'Full-Stack',
    salaryRange: '$130,000 – $162,000',
    postedAgo: '2 days ago',
    summary:
      'Moderate-experience full-stack role shipping scheduling automation, audit trails, and clinical operations dashboards.',
    requiredSkills: ['TypeScript', 'React', 'Python', 'PostgreSQL', 'SQL', 'Communication'],
    preferredSkills: ['Node.js', 'Tailwind CSS', 'Docker', 'Playwright'],
    communicationSkills: [
      'Partnering directly with non-technical operations users',
      'Clear demo walkthroughs and requirement scoping',
    ],
    deliverables90Days: [
      'Ship a conflict-aware shift scheduling calendar with optimistic UI updates.',
      'Add end-to-end Playwright coverage for critical intake workflows.',
      'Build CSV/JSON audit export pipelines with strict role-based access enforcement.',
    ],
    practicalExpectation:
      'End-to-end ownership from SQL migration to accessible UI, plus strong stakeholder communication.',
    howToMakeResume:
      'Pair frontend UX metrics with backend reliability work and show how you turned user feedback into shipped features.',
  },
  {
    id: 'job-moderate-microsoft-cpp',
    title: 'Software Engineer II, Core Runtime & Systems (C++)',
    company: 'Microsoft',
    companyStage: 'Public · Cloud & Developer Tools',
    location: 'Redmond, WA',
    workMode: 'Hybrid',
    seniority: 'Moderate',
    payTier: 'Moderate',
    track: 'Core Programming',
    salaryRange: '$148,000 – $185,000',
    postedAgo: '4 days ago',
    summary:
      'Build high-performance developer runtime tooling, diagnostics, and cross-platform libraries in modern C++ and Python.',
    requiredSkills: ['C++', 'Python', 'Data Structures', 'Linux', 'Git', 'Communication'],
    preferredSkills: ['CMake', 'Rust', 'Debugging', 'CI/CD'],
    communicationSkills: [
      'Technical specification reviews',
      'Cross-org dependency alignment',
    ],
    deliverables90Days: [
      'Profile memory allocations in core telemetry agents and eliminate leaks.',
      'Automate cross-platform C++ regression suites in CI pipelines.',
      'Author clear diagnostic error messages and developer documentation.',
    ],
    practicalExpectation:
      'Memory safety discipline, profiling fluency, clean C++17/20 idioms, and collaborative design reviews.',
    howToMakeResume:
      'Highlight C++ systems projects, memory/CPU optimization percentages, debugging tools used, and clear technical writing.',
  },
  {
    id: 'job-highpay-stripe-checkout',
    title: 'Senior Full-Stack Engineer, Checkout Runtime',
    company: 'Stripe',
    companyStage: 'Late Stage · Global Payments',
    location: 'San Francisco, CA',
    workMode: 'Hybrid',
    seniority: 'Senior',
    payTier: 'High-Paying',
    track: 'Full-Stack',
    salaryRange: '$210,000 – $265,000',
    postedAgo: '2 days ago',
    summary:
      'High-impact role owning low-latency checkout flows, idempotent payment APIs, and merchant instrumentation serving millions of transactions.',
    requiredSkills: ['TypeScript', 'React', 'Node.js', 'PostgreSQL', 'Redis', 'Communication'],
    preferredSkills: ['Ruby', 'Go', 'Playwright', 'System Design'],
    communicationSkills: [
      'Writing crisp engineering design docs',
      'Leading incident postmortems calmly and clearly',
    ],
    deliverables90Days: [
      'Reduce checkout p95 render-to-interactive latency below 180ms across mobile web.',
      'Implement deterministic idempotency keys and retry telemetry across webhooks.',
      'Ship self-serve merchant failure diagnostics with real-time trace lookup.',
    ],
    practicalExpectation:
      'Production fault tolerance, strict API contract design, measurable latency improvements, and strong written clarity.',
    howToMakeResume:
      'Detail high-reliability systems, exact transaction or traffic scale, latency reductions (e.g. p95), and engineering leadership.',
  },
  {
    id: 'job-highpay-amazon-sde3',
    title: 'Senior Backend Systems Engineer (Java, C++ & Distributed)',
    company: 'Amazon',
    companyStage: 'Public · Cloud & E-Commerce',
    location: 'Seattle, WA',
    workMode: 'On-site',
    seniority: 'Senior',
    payTier: 'High-Paying',
    track: 'Backend & Systems',
    salaryRange: '$215,000 – $275,000',
    postedAgo: '3 days ago',
    summary:
      'Architect ultra-reliable distributed order routing and storage services handling peak global throughput in Java, C++, and AWS.',
    requiredSkills: ['Java', 'C++', 'Distributed Systems', 'AWS', 'System Design', 'Communication'],
    preferredSkills: ['DynamoDB', 'Kafka', 'Kubernetes', 'Python'],
    communicationSkills: [
      'Data-backed 6-pager narrative writing',
      'Mentoring junior SDEs and leading bar-raising reviews',
    ],
    deliverables90Days: [
      'Re-architect partition key strategies to eliminate hot-shard throttling at peak load.',
      'Establish automated multi-region failover drills and SLA alarm thresholds.',
      'Drive cross-team architecture sign-off via written technical narratives.',
    ],
    practicalExpectation:
      'Deep distributed systems trade-offs, operational excellence metrics, and leadership-level communication aligned with ownership.',
    howToMakeResume:
      'Map bullets to Ownership and Dive Deep: state baseline metrics, architectural bottlenecks solved, and dollar/latency impact.',
  },
  {
    id: 'job-highpay-ai-systems',
    title: 'Staff Applied AI & Search Infrastructure Engineer',
    company: 'Lexicon Labs',
    companyStage: 'Series B · Enterprise AI',
    location: 'New York, NY',
    workMode: 'Remote',
    seniority: 'Staff',
    payTier: 'High-Paying',
    track: 'AI & Data',
    salaryRange: '$230,000 – $295,000',
    postedAgo: '1 day ago',
    summary:
      'Lead production LLM orchestration, hybrid vector/BM25 retrieval pipelines, and automated accuracy evaluation harnesses.',
    requiredSkills: ['Python', 'TypeScript', 'PostgreSQL', 'LLM APIs', 'System Design', 'Communication'],
    preferredSkills: ['pgvector', 'Rust', 'Docker', 'OpenTelemetry'],
    communicationSkills: [
      'Executive-ready accuracy & cost trade-off reporting',
      'Cross-functional alignment with ML research & product',
    ],
    deliverables90Days: [
      'Deploy an automated regression suite scoring 5,000+ enterprise extraction cases.',
      'Cut median LLM pipeline cost by 40% via model routing and schema caching.',
      'Design grounded citation interfaces linking extracted facts to source pages.',
    ],
    practicalExpectation:
      'Empirical evaluation discipline, deterministic schema validation, latency budgeting, and clear technical storytelling.',
    howToMakeResume:
      'Prove real AI engineering (evals, recall/precision gains, latency/cost reductions) rather than generic prompt buzzwords.',
  },
  {
    id: 'job-highpay-frontend-staff',
    title: 'Senior Frontend Architect, Design Systems & Canvas',
    company: 'Gridline Studio',
    companyStage: 'Series B · 95 employees',
    location: 'New York, NY',
    workMode: 'Remote',
    seniority: 'Senior',
    payTier: 'High-Paying',
    track: 'Frontend & UI',
    salaryRange: '$190,000 – $235,000',
    postedAgo: '2 days ago',
    summary:
      'Architect keyboard-first workspace primitives, virtualized data grids, and accessible component libraries at 60fps.',
    requiredSkills: ['TypeScript', 'React', 'CSS', 'Accessibility', 'Testing', 'Communication'],
    preferredSkills: ['Tailwind CSS', 'Web Workers', 'Playwright', 'Vite'],
    communicationSkills: [
      'Documenting component API ergonomics for 40+ engineers',
      'Partnering closely with design leadership',
    ],
    deliverables90Days: [
      'Build a 60fps virtualized grid supporting 50,000 rows with inline keyboard editing.',
      'Achieve WCAG 2.1 AA compliance across all interactive form and modal primitives.',
      'Cut bundle size by 25% through route-level code splitting and tree-shaking audits.',
    ],
    practicalExpectation:
      'Deep DOM/rendering performance mastery, accessibility rigor, and clear API design communication.',
    howToMakeResume:
      'Include live demo links, Lighthouse/Core Web Vitals numbers, accessibility standards met, and adoption across product teams.',
  },
];
