# Research Methodology

## Purpose

This document defines the research process for discovering real factory services, how those services are delivered today, what software supports them, and where software or AI opportunities may exist.

The goal is to collect evidence-backed findings, not random ideas.

## Stage 1 Research Question

> What services do real factories need, how are those services currently provided, what software supports them, and where are there underserved problems that could become a software or AI graduation project?

This project is about services around factories, not only SaaS.

## What Counts as a Service?

Use the same definition across the whole team.

### 1. External services
A separate company provides the service to the factory.

Examples:
- Industrial equipment maintenance
- Calibration
- Pest control
- Industrial cleaning
- Waste management
- Security
- Transportation
- Equipment rental
- Quality inspection
- ISO certification
- Industrial IT support
- Cybersecurity
- Recruitment
- Logistics

Question to ask:
- Does a factory need to hire someone else to perform this?

### 2. Internal factory services
The factory provides the service or process internally.

Examples:
- Maintenance management
- Quality control
- Procurement
- Inventory management
- Production planning
- Worker scheduling
- Safety management
- Equipment monitoring
- Internal transportation
- Document management

Question to ask:
- Is this a service or process the factory must operate itself?

### 3. Software-enabled services
A software company provides a service to factories.

Examples:
- CMMS
- ERP
- MES
- QMS
- Procurement SaaS
- Fleet management
- Workforce management
- Supply-chain software
- AI inspection
- Predictive maintenance
- Document processing

Important:
- Do not only collect the software name.
- Record the business problem it solves.

## Research Unit

Use this rule:

> One row = one factory service or one factory problem

Do not make one row equal to one company only.

One company can appear multiple times if it provides multiple services.

## Required Research Card

Every service must have its own research card.

Use this structure:

```text
# Service Name

## 1. Service Category
External / Internal / Software-enabled

## 2. Industry
Which type of factory needs this?

## 3. What does the service do?
2–5 sentences explaining the service.

## 4. Factory Problem
What problem does this solve?

## 5. Who provides it?
Company/provider examples.

## 6. How is it currently provided?
Describe the actual workflow.

## 7. Existing Software
What software or platforms are used?

## 8. Existing Competitors
List companies or products solving this problem.

## 9. What is missing?
What is inefficient, expensive, manual, or fragmented?

## 10. AI Opportunity
Could AI meaningfully improve this?

## 11. Potential Graduation Project
What could we build?

## 12. Evidence / How was this information obtained?
- Source:
- URL:
- Type of source:
- What the source proves:

## 13. Researcher

## 14. Date
YYYY-MM-DD
```

## Research Database

Use CSV or Excel as the main research database.

Markdown is useful for summaries, but CSV or Excel is better for filtering, sorting, and scoring many entries.

### Recommended columns

| ID | Service | Category | Industry | Problem | Current Solution | Software Used | Providers | AI Potential | Opportunity | Source | Researcher | Date |
|---|---|---|---|---|---|---|---|---|---|---|---|---|

### How to use the columns

- ID: a unique code for the row
- Service: the service or problem name
- Category: external, internal, or software-enabled
- Industry: the factory sector
- Problem: the pain point being studied
- Current Solution: how the problem is handled today
- Software Used: tools or systems already in use
- Providers: companies or service providers involved
- AI Potential: low, medium, or high
- Opportunity: how strong the graduation project opportunity is
- Source: where the information came from
- Researcher: who collected the data
- Date: when the finding was recorded

### Example rows

| ID | Service | Category | Industry | Problem | Current Solution | Software Used | Providers | AI Potential | Opportunity | Source | Researcher | Date |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| F001 | Machine Maintenance | External / Internal | Manufacturing | Unexpected downtime | Manual inspection | Excel / CMMS | Maintenance contractors | High | High | Company website, case study, product page | Researcher 1 | 2026-08-17 |
| F002 | Procurement RFQ Management | Internal / Software-enabled | Manufacturing | Comparing supplier quotations | Excel / Email | ERP / Procurement SaaS | Procurement software vendors | High | High | Supplier website, demo page, industry article | Researcher 2 | 2026-08-17 |
| F003 | Fleet Maintenance | External / Software-enabled | Logistics | Vehicle maintenance coordination | WhatsApp / Excel | None or fleet SaaS | Fleet service providers | High | Medium | Website, public review, sales page | Researcher 3 | 2026-08-17 |

## How to Judge Opportunity

Do not force every service to become a graduation project.

Treat each finding as one of these:

### Existing service with no obvious opportunity
The service already has strong providers and software.

Record it anyway.

### Existing service with opportunity
The service exists, but current solutions are fragmented, manual, expensive, or weak.

### Missing or weak service
No clear solution exists for a recurring factory problem.

This deserves higher validation priority.

## Team Structure

Use six researchers, each with a clear scope.

1. Food and beverage manufacturing
2. Pharmaceutical and chemical
3. Textile, furniture, and consumer manufacturing
4. Automotive, metal, plastic, and heavy industry
5. Packaging, electronics, and electrical manufacturing
6. Cross-industry factory services

The sixth researcher should focus on repeated services across industries:

- Procurement
- Maintenance
- Quality
- Logistics
- HR
- Safety
- Waste
- IT
- Security
- Compliance
- Energy
- Documentation

## Shared Workflow

Each researcher follows the same sequence:

1. Choose an industry
2. Find real factories
3. Understand their operations
4. Identify factory services
5. Find service providers
6. Find software
7. Find problems and gaps
8. Investigate AI opportunity
9. Record evidence

Do not start by searching for generic graduation project ideas.

## Search Strategy

### Find factories

Use searches like:
- Egypt [industry] factories
- Egypt [industry] manufacturers
- Egypt industrial companies [industry]
- Egypt factory [industry]

### Find services

Use searches like:
- "[factory type]" maintenance services
- "[factory type]" industrial services
- "[factory type]" outsourcing
- "[factory type]" contractors
- "[factory type]" service provider

### Find problems

Use searches like:
- "[industry]" manufacturing challenges
- "[industry]" factory problems
- "[industry]" operational challenges
- "[industry]" digital transformation challenges
- "[industry]" maintenance problems
- "[industry]" procurement challenges

### Find software

Use searches like:
- "[problem]" software
- "[service]" SaaS
- "software for manufacturing"
- "[industry]" ERP
- "AI software" [problem]

### Find evidence

Use searches like:
- "[company]" annual report
- "[company]" case study
- "[company]" digital transformation
- "[company]" maintenance
- "[company]" procurement

## Minimum Output Per Researcher

For the first research round, each person should aim for:

- 10 real factories
- 20 to 30 factory services
- at least 10 detailed research cards

That means the team should aim for roughly 60 factories in total and a strong set of service observations across industries.

## What Not to Do

- Do not start by designing the graduation project.
- Do not research only SaaS.
- Do not assume a competitor means the idea is bad.
- Do not assume no competitor means the idea is good.
- Do not write unsupported claims.
- Do not collect a directory of random software names.

## Repository Structure

Start with a simple structure:

```text
services-research/
├── methodology/
├── database/
├── research/
└── opportunities/
```

Let the structure grow naturally after the first round of research.

## First Concrete Task

Before the team starts collecting data, finish the methodology document and use it as the single instruction sheet.

The document should answer:

1. What are we researching?
2. What counts as a service?
3. What counts as a valid finding?
4. What sources are acceptable?
5. How should evidence be recorded?
6. How should a service be documented?
7. What should go in the CSV?
8. How do we identify an opportunity?
9. What should researchers not do?
10. What is each member expected to deliver?

After that, create the CSV schema, then the six-person assignments, then the first batch of research.

---

This document is the baseline methodology for the factory-services research project.
