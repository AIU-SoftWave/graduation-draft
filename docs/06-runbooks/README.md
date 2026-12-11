# 06 — Operational Runbooks

Step-by-step commands to run, deploy, and validate the system. Populated via Sprint 1 PRs once [`ADR-001`](../03-decisions/adr-001-deployment-topology.md) (deployment topology) and [`ADR-006`](../03-decisions/adr-006-tech-stack-and-latency.md) (tech stack & repo layout) are approved.

## Planned Runbooks

| Runbook | Owner | Added When |
|---|---|---|
| `local-dev.md` — Booting the full stack locally with Docker Compose & mock RTSP | Squad B + Squad C | Sprint 1 scaffold |
| `deployment.md` — On-premise / Edge-Cloud pilot installation & camera onboarding | Squad B | Sprint 2 integration |
| `validation-testing.md` — Running accuracy, false-alert, and `p95 ≤ 5 s` latency benchmarks | Squad A + Squad C | Fire-first validation |
