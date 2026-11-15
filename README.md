# important link
https://app.notion.com/p/the-Router-meeting-10-4-3ef63e100467800ca5ccd88b1e4652e7?source=copy_link

# AI-Powered Industrial Safety & Surveillance System

Graduation project — an **AI-first, camera-only** automated surveillance & logistics safety system for industrial and factory sites (Egypt/MENA focused). Software + AI architecture modeled on a generic, config-driven platform (Siemens-oriented strategy) rather than a siloed point solution.

```
Team: 1 AI engineer + 5 software engineers
Scope: normal RGB camera feeds only (no thermal, no RFID/UWB/BLE/GPS tags)
```

---

## What This Project Is

An automated system that watches existing CCTV/IP camera feeds and turns what they see into **safety events, alerts, dashboards, and an AI assistant** — with no new cameras or sensors. Compute may be on-premises, in the cloud, or at the edge; the deployment model is TBD.

The system spans a broader service catalog of computer-vision detection services (PPE compliance, restricted-zone enforcement, work-at-height, fire/smoke/proximity, housekeeping, worker location), a **risk-quantification dashboard**, and an **agentic-AI chatbot layer** built on top of the events those services produce. The current BRD scopes the four core violation types and the platform layers; the rest of the detection catalog is roadmap.

Everything is designed to be **pluggable and API-driven**: each service is an independent unit that can be dropped in and integrated via a shared event schema.

## Documentation

- [Business Requirements Document (BRD)](docs/brd/README.md) — business objectives, scope, requirements, risks, and traceability.
- [Market evidence: similar job listings](docs/market/similar-job-listings.md) — qualitative snapshot of 23 comparable computer-vision projects.

---

## Roadmap — 6 GitHub Milestones

```
Research Round 1          Research Round 2          Research Round 3   (CURRENT)
Exploring ideas           Filtering the services   Business & technical overview
(generic regulatory/      to the current set         + factory tour
 surveillance, not        (thermal cam services
 necessarily camera-based) filtered out — RGB only)
        │                        │                         │
        ▼                        ▼                         ▼
Research Round 4          Implementation R1         Implementation R2
Services extensive        Building individual        Integration & testing
technical research        services (pluggable,       (unit tests + real-
(arch/papers/solutions)   API-driven)                world validation)
```

### Milestone 1 — Research Round 1 (Done)
Exploring the idea space: industrial / factory sector surveillance & regulatory detection. Broad landscape scan — not yet camera-based, included generic regulatory & surveillance concepts.

### Milestone 2 — Research Round 2 (Done ✅)
Filtering ideas down to the 11 services we have today. Thermal-camera-based services were explored and **filtered out** — the project scope was locked to **normal RGB camera-based detection only**.

**Output:** the Round 2 service feasibility studies (template: problem scope, provider market survey, architecture, models & data, compute, edge cases, Egypt/MENA context, feasibility verdict). This material informed the current requirements in `docs/`.

### Milestone 3 — Research Round 3 (Current)
**Goal:** grasp the full technical and business shape of the project before implementation.

**Round 3 architecture deliverable:** [`archive/Ideas/Project Master Overview/Round3_Architecture_Research.md`](archive/Ideas/Project%20Master%20Overview/Round3_Architecture_Research.md)

**Technical side:**
1. Available technical / architecture designs for AI-first systems (incl. multimodal AI integration)
2. Our abstraction layers — what each contains internally (services/features), and where **camera feeds** and **AI models** belong
3. Full pipeline overview (cam feed → layer → layer → …)
4. Technical dependencies
5. Architecture diagrams / presentation (`.ppt`, diagrams)
6. How viAct / Voxel / Protex etc. actually operate (Protex as a case study)

**Business side:**
1. Market opportunities / investors / mentors for adoption
2. **Factory tour** — see the real ground operations (planned)
3. Arabian market landscape (Egypt, MENA, Europe) for this type of project

### Milestone 4 — Research Round 4
Extensive per-service technical research: current solutions, architectures, and papers for each service; finalize the technical decisions that feed the implementation milestone.

### Milestone 5 — Implementation Round 1
Build each service as an independent unit, **pluggable via API** (plug-and-play integration). Implementation starts from the research decisions of Milestone 4.

### Milestone 6 — Implementation Round 2
Integrate everything together, add unit tests per service, and validate on **real-world settings**.

---

## Repository Structure

```
graduation-draft/
├── docs/
│   ├── brd/                     ← current Business Requirements Document
│   └── market/                  ← market research and comparable job listings
├── README.md
└── .obsidian/                   ← local notes configuration
```

---

## The 11 Services (catalog)

Current BRD scope: the four core violation types — missing PPE, hazardous-zone intrusion, unprotected work at height, and unsafe machine proximity — plus the dashboard and AI assistant platform. Other detection services in this catalog are roadmap; Vehicle Safety is out of scope.

| Service | Verdict |
|---|---|
| Danger / Restricted Zone Enforcement | 🟢 **92/100** — strongest & cheapest candidate |
| Agentic AI Chatbot Layer | 🟢 **93/100** — no model training needed |
| Risk Quantification Dashboard | 🟢 86/100 — integration backbone |
| PPE Compliance | 🟢 strong data (SH17, Construction-PPE) |
| Fire, Smoke & Proximity | 🟢 feasible on standard RGB |
| Work at Height & Fall Protection | 🟡 77/100 — scope reduction recommended |
| Worker Location & Zones | 🟡 Phase 1 feasible |
| Access Control & Security | 🟡 Option B (count-check) feasible; face-rec blocked by law |
| Housekeeping & Site Conditions | 🟡 less mature, heuristic-first |
| Behavioral Unsafe Act Detection | 🟡 data-scarce, needs review |
| Vehicle Safety | ⚪ out of scope — rule-based stub |

## Shared Architecture (all services)

```
RTSP camera → YOLO (fine-tuned, shared) → ByteTrack → zone/rules engine (Shapely/Supervision PolygonZone)
  → dwell/debounce filter → event schema → alerts (WebSocket/SMS) + dashboard + event API
```

- **Detection layer:** one shared fine-tuned YOLO-family detector (v8/v11), ByteTrack tracking
- **Rules layer:** config-driven zones & rules (Shapely, homography mapping to floor plans)
- **Output layer:** structured events → API → alerts, dashboard, agentic AI
- **Compute:** training on available GPU; inference may run on on-premises servers, in the cloud, or on edge servers; deployment model TBD. No new cameras or sensors, and no mandatory edge hardware.
- **References:** [BRD Appendix A](docs/brd/appendix-a-traceability-matrix.md) and [Appendix B](docs/brd/appendix-b-market-evidence.md)

---

*GitHub organization: [AIU-SoftWave](https://github.com/AIU-SoftWave) — graduation-draft repo.*
