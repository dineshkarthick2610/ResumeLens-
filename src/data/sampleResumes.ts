import { SampleResume } from '../types';

export const SAMPLE_RESUMES: SampleResume[] = [
  {
    id: 'sample-entry-basic',
    label: 'Entry-Level (Python, Java, C++)',
    roleFocus: 'Junior Software Developer',
    targetCompany: 'Zoho',
    content: `Karthik Subramanian
Computer Science Graduate | Austin, TX | github.com/karthik-dev

SUMMARY
Entry-level software developer with strong foundations in Python, Java, C++, SQL, and clear team communication. Looking to build reliable backend tools and customer-facing applications.

EDUCATION & INTERNSHIP
Software Engineering Intern — CampusTech Solutions (May 2025 – Aug 2025)
- Built Python data validation scripts and SQL queries to clean student enrollment records, saving the operations team 6 hours per week.
- Assisted senior engineers in fixing Java REST API bugs and presented weekly sprint updates to a 6-person team.

PROJECTS
Campus Library Queue Manager (Java, SQL, Git)
- Developed a console and REST-backed book reservation system in Java using OOP principles and MySQL.
- Wrote unit tests covering borrowing limits and documented setup steps for 3 teammates.

Algorithmic Path Visualizer (C++, Python)
- Implemented Dijkstra and A* shortest-path solvers in C++ with a Python benchmarking script comparing execution times across 1,000 graphs.

SKILLS
Programming: Python, Java, C++, SQL, HTML/CSS
Tools & Core: Git, Linux, Data Structures, OOP, REST APIs
Soft Skills: Written Documentation, Sprint Presentations, Team Collaboration`,
  },
  {
    id: 'sample-fullstack',
    label: 'Moderate Full-Stack (TS & React)',
    roleFocus: 'Product Software Engineer',
    targetCompany: 'Atlassian',
    content: `Maya Lin
Full-Stack Software Engineer | San Francisco, CA | github.com/mayalin-dev | linkedin.com/in/mayalin

SUMMARY
Full-stack software engineer with 4 years of experience building responsive web applications, checkout pipelines, and API integrations in TypeScript, React, Python, Node.js, and PostgreSQL.

EXPERIENCE
Software Engineer II — FinLedger Inc. (2023 – Present)
- Re-architected the merchant settlement dashboard in React, TypeScript, and Tailwind CSS, cutting p95 page load latency from 1.4s to 310ms across 18,000 daily active accounts.
- Designed idempotent webhook ingestion endpoints in Node.js and Express backed by PostgreSQL and Redis locks, eliminating duplicate ledger entries during traffic spikes (99.98% reliability).
- Built automated end-to-end Playwright test suites in GitHub Actions, reducing production regression incidents by 45% over two quarters.

Software Engineer — CartPulse (2021 – 2023)
- Developed multi-step checkout components and Python/REST API integrations handling $12M+ monthly GMV.
- Worked on database migrations and query optimization in PostgreSQL, improving slow reporting queries.
- Collaborated with designers and product managers to ship accessibility fixes and run weekly stakeholder demos.

TECHNICAL SKILLS
Languages: TypeScript, JavaScript, Python, SQL
Frameworks: React, Node.js, Express, Next.js, Tailwind CSS
Data & Infra: PostgreSQL, Redis, Docker, AWS, GitHub Actions, Playwright
Communication: Design Doc Authoring, Cross-Team Demos, Code Review Mentorship`,
  },
  {
    id: 'sample-highpay-systems',
    label: 'Senior High-Paying (Java, C++, Scale)',
    roleFocus: 'Senior Backend Systems Engineer',
    targetCompany: 'Amazon',
    content: `Arjun Mehta
Senior Distributed Systems Engineer | Seattle, WA | github.com/arjun-sys

SUMMARY
Senior systems engineer with 7 years of experience designing fault-tolerant event pipelines, high-throughput storage services, and low-latency backends in Java, C++, Go, AWS, and PostgreSQL.

EXPERIENCE
Senior Backend Engineer — StreamGrid Cloud (2022 – Present)
- Architected a partitioned Kafka consumer fleet in Java and Go processing 85,000 telemetry events/sec with deterministic backpressure and graceful shard rebalancing.
- Reduced PostgreSQL read replica lag from 4.2s to under 180ms by introducing connection pooling (PgBouncer), composite partial indexes, and batched upserts.
- Authored 6-page architecture narratives and OpenTelemetry SLO burn-rate alerts across 14 production microservices, mentoring 4 mid-level engineers.

Backend Engineer — NovaCompute (2019 – 2022)
- Built C++ telemetry aggregation workers and gRPC control-plane services deployed across multi-AZ AWS EKS clusters via Terraform.
- Migrated legacy monolith endpoints to containerized services and improved automated integration test coverage.

TECHNICAL SKILLS
Languages: Java, C++, Go, Python, SQL
Infrastructure: AWS, Kubernetes, Docker, Terraform, Kafka, gRPC, OpenTelemetry
Storage: PostgreSQL, DynamoDB, Redis
Leadership: Architecture Narratives, Technical Mentoring, Incident Postmortems`,
  },
];
