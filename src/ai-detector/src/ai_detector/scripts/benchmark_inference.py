"""Benchmark FireDetector latency (p50/p95 ms, FPS) and peak VRAM/RAM."""

from __future__ import annotations

import argparse
import csv
import platform
import shutil
import subprocess  # noqa: S404
import time
from dataclasses import asdict, dataclass
from pathlib import Path
from typing import Literal

import numpy as np
import psutil

from ai_detector.detector.base import FireDetector
from ai_detector.detector.onnx_detector import OnnxFireDetector
from ai_detector.detector.ultralytics_detector import UltralyticsFireDetector

BackendChoice = Literal["onnx_cuda", "onnx_cpu", "pytorch_fp16", "pytorch_cpu"]

CSV_FIELDNAMES: tuple[str, ...] = (
    "model_name",
    "backend",
    "device_label",
    "input_size",
    "warmup_runs",
    "timed_runs",
    "p50_ms",
    "p95_ms",
    "mean_fps",
    "peak_vram_mb",
    "peak_rss_mb",
)


@dataclass(frozen=True, slots=True)
class BenchmarkRow:
    """Single hardware benchmark measurement row."""

    model_name: str
    backend: str
    device_label: str
    input_size: str
    warmup_runs: int
    timed_runs: int
    p50_ms: float
    p95_ms: float
    mean_fps: float
    peak_vram_mb: float
    peak_rss_mb: float


def detect_gpu_label() -> str:
    """Return GPU model name and compute capability if NVIDIA GPU is present."""
    nvidia_smi = shutil.which("nvidia-smi")
    if nvidia_smi is None:
        return platform.processor() or platform.machine()
    try:
        result = subprocess.run(  # noqa: S603
            [
                nvidia_smi,
                "--query-gpu=name,compute_cap",
                "--format=csv,noheader",
            ],
            capture_output=True,
            text=True,
            check=True,
            timeout=5,
        )
        line = result.stdout.strip().splitlines()[0]
        return line.strip()
    except Exception:
        return platform.processor() or platform.machine()


def _query_nvidia_vram_mb() -> float:
    nvidia_smi = shutil.which("nvidia-smi")
    if nvidia_smi is None:
        return 0.0
    try:
        result = subprocess.run(  # noqa: S603
            [
                nvidia_smi,
                "--query-gpu=memory.used",
                "--format=csv,noheader,nounits",
            ],
            capture_output=True,
            text=True,
            check=True,
            timeout=5,
        )
        return float(result.stdout.strip().splitlines()[0])
    except Exception:
        return 0.0


def _sync_cuda_if_available() -> None:
    try:
        import torch

        if torch.cuda.is_available():
            torch.cuda.synchronize()
    except ImportError:
        pass


def _query_torch_peak_vram_mb() -> float:
    try:
        import torch

        if torch.cuda.is_available():
            return float(torch.cuda.max_memory_allocated()) / (1024.0 * 1024.0)
    except ImportError:
        pass
    return 0.0


def _reset_torch_peak_vram() -> None:
    try:
        import torch

        if torch.cuda.is_available():
            torch.cuda.reset_peak_memory_stats()
    except ImportError:
        pass


def benchmark_detector(
    detector: FireDetector,
    *,
    model_name: str,
    backend_label: str,
    warmup_runs: int = 10,
    timed_runs: int = 100,
    frame_shape: tuple[int, int] = (720, 1280),
) -> BenchmarkRow:
    """Run deterministic latency & high-water memory profiling on a loaded FireDetector.

    Records ``peak_vram_mb`` as the maximum of PyTorch's CUDA allocator high-water mark
    (when active) and in-loop ``nvidia-smi`` GPU memory samples, and ``peak_rss_mb``
    from ``psutil`` process RSS sampled across every timed iteration.
    """
    rng = np.random.default_rng(42)
    frame = rng.integers(0, 256, size=(frame_shape[0], frame_shape[1], 3), dtype=np.uint8)
    process = psutil.Process()

    is_cuda = detector.metadata.device == "cuda"
    detector.warmup(runs=warmup_runs)
    if is_cuda:
        _sync_cuda_if_available()
        _reset_torch_peak_vram()

    latencies_ms: list[float] = []
    peak_rss_bytes = process.memory_info().rss
    peak_vram_mb = _query_nvidia_vram_mb() if is_cuda else 0.0

    for idx in range(timed_runs):
        t0 = time.perf_counter()
        detector.predict(frame, conf_threshold=0.25)
        if is_cuda:
            _sync_cuda_if_available()
        t1 = time.perf_counter()
        latencies_ms.append((t1 - t0) * 1000.0)
        rss = process.memory_info().rss
        if rss > peak_rss_bytes:
            peak_rss_bytes = rss
        if is_cuda and (idx == 0 or idx % 10 == 9):
            peak_vram_mb = max(peak_vram_mb, _query_nvidia_vram_mb())

    if is_cuda:
        peak_vram_mb = max(peak_vram_mb, _query_nvidia_vram_mb(), _query_torch_peak_vram_mb())

    arr = np.asarray(latencies_ms, dtype=np.float64)
    p50_ms = float(np.percentile(arr, 50))
    p95_ms = float(np.percentile(arr, 95))
    mean_ms = float(np.mean(arr))
    mean_fps = 1000.0 / mean_ms if mean_ms > 0.0 else 0.0

    h, w = detector.metadata.input_size
    device_label = (
        detect_gpu_label() if detector.metadata.device == "cuda" else f"CPU ({platform.machine()})"
    )

    return BenchmarkRow(
        model_name=model_name,
        backend=backend_label,
        device_label=device_label,
        input_size=f"{w}x{h}",
        warmup_runs=warmup_runs,
        timed_runs=timed_runs,
        p50_ms=round(p50_ms, 3),
        p95_ms=round(p95_ms, 3),
        mean_fps=round(mean_fps, 2),
        peak_vram_mb=round(peak_vram_mb, 1),
        peak_rss_mb=round(peak_rss_bytes / (1024.0 * 1024.0), 1),
    )


def append_benchmark_csv(csv_path: Path, row: BenchmarkRow) -> None:
    """Append a BenchmarkRow to a CSV file, writing headers if newly created."""
    csv_path.parent.mkdir(parents=True, exist_ok=True)
    write_header = not csv_path.exists() or csv_path.stat().st_size == 0
    with csv_path.open("a", newline="", encoding="utf-8") as handle:
        writer = csv.DictWriter(handle, fieldnames=CSV_FIELDNAMES)
        if write_header:
            writer.writeheader()
        writer.writerow(asdict(row))


def _build_detector(model_path: Path, backend: BackendChoice, imgsz: int) -> FireDetector:
    size = (imgsz, imgsz)
    if backend == "onnx_cuda":
        return OnnxFireDetector(model_path, input_size=size, prefer_cuda=True)
    if backend == "onnx_cpu":
        return OnnxFireDetector(model_path, input_size=size, prefer_cuda=False)
    if backend == "pytorch_fp16":
        return UltralyticsFireDetector(model_path, device="cuda:0", half=True, input_size=size)
    return UltralyticsFireDetector(model_path, device="cpu", half=False, input_size=size)


def _resolve_cli_path(path: Path) -> Path:
    base = Path.cwd().resolve()
    resolved = path.resolve()
    if not resolved.is_relative_to(base):
        raise ValueError(f"CLI path must stay within working directory {base}: {path}")
    return resolved


def main() -> None:
    parser = argparse.ArgumentParser(description="Benchmark FireDetector latency and VRAM/RAM.")
    parser.add_argument("--model", type=Path, required=True, help="Path to .onnx or .pt weights.")
    parser.add_argument("--name", type=str, required=True, help="Model name for the CSV row.")
    parser.add_argument(
        "--backend",
        choices=("onnx_cuda", "onnx_cpu", "pytorch_fp16", "pytorch_cpu"),
        default="onnx_cuda",
    )
    parser.add_argument("--imgsz", type=int, default=640)
    parser.add_argument("--warmup", type=int, default=10)
    parser.add_argument("--runs", type=int, default=100)
    parser.add_argument(
        "--csv",
        type=Path,
        default=Path("experiments/fire-detection/artifacts/hardware-latency-profile.csv"),
    )
    args = parser.parse_args()

    model_path = _resolve_cli_path(args.model)
    csv_path = _resolve_cli_path(args.csv)
    with _build_detector(model_path, args.backend, args.imgsz) as detector:
        row = benchmark_detector(
            detector,
            model_name=args.name,
            backend_label=args.backend,
            warmup_runs=args.warmup,
            timed_runs=args.runs,
        )
    append_benchmark_csv(csv_path, row)
    print(
        f"{row.model_name} [{row.backend} | {row.device_label}]: "
        f"p50={row.p50_ms:.2f}ms p95={row.p95_ms:.2f}ms "
        f"FPS={row.mean_fps:.1f} VRAM={row.peak_vram_mb:.1f}MB RSS={row.peak_rss_mb:.1f}MB"
    )


if __name__ == "__main__":
    main()
