# AI-Powered Industrial Safety & Surveillance System

> **Zero new hardware — a config-driven AI safety layer that turns existing factory CCTV/IP cameras into real-time structured safety alerts and a facility risk dashboard.**

Graduation Project (`CSE493/AIE493`) · [AIU-SoftWave](https://github.com/AIU-SoftWave) · Team: **6 Engineers (3 AI + 3 SWE)** · [Contributing Guide](./CONTRIBUTING.md)

---

## Semester Scope

**GP1 (first semester):** one local device, one authorized recorded RGB `.mp4` feed read directly by the detection service, Fire-only detection, configurable ROI/rules, 7-field safety events, one JPEG per alert, a view-only alert UI, and zone-only risk summary. The T4 design uses four Docker Compose containers on one device; shift and crew risk are GP2. This is a demonstrator, not a validated fire alarm or a live camera deployment.

**GP2 (second semester):** extend to live RTSP/MediaMTX, multi-camera operation within one site, access control, housekeeping, risk views, and shift/crew configuration, subject to validation and approved ADRs. See the [semester scope in the requirements](./docs/01-requirements/requirements.md#11-semester-delivery-scope).

## Architecture at a Glance (Full MVP)

```text
Existing RTSP Cameras → Shared YOLO + ByteTrack Pipeline → Config-Driven Rules Engine
  → Debounce & Cooldown → Structured Safety Event + 1 JPEG Snapshot
  → Event API (IStandardEvent) → View-Only Alert Stream + Risk Quantification Dashboard
```

## MVP Services (One Shared Platform; GP2 Completes Scope)

| Service | Scope | Priority / Gate |
|---|---|---|
| **Fire Detection (`FR-25`)** | Visual RGB fire detection with multi-frame debounce & immediate alert | **Validate FIRST** (`MVP-C09`) |
| **Access Control (`FR-04`)** | Non-biometric unauthorized presence in restricted polygon zones + dwell/schedule | Core MVP |
| **Housekeeping (`FR-26`)** | Blocked walkways/egress routes, spills, and clutter with persistence filter | Core MVP |
| **Risk Dashboard (`FR-12`, `FR-14`)** | Aggregated risk views & trends by **zone**, **shift**, and **crew** | Integration backbone |

**Hard MVP Guardrails:** Existing cameras only (no thermal, RFID/UWB/BLE/GPS, or face recognition) · strictly 1 JPEG snapshot per alert (no live/replay video) · view-only alerts with zero autonomous hardware actuation · no RBAC (LAN/control-room config access). See [`docs/01-requirements/requirements.md`](./docs/01-requirements/requirements.md).

---

## Documentation Map (`docs/`)

Only living engineering artifacts live in Git. Start at [`docs/README.md`](./docs/README.md):

| # | Path | Contents |
|---|---|---|
| **01** | [`docs/01-requirements/`](./docs/01-requirements/README.md) | Living MVP specification (`requirements.md`), [ethics & licensing analysis](./docs/01-requirements/ethics-and-licensing-analysis.md) & [`factory-tour-checklist.md`](./docs/01-requirements/factory-tour-checklist.md) |
| **02** | [`docs/02-architecture/`](./docs/02-architecture/README.md) | UML 2.x diagrams (`01-use-case` → `06-deployment`) & canonical [`interfaces.md`](./docs/02-architecture/interfaces.md) |
| **03** | [`docs/03-decisions/`](./docs/03-decisions/README.md) | Architecture & Scope Decision Records (`ADR-001`–`ADR-006`) |
| **04** | [`docs/04-research/`](./docs/04-research/README.md) | Technical R&D spikes (Fire, Access, Housekeeping, Stack/Edge, Datasets) |
| **05** | [`docs/05-team-and-workflow/`](./docs/05-team-and-workflow/README.md) | 2-team playbook (`3 AI + 3 Software`, flexible), lightweight hats, and team roster |
| **06** | [`docs/06-runbooks/`](./docs/06-runbooks/README.md) | Local development, deployment, and validation runbooks |
| **07** | `docs/07-deliverables/` (planned) | GP1 report and defense-slide Markdown drafts; final PDFs/slides remain on Drive |

> **Off-Repo Storage (Google Drive):** Factory video clips, labeled datasets, model weights (`.pt`/`.onnx`), market/business research, and academic slide decks live in the team's shared Google Drive — never commit them to Git. Pre-reset GP1 history is tagged at `archive/gp1-pre-clean`.

---

## Delivery Milestones (Full MVP Roadmap)

GP1 delivery follows the active sprint issues on [Project #14](https://github.com/orgs/AIU-SoftWave/projects/14); the broader milestones below describe the full MVP roadmap, not promises that GP1 delivers all four services.

| Milestone | Goal | Status |
|---|---|---|
| **M1: Factory Validation & ADRs** | Factory tour sign-off, lock `ADR-001`–`ADR-006`, Fire-first baseline, lock `interfaces.md` | Active |
| **M2: Core Platform & Fire MVP** | Scaffold services, RTSP ingest, event API, snapshot store, view-only alert UI, Fire pipeline | Next |
| **M3: Full MVP Services & Dashboard** | Access control, Housekeeping, Risk Quantification Dashboard, IT Config UI | Planned |
| **M4: Site Validation & Defense** | End-to-end latency (`p95 ≤ 5 s`), accuracy/FP benchmarks, final defense | Planned |
