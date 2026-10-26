# 3. Analysis

## 3.1 Stakeholder Analysis

| Stakeholder | Interest | Influence | Strategy |
|-------------|----------|-----------|----------|
| {{Plant manager}} | High | High | {{manage closely — primary user}} |
| {{HSE / safety officer}} | High | Medium | {{keep satisfied — daily operator}} |
| {{Workers being monitored}} | Low/Medium | Medium | {{privacy concerns — address policy}} |
| {{Vendors / suppliers}} | Medium | Low | {{monitor}} |
| {{Regulator (e.g., labor inspectorate)}} | Medium | High | {{keep satisfied — audit reports}} |

## 3.2 As-Is Flow (current process)

```mermaid
flowchart TD
    A[Operator watches N CCTV feeds manually] --> B{Notices violation?}
    B -- "often no — fatigue, 24 feeds" --> C[Incident discovered after the fact]
    B -- yes, rarely --> D[Radio / phone the floor]
    D --> E[Intervention]
    C --> F[Investigation, no evidence trail]
```

<!-- Replace with the real current-state flow. Emphasize where time/events are lost. -->

## 3.3 To-Be Flow (with our system)

```mermaid
flowchart TD
    A[Existing CCTV stream] --> B[AI inference service detects event]
    B --> C[Event queued with video clip as evidence]
    C --> D{Supervisor reviews in dashboard}
    D -- confirms --a> E[Alert dispatched / workflow triggered]
    D -- false positive --a> F[Marked, feeds back into model improvement]
    E --> G[Logged in audit report]
```

<!-- As-is vs to-be must visibly contrast: the pain in as-is is what to-be fixes. Side-by-side paragraphs help. -->

## 3.4 Use Cases

| ID | Use case | Actor | Trigger | Main flow (3–6 steps) | Output |
|----|----------|-------|---------|------------------------|--------|
| UC-01 | {{e.g., Live violation alert}} | {{Safety manager}} | {{AI flags PPE violation}} | {{...}} | {{dashboard alert + clip}} |
| UC-02 | {{e.g., Approve vendor order}} | {{Manager}} | {{low-stock suggestion}} | {{...}} | {{approved/rejected order}} |
| UC-03 | {{e.g., Monthly safety audit report}} | {{HSE officer}} | {{scheduled / on demand}} | {{...}} | {{PDF report}} |

<!-- Use these as the canonical list; the BRD use cases should match 1:1. -->

## 3.5 Feasibility Analysis

| Dimension | Assessment | Key risk | Verdict (Green/Yellow/Red) |
|-----------|------------|----------|-----------------------------|
| Technical | {{team stack covers it: ASP.NET Core + FastAPI + CV models}} | {{e.g., work-at-height detection accuracy}} | {{e.g., Yellow}} |
| Data | {{availability of labeled industrial-safety video; public datasets as fallback}} | {{dataset scarcity for {{hardest class}}}} | {{...}} |
| Time | {{milestone + demo deadline vs model training time}} | {{scope creep}} | {{...}} |
| Cost | {{GPU/compute, storage of clips, labeling effort}} | {{...}} | {{...}} |

<!-- Rule: name the HARDEST feature explicitly and give a fallback for it (e.g., start with PPE detection; defer work-at-height if accuracy < X). -->

## 3.6 System Architecture

```mermaid
flowchart LR
    subgraph Edge
        CAM[CCTV feeds] --> ING[Ingest / RTSP service]
    end
    subgraph ML [FastAPI]
        ING --> INF[Inference service: detection models]
        INF --> EV[Event service]
    end
    subgraph Biz [ASP.NET Core]
        EV --> API[Business logic API]
        API --> DB[(PostgreSQL)]
        API --> DASH[Dashboard / Next.js]
        API --> ORD[Vendor order approval]
    end
    EV --> NOTIF[Notification service]
```

<!-- One diagram, keep it at service level. Mention sync vs async boundaries in one sentence below the diagram. -->

## 3.7 Assumptions

| # | Assumption | If false, impact |
|---|------------|------------------|
| A1 | {{factories already have IP cameras with network access}} | {{major: adds hardware to scope}} |
| A2 | {{camera footage quality sufficient for detection}} | {{...}} |
| A3 | {{team can access labeled or labelable dataset}} | {{model work slips}} |
| A4 | {{supervisors available to act on alerts}} | {{value drops}} |
| A5 | {{client/team has GPU or cloud budget for training}} | {{use smaller models / public datasets}} |

<!-- Minimum 5 assumptions. Each must state what happens if it fails — an assumption without impact is decoration. -->

## 3.8 Constraints

| # | Constraint | Type |
|---|------------|------|
| C1 | {{e.g., fixed graduation timeline}} | schedule |
| C2 | {{e.g., zero/minimal budget}} | cost |
| C3 | {{e.g., on-prem deployment required — footage cannot leave site}} | legal/policy |
| C4 | {{team size 6, part-time (students)}} | resource |

## 3.9 Dependencies

| # | Dependency | Owner | Needed by |
|----|------------|-------|-----------|
| D1 | {{camera access in demo/factory environment}} | {{client}} | {{date}} |
| D2 | {{dataset or annotation tooling}} | {{team}} | {{date}} |

## 3.10 Risks

| # | Risk | Likelihood (H/M/L) | Impact (H/M/L) | Mitigation |
|---|------|--------------------|-----------------|------------|
| R1 | {{e.g., model accuracy below acceptable}} | {{M}} | {{H}} | {{fallback to simple detectors; human review step}} |
| R2 | {{...}} | {{...}} | {{...}} | {{...}} |
| R3 | {{...}} | {{...}} | {{...}} | {{...}} |

<!-- Every risk MUST have likelihood + impact. A risk table with only mitigations is not an analysis. -->

---

### Section checklist (verify before submission)

- [ ] Contains: stakeholders, as-is flow, to-be flow, use cases, feasibility, architecture, assumptions (≥5), constraints, dependencies, risks (with L×I)
- [ ] All diagrams render (Mermaid syntax checked) and are labeled Figure 1/2/3
- [ ] As-is pain points map to to-be fixes 1:1
- [ ] One diagram matches the BRD's use cases — no contradictions in names or actors
- [ ] Feasibility names the hardest feature and its fallback
- [ ] Total length: 3–4 pages
