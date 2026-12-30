# Local Development Runbook (GP1 Single-Device Stack)

[← Runbooks Hub](./README.md) | [Architecture Hub](../02-architecture/README.md) | [`ADR-006`](../03-decisions/adr-006-tech-stack-and-latency.md)

Boot the complete 4-container GP1 stack (`web`, `backend`, `ai-detector`, `postgres`) on one Linux or Windows WSL2 workstation with zero cloud dependencies.

---

## 1. Prerequisites
- **Docker Engine + Docker Compose v2** (`docker compose version`)
- *(Optional NVIDIA GPU)* **NVIDIA Container Toolkit** on Linux/WSL2
- **Local runtime folders (gitignored):**
  ```bash
  mkdir -p data/videos data/weights
  ```
  Place authorized sample `.mp4` clips in `data/videos/` and ONNX weights in `data/weights/` (from Team Drive — never commit media or weights to Git).

---

## 2. Boot the Stack

1. Copy the environment template (never commit `.env`):
   ```bash
   cp .env.example .env
   ```
2. **CPU baseline (default — works on any laptop):**
   ```bash
   docker compose up --build -d --wait
   ```
3. **NVIDIA GPU override (Linux / WSL2):**
   ```bash
   docker compose -f compose.yaml -f infra/docker-compose.gpu.yml up --build -d --wait
   ```

---

## 3. Verify All 4 Containers Are Healthy

```bash
docker compose ps
curl -fsS http://localhost:8080/health
```

- Web UI shell: `http://localhost:8080/`
- Nginx `/api/*` reverse proxy forwards to `backend:8080` with `proxy_buffering off;` for live SSE (`GET /api/events/stream`, planned in Sprint 2 `#128`).

---

## 4. Clean Shutdown & Reset

- Stop containers (keeps `pgdata`, `snapshots`, `reference-frames`, and `ai-buffer` volumes):
  ```bash
  docker compose down
  ```
- Wipe local volumes for a clean slate *(warning: deletes local DB, snapshots, and buffered AI events)*:
  ```bash
  docker compose down -v
  ```

---

## 5. Local Hygiene Checks Before Opening a PR

```bash
docker compose --env-file .env.example -f compose.yaml config --quiet
docker compose --env-file .env.example -f compose.yaml -f infra/docker-compose.gpu.yml config --quiet
hadolint src/ai-detector/Dockerfile src/backend/Dockerfile src/web/Dockerfile
ruff check . && ruff format --check .
python3 .github/scripts/check-docs.py
gitleaks detect --source . --no-git --verbose --redact
```
