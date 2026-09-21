# Round 2 — Technical Feasibility Research Criteria: Conversational Agentic AI Layer for Construction Safety

## Objective
Determine whether we can realistically build a chatbot-style AI layer for construction site safety — one that interprets safety alerts/events, answers safety-related questions, drafts incident/compliance reports, and recommends corrective actions — by combining open-source LLM/RAG components, without needing to train a model from scratch.

**Scope note:** This service is treated as **standalone**, sitting downstream of a separate computer-vision detection system (covered in a different Round 2 doc). It consumes **structured events** (e.g. `WORKER_IN_EXCAVATOR_SWING_ZONE`, risk score, timestamp, camera ID) as one of its inputs — it does not itself process raw video/images. Grounding-language choice (English/OSHA vs. Arabic/Egyptian OSH sources) is intentionally deferred to Round 3; this round establishes that suitable data exists in principle.

---

## 1. Problem & Scope

### 1.1 Problem Definition (textbook description)
A **Conversational Agentic AI Layer** for industrial safety is a natural-language interface — typically LLM-based — that sits between a facility's safety-monitoring systems (CV alerts, sensor telemetry, incident logs, regulatory documents) and its human operators (safety managers, supervisors, workers). It performs four core functions:

1. **Alert interpretation** — translating structured machine-generated events into plain-language explanations of what happened, why it matters, and what rule/hazard it relates to.
2. **Safety question-answering** — answering natural-language questions about safety procedures, regulations, and site-specific policy, grounded in authoritative documents (a Retrieval-Augmented Generation, or RAG, task).
3. **Report drafting** — synthesizing structured event/incident data (from a shift, a zone, a time window) into a human-readable compliance or audit report.
4. **Corrective action recommendation** — given a detected violation or hazard pattern, suggesting the appropriate remediation step, grounded in regulatory or company policy.

Technically, this is a **retrieval-augmented, tool-using LLM agent** problem, not a computer-vision or classical ML problem. The core technical challenges are: (a) grounding generated text in verifiable source documents to avoid hallucination in a safety-critical context, (b) reliably transforming structured/tabular event data into accurate natural-language summaries, and (c) orchestrating multi-step reasoning (retrieve → verify → generate → check) within acceptable latency and cost.

### 1.2 What exactly is being "detected" / produced?
This service does not detect anything itself — it **interprets and communicates** what an upstream system (CV pipeline, sensors, incident database) has already detected. Concretely it produces:
- [x] **Natural-language alert explanations** — "why did this alert fire, what's the risk, what rule applies"
- [x] **Answers to safety questions** — free-text queries about OSHA/company policy, PPE requirements, procedures
- [x] **Draft reports** — shift summaries, incident reports, compliance audit documents
- [x] **Corrective action suggestions** — ranked/structured recommendations tied to a detected violation
- [x] **Citations/source references** — for every regulatory claim, to support auditability (critical for safety-domain trust)

### 1.3 Input
- [x] **Structured events** — JSON/DB records from the CV pipeline or IoT sensors (event type, timestamp, location, risk score, involved entities)
- [x] **Free-text queries** — natural-language questions typed or spoken by safety managers/workers
- [x] **Document corpus** — regulatory text (OSHA 1926, NIOSH, company SOPs) for retrieval
- [x] **Historical incident logs** — for trend analysis and report context
- [x] **(Optional) Voice input** — via speech-to-text front-end (WhatsApp voice notes, mobile app) — not core to Round 2 scope
- [ ] **Raw video/image** — explicitly out of scope for this layer (handled by the separate CV service)

### 1.4 Output
- [x] **Text (chat responses)** — conversational natural-language answers
- [x] **Structured/formatted reports** — Markdown/PDF/DOCX incident and compliance reports
- [x] **Recommendations list** — ranked corrective actions with citations
- [x] **Alerts routed to humans** — WhatsApp/SMS/dashboard messages (reusing the alerting infra from the CV layer)
- [x] **Citations** — source document + section reference for every regulatory claim

### 1.5 Real-Time Requirement
- [x] **Near real-time:** Acceptable for conversational responses (2–8 seconds is standard for RAG+LLM chat; industry benchmarks show agentic RAG pipelines add 2–5× latency over naive RAG, i.e. low-single-digit seconds) Agentic RAG costs 3-10x more tokens and adds 2-5x latency versus one-pass RAG, and it earns that price on multi-hop questions, ambiguous queries, and high-stakes domains such as legal, medical, or financial ones.
- [x] **Offline/batch:** Acceptable for report generation (shift-end, daily/weekly summaries) — no hard latency constraint.
- [ ] **Hard real-time (<100ms):** Not required — this is explicitly a downstream, human-facing layer, not a control-loop safety trigger.

---

## 2. Problem Description

**What is it?** A safety-domain chatbot/copilot that lets non-technical site staff interact with an otherwise fragmented stack of dashboards, regulations, and event logs through plain conversation, instead of manually digging through PDFs or dashboards.

**Why do we need a solution for it?** Construction safety data today is scattered across CV dashboards, paper/PDF regulations, incident spreadsheets, and radio/WhatsApp chatter. Safety managers spend significant time manually compiling reports and looking up applicable rules — time that could be spent on active hazard prevention. A conversational layer collapses this fragmentation into one interface.

**What does it automate?**
- Manual lookup of regulatory text (searching OSHA/company SOP PDFs by hand)
- Manual compilation of shift/incident reports from raw event logs
- First-line triage of "what does this alert mean and what should I do"

**What value does it add to the industrial sector?**
- Faster response time between hazard detection and corrective action
- Reduced administrative burden on safety managers (report generation is one of the most commonly cited pain points across vendor marketing — it gives teams real-time site monitoring, incident reviews, interpretation of AI-generated alerts, access to compliance documents, and individualized safety recommendations)
- Improved auditability/compliance trail (every answer traceable to a regulation)
- Democratizes access to safety knowledge for non-expert staff (24/7 "co-pilot" rather than requiring a certified EHS expert to be reachable at all times)

---

## 3. Existing Solutions

### 3.1 Providers

| Provider | Product | Capability | Target Industry | Deployment |
| :--- | :--- | :--- | :--- | :--- |
| **viAct** | viGent | LLM-based safety co-pilot: alert interpretation, incident Q&A, report generation, OSHA-aligned recommendations | Construction, Oil & Gas, Mining, Logistics | Cloud / Hybrid, integrates with viAct's own CV modules |
| **Intenseye** | Intenseye AI Copilot | Conversational access to EHS video-analytics findings, risk scoring narratives | Heavy Industry, Construction, Logistics | Cloud / On-prem edge |
| **Epsilla** | AI Agent Platform for Safety & Compliance | LLM analysis over internal/external safety documents; WhatsApp chatbot for instant safety guidance; automated compliance audit | Construction & industrial | Cloud |
| **Procore** | AI Agents (safety/compliance agents) | Tracks safety documentation and compliance expirations, sends automated alerts | General construction / AEC | Cloud (SaaS) |
| **AgentiveAIQ / generic construction chat platforms** | Various (dual knowledge-base chatbots) | Pulls specs, safety guidelines, compliance docs into conversational format via RAG | General contractors | Cloud (SaaS, no-code) |

### 3.2 What Does Each Solution Actually Do?

#### Provider: viAct (viGent)
- **What it does:** viGent is viAct's agentic AI safety co-pilot, enabling safety teams to query incidents, generate compliance reports, and receive real-time hazard guidance through a natural-language interface. It is trained on industrial safety workflows, hazard scenarios, and industry regulations, unlike a generic AI assistant chatbot.
- **How it works (architecture, inferred):** Sits on top of viAct's own CV detection modules (viHUB); it cross-references every detection against active permits, worker location data, and environmental sensor readings, and recommends OSHA-aligned steps. This confirms two things relevant to us: (1) it consumes structured detections rather than raw video at the chatbot layer, matching our proposed scope split, and (2) OSHA is used as the reference standard even outside the US (GCC deployments), because no equivalently granular unified Gulf/Egyptian construction-safety code exists.
- **Data/model:** Not publicly disclosed in detail (proprietary), but marketing language ("LLM-powered", "300+ AI agents") indicates a general-purpose LLM backend fine-tuned/prompted with domain-specific retrieval, not a model trained from scratch.
- **Additional features:** Includes specialized sub-agents such as an "OSHA Compliance Chatbot" and an "Incident Listening Agent" that alerts supervisors about hazards like unstable scaffolding before workers are exposed, plus a Document Summarizer agent that routes procedure documents (e.g. LOTO) to the relevant worker.

#### Provider: Epsilla
- **What it does:** Uses LLM technology to analyze internal and external safety data for quick, accurate insights from proprietary documents, and delivers instant AI-driven safety guidance via a WhatsApp chatbot and mobile apps. Also cross-checks project workflows against regulations and automates audit reporting, reducing approval time from months to minutes.
- **Relevance:** Confirms WhatsApp/mobile chat is a common, low-friction delivery channel in this space (useful for MVP UX decisions) and that "regulation cross-checking" (i.e., our safety-Q&A / RAG component) is treated as a distinct, valuable module on its own.

#### Provider: Procore
- **What it does:** Agents track safety documentation, lien waivers, and insurance renewals, sending alerts or pausing tasks when something is about to expire or fall out of compliance.
- **Relevance:** A more workflow/document-automation-oriented take (less conversational, more agentic-task-execution) — useful contrast showing the broader "agentic AI in construction" space beyond pure chat.

### 3.3 Architecture (ours, inferred / recommended)

```
[ Structured Event / Alert (from CV or sensor layer) ]
        + [ User free-text query ] + [ Historical incident DB ]
                          ↓
              [ Query Router / Classifier ]
     (routes: alert-explain | safety-Q&A | report-draft | recommend-action)
                          ↓
     ┌────────────────────┴─────────────────────┐
     │                                            │
[ RAG Retriever ]                        [ Structured-Data-to-Text ]
 (vector DB: OSHA/SOP corpus)             (event/incident → summary,
  + reranker                               templated or LLM-generated)
     │                                            │
     └────────────────────┬─────────────────────┘
                          ↓
              [ LLM Generation + Citation Binding ]
                          ↓
              [ Hallucination / Grounding Check ]
              (verify claims against retrieved chunks)
                          ↓
       [ Response: Chat reply / Report file / Recommendation list ]
                          ↓
        [ Delivery: Chat UI, WhatsApp, Dashboard, PDF export ]
```

This matches the modern "Agentic RAG" pattern rather than naive one-pass RAG: the model decomposes a complex query into sub-queries, decides which retrieval tools to call, runs them, evaluates what came back, and iterates until it has enough context. It is worth adopting the agentic loop specifically because this is a **high-stakes domain**: agentic RAG earns its added latency and token cost in high-stakes domains where correctness matters, such as legal, medical, or financial ones — construction safety belongs squarely in that category, since an incorrect answer about e.g. trench shoring requirements is not a mere inconvenience.

### 3.4 Architecture Components

| Component | Technology | Publicly Confirmed (for competitors)? | What We'd Use |
| :--- | :--- | :--- | :--- |
| **LLM backend** | GPT-4o / Claude / other frontier model via API | Reasonable inference (industry standard) | Claude or GPT-4o-class model via API (Round 2 default) |
| **Orchestration** | Proprietary agent framework | Not disclosed | LangGraph (production-grade, durable execution, checkpointing) |
| **Retrieval-first layer** | Not disclosed | Not disclosed | LlamaIndex (strong at document ingestion) or LangChain retriever |
| **Vector DB** | Not disclosed | Not disclosed | pgvector (Postgres) for our scale (<5–10M vectors), or Qdrant/Weaviate if we outgrow it |
| **Reranker** | Not disclosed | Inferred (standard in 2026 RAG stacks) | Cohere Rerank / cross-encoder (open-source) |
| **Structured-data-to-text** | Not disclosed | Inferred | Prompted LLM with templated/structured input (no training needed) |
| **Delivery channel** | WhatsApp, mobile app, dashboard | Confirmed (Epsilla, viAct) | WhatsApp Business API / web chat UI |
| **Evaluation/observability** | Not disclosed | Inferred | Ragas + Langfuse/Phoenix (2026 standard combo) |

### 3.5 Model architecture note
None of the competitor products appear to train a foundation model from scratch — this is universal across the industry in 2026. The pattern is uniformly: **pretrained frontier LLM (decoder-only transformer) + retrieval augmentation + light domain prompting/fine-tuning**, not training-from-scratch. This is a major feasibility positive versus the CV/detection problem, which at minimum requires fine-tuning a detector.

### 3.6 Data gathering
- **RAG corpus (safety Q&A / recommendations):** Public, ready-to-use regulatory text. 29 CFR Part 1926 — the OSHA Safety and Health Regulations for Construction — is published in full and is available for inspection at OSHA regional offices, the OSHA Docket Office, and the National Archives, and is also mirrored as clean structured HTML directly on osha.gov (laws-regs/regulations/standardnumber/1926) and via the eCFR API — no scraping workarounds or paywalls needed for the base regulatory text.
- **Structured event data:** Would come from our own CV pipeline's event schema (Round 2's other doc) or can be simulated/synthesized for prototyping — this is not an external-data problem, it's an internal-schema-design problem.
- **Historical incident data for report style/format:** OSHA maintains a public, structured database of enforcement/inspection/citation records that could inform report templates and edge-case examples, though this is a "nice to have" for Round 2, not a blocker.
- **No training data is required** for the LLM itself (pretrained), which significantly de-risks the "do we have enough data" question compared to typical ML feasibility studies.

### 3.7 Processing power needed
This is the single biggest feasibility differentiator versus the CV problem: **no GPU training run is required at all** for the MVP. The workload is:
- Embedding the OSHA corpus (one-time, low cost — a few hundred pages of regulatory text, low-cost embedding API call or a single CPU/small-GPU pass with an open embedding model)
- Vector search (CPU-feasible at our corpus scale via pgvector)
- LLM inference via **API calls** to a hosted frontier model (no local GPU needed at all)
- Optional: a self-hosted open-weight model (e.g. Llama/Qwen-class) if we want to avoid per-token API costs at scale — this would need a single mid-tier GPU (e.g. RTX 3090/4090-class) for inference, not training

This is dramatically lower compute than the CV problem, which needed model fine-tuning and edge deployment hardware.

---

## 4. Limitations and Weaknesses of Existing Solutions

- **Proprietary black boxes:** None of the surveyed vendors publish their exact model, fine-tuning data, or retrieval architecture — we cannot benchmark against them directly, only infer from marketing copy.
- **Regulatory coverage gaps outside the US:** Even GCC-focused vendors like viAct lean on OSHA as the reference standard because no equally granular unified Gulf or Egyptian construction-safety code exists digitally — a limitation we would inherit too, and the reason we deferred the Arabic/local-regulation question to Round 3.
- **Hallucination risk in high-stakes domain:** Generic RAG pipelines still hallucinate at meaningful rates without additional grounding/verification steps; a June 2026 Carnegie Mellon preprint reported hallucinations falling from 14.1% to 4.9% on a 9,000-question financial-compliance dataset when moving from naive to agentic RAG, at the cost of about 220ms extra latency — i.e., even the "solved" version of this problem still has a non-trivial residual error rate that matters a lot when the answer is "is this scaffold safe."
- **Latency/cost tradeoff:** agentic RAG costs 3-10x more tokens and 2-5x more latency than naive RAG — a real constraint for a system meant to give supervisors fast answers in the field.
- **Integration dependency:** These co-pilots are only as good as the upstream event stream (CV/sensor system) and document corpus quality/freshness feeding them — a chatbot answering from an outdated SOP PDF is a liability, not an asset.

---

## 5. Edge Cases and Bottlenecks

| Edge Case / Bottleneck | Description | Typical Handling |
| :--- | :--- | :--- |
| **Ambiguous/multi-hop queries** | "Is what I'm seeing right now against code?" requires combining a live event + a regulation + site-specific context | Agentic RAG loop (multi-step retrieval + reasoning) rather than one-shot RAG |
| **Regulation conflicts** | Company SOP may be stricter than OSHA baseline, or local law may not map cleanly onto OSHA numbering | Requires explicit source-priority rules in the retrieval/prompt layer (e.g. "prefer company SOP over OSHA baseline") |
| **Hallucinated citations** | LLM cites a plausible-sounding but wrong OSHA section number | Requires grounding/verification step (check that cited section actually exists and supports the claim) — a known, actively-researched problem, not fully solved |
| **Stale/out-of-date corpus** | Regulations get amended; report references old rule text | Requires a re-embedding/refresh pipeline, not a one-time ingestion |
| **Non-English queries** | Egyptian/Gulf workforce often more comfortable in Arabic | Deferred to Round 3, but is a real bottleneck for actual field adoption |
| **Low-connectivity sites** | Remote/rural sites may lack reliable internet for API-based LLM calls | Would push toward self-hosted lightweight model for edge deployment, adding compute cost |
| **Report format compliance** | Auto-drafted reports must match specific auditor/regulator formats | Solvable with structured output templates + LLM fill-in, well-trodden pattern |

**How competitors handle this:** Not publicly detailed, but the presence of features like "cross-referenced against active permits" (viGent) and "automated audit reporting reducing approval time from months to minutes" (Epsilla) suggests mature players invest heavily in structured-data grounding and verification layers rather than relying on the LLM alone — validating that our proposed grounding/verification step is necessary, not optional.

---

## 6. Adopters of This Service

### Confirmed adopters
- **viAct (viGent):** Serves over 200 contractors globally, headquartered in Hong Kong, founded 2016. Operational throughout the GCC with multiple active deployments in the UAE, Saudi Arabia, Qatar, Oman, Bahrain, and Kuwait. Also present across Asia-Pacific, expanding into Europe and North America.
- **Epsilla:** Marketed for construction safety/compliance, adoption scale not disclosed.
- **Procore:** Adopted broadly across general contractors in North America/global AEC market (large existing SaaS user base), agentic features are newer additions.

### Middle East / Egypt adoption specifically
- **Middle East (GCC):** Strong and growing — viAct raised $7.3M in Series A funding specifically to accelerate MENA expansion, particularly targeting Saudi Arabia's booming construction and energy sectors. Middle East safety methods have historically relied on manual oversight and periodic audits, which is precisely the gap these AI co-pilot products target amid the region's mega-infrastructure boom (e.g., Saudi Vision 2030).
- **Egypt specifically:** **No direct evidence found** of any of the surveyed vendors (viAct, Intenseye, Epsilla, Procore) having active Egyptian deployments. This is a genuine market gap, not a technical limitation — it suggests Egypt is a plausible underserved market for exactly this kind of product, but also means we have **zero local case studies or Arabic-language prior art** to validate against, reinforcing why the Arabic/local-regulation grounding question is correctly deferred to Round 3 rather than assumed solved.

---

## 7. What Data Do We Need? Are Suitable Datasets Available?

Splitting by sub-capability (as discussed):

| Capability | Needs Training Data? | Needs RAG Corpus? | Data Availability |
| :--- | :--- | :--- | :--- |
| Alert interpretation | No (prompted, few-shot) | Optional (rule lookup) | N/A — uses structured event schema we control |
| Safety Q&A | No | **Yes — core requirement** | **High** — OSHA 1926 fully public, structured, on osha.gov/eCFR |
| Report drafting | No (prompted/templated) | Light (style/format references) | N/A — mostly a structured-data-to-text task |
| Corrective action recommendation | No | Yes (regulation + best-practice grounding) | High for US/OSHA baseline; low for Egypt-specific (Round 3 question) |

**Conclusion:** unlike the CV detection problem, this layer needs essentially **zero labeled training data** and **zero model training compute** for an MVP — the "dataset" question here is really a **document corpus curation** question, and the corpus we need (OSHA 1926) is free, public, and already well-structured. This is a meaningfully *easier* data story than the CV problem it complements.

---

## 8. Do We Need to Train Anything From Scratch?

**No.** Every viable path — ours and the competitors' (as inferred) — uses a pretrained frontier or open-weight LLM (decoder-only transformer) as the reasoning/generation engine, augmented via retrieval rather than fine-tuned from scratch. At most, light instruction-tuning or few-shot prompting on domain examples might improve tone/format consistency, but this is optional polish, not a blocker.

---

## 9. What Compute Is Required? Can Our Hardware Handle It?

- **MVP path (API-based):** No local GPU required at all. Embedding generation for the OSHA corpus is a one-time low-cost job (CPU or a small embedding-API call). Vector search runs comfortably on CPU/pgvector at this corpus scale. LLM generation happens via hosted API (Claude/GPT-class). **Our available hardware (any standard dev machine) is more than sufficient.**
- **Self-hosted alternative (for cost control / low-connectivity sites):** A single mid-tier GPU (RTX 3090/4090-class, same tier already budgeted for the CV project) is sufficient to run inference on an open-weight 7B–13B model at usable latency — no multi-GPU cluster needed.
- **This is the most compute-light problem in our candidate set** — a strong positive relative to CV-heavy proposals.

---

## 10. What Are the Major Edge Cases? What Causes False Positives/Negatives?

"False positive/negative" in this context reframes to: **incorrect or unverifiable claims.**
- **False positive equivalent:** LLM confidently answers a safety question with an incorrect or fabricated regulation citation (hallucination) — the most serious failure mode in this domain, addressed via the grounding/verification step described in Section 5.
- **False negative equivalent:** System fails to retrieve the relevant regulation and gives an overly generic or "I don't know" answer when a specific rule does apply — a retrieval-quality problem, addressed with reranking and query rewriting (standard agentic-RAG techniques).
- **How detection becomes a "safety event" here:** This layer does not generate safety events itself — it consumes safety events from the CV layer and can *escalate* them (e.g., flag to a human that a generated report/answer needs review) if the grounding-verification step fails to find sufficient supporting evidence, functioning as a "low-confidence → human-in-the-loop" trigger rather than an autonomous action.

---

## 11. How Would the System Be Deployed?

- **Cloud-hosted chat service** (web dashboard + WhatsApp/mobile front-end), matching the dominant industry pattern (Epsilla, viAct both use WhatsApp as a delivery channel).
- **Integration point:** subscribes to the same event bus/alert stream the CV pipeline already publishes to (per our standalone-scope decision), plus a document store for the RAG corpus.
- **No edge deployment required** for MVP (unlike the CV layer), since sub-100ms latency is not a requirement here — simplifies deployment considerably.

---

## 12. Can We Reproduce the Core Functionality? What Would Our MVP Architecture Look Like?

**Yes — this is a well-trodden, heavily-templated engineering pattern in 2026** (RAG chatbot templates are abundant open-source, e.g. LangChain-based chatbots, Verba, and various company-specific RAG chatbot repos), with the only "custom" work being domain-specific prompt design, the OSHA corpus ingestion, and the structured-event-to-text component.

**MVP architecture:**
1. Ingest & chunk OSHA 1926 (+ any company SOPs) into a vector store (pgvector)
2. Simple query router (rule-based or lightweight LLM classifier): alert-explain / Q&A / report / recommend
3. RAG retrieval + rerank for Q&A and recommendations
4. Prompted LLM generation with citation binding for all four capabilities
5. Basic grounding check (does the citation actually exist / match retrieved text)
6. Chat UI (web) + optional WhatsApp Business API integration
7. Structured event ingestion adapter (so it can plug into the CV project's output schema later)

**Estimated development difficulty:** 🟢 **Low–Medium** — noticeably easier than the CV proposal; a 2-person team could have a working prototype (Q&A + alert-explain) in 1–2 weeks, with report-drafting and recommendation modules following in another 1–2 weeks.

---

## 13. What Could We Realistically Add (beyond MVP)?

1. **Grounding/verification layer** — cross-check every generated citation against the actual retrieved chunk before returning it to the user (directly reduces hallucination risk, as shown by the CMU 2026 result cited above).
2. **Adaptive routing** — classify query difficulty first (simple lookup vs. multi-hop reasoning) and skip the expensive agentic loop for simple queries, cutting average cost by an estimated 30–50% based on published patterns for similar chatbots.
3. **Voice interface** — speech-to-text front-end for hands-busy field workers (natural extension given WhatsApp voice-note use is already common in this space).
4. **Arabic-language support** — Round 3 topic; would require sourcing/translating an Egyptian or Gulf OSH document corpus.
5. **Feedback loop** — let safety managers flag wrong/unhelpful answers, feeding a lightweight fine-tuning or few-shot-example refinement cycle over time.

---

## 14. Required Tech Stack (proposed)

- **LLM:** Claude or GPT-4o class model via API (MVP); optionally a self-hosted 7B–13B open model later
- **Orchestration:** LangGraph (durable execution, checkpointing, human-in-the-loop support)
- **Retrieval:** LlamaIndex or LangChain retriever + Cohere Rerank (or open cross-encoder)
- **Vector store:** pgvector (Postgres) — sufficient at our corpus scale
- **Backend:** Python, FastAPI
- **Evaluation/observability:** Ragas (faithfulness/answer-relevancy scoring), Langfuse or Phoenix for tracing
- **Delivery:** Web chat UI + WhatsApp Business API
- **Storage:** Postgres for event/incident logs, S3-equivalent for report exports (PDF/DOCX)

---

## 15. Estimated Cost & Complexity

| Category | Estimate | Description |
| :--- | :--- | :--- |
| **Dataset/corpus acquisition** | **Very Low** | OSHA 1926 fully public and pre-structured; no scraping/licensing cost |
| **Annotation** | **None required** | No training data needed |
| **Training** | **None** | Pretrained LLM used as-is |
| **GPU Compute** | **Very Low / None** | API-based inference for MVP; optional single mid-tier GPU if self-hosting |
| **API costs (ongoing)** | **Low–Medium** | Token costs scale with usage; agentic RAG runs 3–10× the tokens of naive RAG, so worth budgeting for adaptive routing early |
| **Backend architecture** | **Low–Medium** | Standard FastAPI + vector DB + orchestration stack; industry build-cost benchmarks for comparable production RAG systems run roughly $8K–$50K over 3–16 weeks at an agency, well above what a 2-person academic team would spend, but that reflects productionized commercial scope, not MVP scope |
| **Deployment** | **Low** | Cloud-hosted chat service; no edge hardware required |
| **Maintenance** | **Low–Medium** | Requires periodic corpus refresh (regulation updates) and evaluation monitoring |

### Overall Complexity
🟢 **Low–Medium** — meaningfully lower than the CV/detection problem across almost every axis except "hallucination risk management," which is a genuine, non-trivial engineering challenge in a safety-critical domain.

---

## 16. Feasibility Assessment

| Criterion | Weight | Score (1–5) | Weighted Score |
| :--- | :---: | :---: | :---: |
| **Data Availability** | 20% | 5 | 1.00 |
| **Model Availability** | 15% | 5 | 0.75 |
| **Compute Feasibility** | 15% | 5 | 0.75 |
| **Reproducibility** | 15% | 5 | 0.75 |
| **Technical Complexity** | 10% | 4 | 0.40 |
| **Edge-case Manageability** | 10% | 3 | 0.30 |
| **Real-time Feasibility** | 5% | 5 | 0.25 |
| **Deployment Feasibility** | 5% | 5 | 0.25 |
| **Industrial Adoption** | 5% | 4 | 0.20 |
| **TOTAL SCORE** | **100%** | | **4.65 / 5.0 (93%)** |

*(Edge-case manageability scored lower than the raw numbers might suggest deserve extra scrutiny — hallucination/grounding is a real, actively-researched problem, not a solved one, even though it's manageable.)*

---

## 17. Final Round-2 Verdict

### What We Now Understand
- **Existing solutions:** Commercially mature and validated (viAct/viGent, Intenseye, Epsilla, Procore), all built on pretrained LLMs + retrieval, none training models from scratch.
- **Required architecture:** Structured event/query input → router → RAG retrieval + rerank → agentic LLM generation with citation binding → grounding check → chat/report/recommendation output.
- **Required data:** Openly available (OSHA 1926 via osha.gov/eCFR) for the US/English baseline; Egypt/Arabic-specific corpus is a real gap, correctly deferred to Round 3.
- **Required compute:** Minimal — API-based inference for MVP, no training, optional single consumer GPU if self-hosting.
- **Main bottlenecks:** Hallucination/citation accuracy in a safety-critical domain, and the total absence of Egyptian market/data precedent (opportunity as much as a gap).

### Verdict Questions
- **Can We Reproduce It?** 🟢 **Yes** — this is one of the most reproducible problems in our candidate set; the RAG-chatbot pattern is fully commoditized.
- **Can We Build an MVP?** 🟢 **Yes** — realistically within 1–2 weeks for a 2-person team for the Q&A + alert-interpretation core, per the architecture above.

### Core Metrics Summary
- **What Could We Add:** Grounding/verification layer, adaptive query routing, voice interface, Arabic-language support (Round 3).
- **Estimated Difficulty:** 🟢 Low–Medium.
- **Estimated Cost:** Very Low for MVP (mostly API token costs; no training/hardware spend).
- **Feasibility Score:** **93 / 100**

### Final Decision
🟢 **KEEP — strong candidate for Round 3 deep-dive**, and arguably an *easier* build than the CV proposal, making it a good complementary or even higher-priority pick if resourcing forces a choice between the two.

---

## 18. Open Questions for Round 3
1. Which regulatory grounding source(s) should the production RAG corpus use — OSHA only, Egyptian/local OSH law, or both compared side by side?
2. Should the LLM backend be a paid API (Claude/GPT-4o) or a self-hosted open-weight model, and at what usage volume does the cost crossover happen?
3. What does "success" look like quantitatively for grounding accuracy (e.g. target faithfulness/citation-accuracy score) before this is trusted in a live safety workflow?
4. How does this layer integrate concretely with the structured event schema the CV pipeline (other Round 2 doc) will produce?

---

## 19. References

### Commercial Sources
- viAct / viGent: `https://www.viact.ai/`
- viAct AI Safety Co-Pilot overview: `https://www.viact.ai/generative-ai-solutions`
- viAct Construction Week ME coverage: `https://www.viact.ai/news/viact-ai-chatbots-empower-safety-managers-with-real-time-insights`
- viAct AI Modules: `https://www.viact.ai/aimodules`
- viAct Construction page (viGent detail): `https://www.viact.ai/construction`
- viAct MENA expansion / funding: `https://www.wamda.com/2025/05/viact-raises-7-3-million-accelerate-mena-expansion`
- viAct GCC deployment coverage: `https://www.utilities-me.com/opinion/ai-transforms-ehs-safety`
- Epsilla Construction Vertical: `https://www.epsilla.com/verticals/construction`
- Procore AI Agents: `https://www.procore.com/library/ai-agents-construction`
- viAct AI Agents overview: `https://www.viact.net/post/ai-agents-in-safety-the-compliance-co-pilots-for-2025`

### Regulatory / Data Sources
- OSHA 29 CFR Part 1926 (Construction): `https://www.osha.gov/laws-regs/regulations/standardnumber/1926`
- eCFR — 29 CFR Part 1926: `https://www.ecfr.gov/current/title-29/subtitle-B/chapter-XVII/part-1926`

### Technical / Architecture References
- "Building Agentic RAG Systems with LangGraph: The 2026 Guide": `https://rahulkolekar.com/building-agentic-rag-systems-with-langgraph/`
- "Agentic RAG: The 2026 Production Guide" (MarsDevs): `https://www.marsdevs.com/guides/agentic-rag-2026-guide`
- "How to Build RAG Systems in 2026: 8 Architecture Patterns": `https://aithinkerlab.com/build-rag-systems-2026-architecture-patterns/`
- "LangGraph Agents in Production: Architecture, Costs & Real-World Outcomes": `https://www.alphabold.com/langgraph-agents-in-production/`
- "LangChain in 2026: Building Reliable Agents and RAG Pipelines": `https://www.blockchain-council.org/ai/langchain/`

### Open-Source RAG Chatbot Prior Art (reproducibility evidence)
- LangChain RAG chatbot template: `https://github.com/Dphenomenal101/rag-chatbot`
- Verba (Weaviate RAG chatbot, archived but instructive): `https://github.com/weaviate/Verba`
- RAG chatbot with LangChain (multi-provider): `https://github.com/AlaGrine/RAG_chatabot_with_Langchain`