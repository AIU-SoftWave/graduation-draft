# Level 3: As-Built Class Diagrams (PlantUML)

Organizes as-built **Level 3 class diagrams** by container folder, mapping the real merged classes 1-to-1 to their **Level 2 component contracts** ([`../04-components/README.md`](../04-components/README.md), [`../interfaces.md`](../interfaces.md)).

> **Convention:** Level 3 class diagrams are authored in **PlantUML (`.puml` + `rendered/*.{png,svg}`)** and added per component as code merges. Each component keeps its provided contract inside its package and stubs only consumed external interfaces outside with no body.

---

## Container: `ai-detector/` (`src/ai-detector/`)

### Object Detector (`src/ai-detector/src/ai_detector/detector/`)

Source: [`ai-detector/object-detector.puml`](./ai-detector/object-detector.puml)

![Level 3: Object Detector Class Diagram](./ai-detector/rendered/object-detector.svg)

| Role | Implemented Class / DTO | Source File |
|---|---|---|
| Provided contract & DTOs (`IObjectDetector`) | `IObjectDetector` (`ABC`), `Detection`, `ModelMetadata` | [`base.py`](../../../src/ai-detector/src/ai_detector/detector/base.py) |
| Production ONNX Runtime adapter | `OnnxDetector` (CUDA FP16 + CPU fallback, `yolo_raw` / `e2e_xyxy` / `detr`) | [`onnx_detector.py`](../../../src/ai-detector/src/ai_detector/detector/onnx_detector.py) |

> Research-only PyTorch/Transformers wrappers (`UltralyticsDetector`, `DetrDetector`) live under [`experiments/detectors/`](../../../experiments/detectors/__init__.py) and are excluded from production runtime.

### Frame Ingestor (`src/ai-detector/src/ai_detector/ingest/`)

Source: [`ai-detector/frame-ingestor.puml`](./ai-detector/frame-ingestor.puml)

![Level 3: Frame Ingestor Class Diagram](./ai-detector/rendered/frame-ingestor.svg)

| Role | Implemented Class / DTO | Source File |
|---|---|---|
| Provided contract & packet (`IFrameStream`) | `IFrameStream` (`ABC`), `FramePacket` | [`frame_stream.py`](../../../src/ai-detector/src/ai_detector/ingest/frame_stream.py) |
| Direct `.mp4` stream adapter | `VideoFileSource`, `IngestMode`, `encode_reference_jpeg()` | [`video_file_source.py`](../../../src/ai-detector/src/ai_detector/ingest/video_file_source.py) |
| Connectivity & drop/loop health tracking | `HealthTracker`, `SourceHealth`, `SourceState` | [`health.py`](../../../src/ai-detector/src/ai_detector/ingest/health.py) |

### Rules Engine (`src/ai-detector/src/ai_detector/rules/`)

Source: [`ai-detector/rules-engine.puml`](./ai-detector/rules-engine.puml)

![Level 3: Rules Engine Class Diagram](./ai-detector/rendered/rules-engine.svg)

| Role | Implemented Class / DTO | Source File |
|---|---|---|
| Provided contract, DTOs & registry (`IRuleEvaluator`) | `IRuleEvaluator` (`ABC`), `ZoneConfig`, `RuleConfig`, `AlertEvent`, `RuleRegistry`, `ZoneCooldownTracker` | [`base.py`](../../../src/ai-detector/src/ai_detector/rules/base.py) |
| Fire rule evaluator (`ROI`, `smoke_policy`, `N-of-M`, `cooldown`) | `FireRule`, `FireRuleParams`, `DebounceConfig`, `SmokePolicy` | [`fire_rule.py`](../../../src/ai-detector/src/ai_detector/rules/fire_rule.py) |
| ROI polygon & proximity geometry helpers | `normalized_polygon_to_pixels()`, `bbox_intersects_polygon()`, `boxes_are_nearby()` | [`geometry.py`](../../../src/ai-detector/src/ai_detector/rules/geometry.py) |
| 1-JPEG annotated snapshot encoder (`<=1280x720`, Q80) | `encode_annotated_snapshot()` | [`snapshot.py`](../../../src/ai-detector/src/ai_detector/rules/snapshot.py) |
