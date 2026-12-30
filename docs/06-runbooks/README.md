# 06 — Operational Runbooks

Step-by-step commands to run, deploy, and validate the system. Populated via Sprint 1 PRs once [`ADR-001`](../03-decisions/adr-001-deployment-topology.md) (deployment topology) and [`ADR-006`](../03-decisions/adr-006-tech-stack-and-latency.md) (tech stack & repo layout) are approved.

## Planned Runbooks

| Runbook | Owner | Added When |
|---|---|---|
| [`local-dev.md`](./local-dev.md) — Booting the 4-container GP1 stack locally with Docker Compose (CPU & NVIDIA GPU) | Software Team | **Live (`#102`)** |
| `deployment.md` — On-premise / Edge-Cloud pilot installation & camera onboarding | Software Team | Sprint 2 integration |
| `validation-testing.md` — Running accuracy, false-alert, and `p95 ≤ 5 s` latency benchmarks | AI Team + Software Team | Fire-first validation |
