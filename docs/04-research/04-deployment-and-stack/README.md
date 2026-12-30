[← Research Hub](../README.md) | [ADR-001](../../03-decisions/adr-001-deployment-topology.md) · [ADR-006](../../03-decisions/adr-006-tech-stack-and-latency.md)

# 04 — Deployment, Tech Stack & Latency (`Open #2`, `#8`, `#9`)

**Scope:** Lock the concrete runtime stack, deployment sizing, and end-to-end latency budget so Backend, Edge, and Frontend tracks can start Implementation Round 1 in parallel.

## Key Questions to Answer
1. **Deployment Topology (`Open #8` → `adr-001`):** Benchmark available pilot/lab hardware (commodity PC/GPU) for Edge–Cloud split vs. single-box on-premise vs. Fog.
2. **Camera Capacity (`Open #9`):** Measure max concurrent 1080p RTSP streams at target FPS on available hardware.
3. **Tech Stack & Latency (`Open #2` → `adr-006`):** Lock Edge/Backend framework, Events DB, Snapshot Store, Operator Web UI stack, and verify `p95 ≤ 5 s` budget across `08-sequence/critical-path.puml`.
4. **Code Repository Strategy (`adr-006`):** Decide whether Implementation Round 1 code lives in a **monorepo inside `graduation-draft`** or in a **separate `AIU-SoftWave` code repository**.

## Studies in This Folder
- [`tech-stack-spike.md`](./tech-stack-spike.md) — GP1 tech stack, Hybrid Docker Compose packaging, SSE delivery, and `p95 ≤ 5 s` latency budget spike (feeds `ADR-001`, `ADR-002`, `ADR-006`).
- [`single-feed-video-ingestion.md`](./single-feed-video-ingestion.md) — GP1 direct `.mp4` single-feed ingestion abstraction, real-time pacing vs. FIFO buffer latency profile, and GP2 `RtspFrameSource` migration path (`#100`).
