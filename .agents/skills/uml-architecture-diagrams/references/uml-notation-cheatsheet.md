# UML 2.5 Hybrid Cheatsheet (Draw.io `.drawio.svg` + PlantUML)

Reference for the **Draw.io UML 2.5 + PlantUML Hybrid** standard enforced by [`check-docs.py`](../../../../.github/scripts/check-docs.py).

---

## 1. Unified Palette (Both Tools)

| Element | Fill | Border | Text |
|---|---|---|---|
| Primary system / component / actor | `#EFF6FF` | `#1D4ED8` | `#0F172A` |
| Web UI / active highlight | `#DBEAFE` | `#1D4ED8` | `#0F172A` |
| External system (`<<external>>`) | `#F8FAFC` | `#64748B` | `#0F172A` |
| Database / private store | `#F1F5F9` | `#475569` | `#0F172A` |
| Boundary port square | `#FFFFFF` | `#1D4ED8` | — |
| Connectors & interface labels | — | `#334155` / `#1E3A8A` | `#1E3A8A` |

---

## 2. Draw.io UML 2.5 (`.drawio.svg`) — Structural Views

Use for `01-use-case/`, `02-system-context/`, `03-containers/`, `04-components/`, and `07-deployment/`.

### Required File Envelope
Every `.drawio.svg` file must be valid SVG XML embedding an escaped `<mxfile>` in the root `<svg content="...">` attribute so GitHub renders it natively and VS Code (*Draw.io Integration*) opens it for editing:

```xml
<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="920px" height="320px" viewBox="0 0 920 320"
     style="background-color: rgb(255, 255, 255);"
     content="&lt;mxfile host=&quot;app.diagrams.net&quot;&gt;...&lt;/mxfile&gt;">
  <!-- Clean SVG shapes matching the embedded mxGraphModel -->
</svg>
```

### Standard Draw.io `mxCell` Styles

| UML 2.5 Element | Draw.io `style` String |
|---|---|
| `<<system>>` / `<<component>>` | `html=1;dropTarget=0;whiteSpace=wrap;shape=component;align=center;fillColor=#EFF6FF;strokeColor=#1D4ED8;strokeWidth=2;fontColor=#0F172A;rounded=1;jettyWidth=16;jettyHeight=8;` |
| `<<external>>` component | `html=1;dropTarget=0;whiteSpace=wrap;shape=component;align=center;fillColor=#F8FAFC;strokeColor=#64748B;strokeWidth=1.6;fontColor=#0F172A;rounded=1;jettyWidth=14;jettyHeight=7;` |
| Human Actor | `shape=umlActor;verticalLabelPosition=bottom;verticalAlign=top;html=1;outlineConnect=0;fillColor=#EFF6FF;strokeColor=#1D4ED8;strokeWidth=1.6;fontColor=#0F172A;fontStyle=1;` |
| Boundary Port (`12×12` square) | `rounded=0;whiteSpace=wrap;html=1;fillColor=#FFFFFF;strokeColor=#1D4ED8;strokeWidth=1.6;` |
| Provided Lollipop (`14×14` circle) | `ellipse;whiteSpace=wrap;html=1;aspect=fixed;labelBackgroundColor=none;fillColor=#FFFFFF;strokeColor=#1D4ED8;strokeWidth=1.6;fontColor=#1E3A8A;fontStyle=1;fontSize=11;` |
| Required Socket wrapping lollipop (`source=consumer`, `target=lollipop`) | `edgeStyle=orthogonalEdgeStyle;rounded=0;html=1;endArrow=halfCircle;endFill=0;endSize=10;strokeColor=#334155;strokeWidth=1.5;` |
| Provided Lollipop stem (`source=lollipop`, `target=port`) | `edgeStyle=orthogonalEdgeStyle;rounded=0;html=1;endArrow=none;strokeColor=#334155;strokeWidth=1.5;` |

### Layout Rules
- **Strict 90° orthogonal routing** (`edgeStyle=orthogonalEdgeStyle;rounded=0`).
- **Port invariant:** Every interface crossing a `<<system>>` or `<<container>>` border attaches to a `12×12` port square centered on the border.
- **No clutter:** Zero yellow sticky notes, zero legend tables, max 2–3 short lines per box. Reference canonical examples in [`docs/02-architecture/`](../../../../docs/02-architecture/README.md).

---

## 3. PlantUML (`.puml`) — Code, Data & Behavioral Views

Use for `05-code/`, `06-data-model/`, `08-sequence/`, and selective State Machine diagrams (requires PlantUML `1.2023+`, tested on `1.2026.10`).

### Starter Templates (`./templates/`)
- Level 3 Class (as-built component code): [`level3-class.puml`](../templates/level3-class.puml)
- Database ERD (`06-data-model/`): [`erd-schema.puml`](../templates/erd-schema.puml)
- Sequence (`08-sequence/`): [`sequence-critical-path.puml`](../templates/sequence-critical-path.puml)
- State Machine (debounce / cooldown / retry): [`state-machine.puml`](../templates/state-machine.puml)

### Level 3 Class Diagram Standard (`05-code/<container>/<component>.puml`)

Canonical reference examples: `docs/02-architecture/05-code/ai-detector/frame-ingestor.puml` and `object-detector.puml`.

#### Stereotype Color Palette (`!define`)
| Stereotype | Macro | Fill Color | Used For |
|---|---|---|---|
| `<<interface>>` | `INTERFACE_COLOR` | `#E8F5E9` | Provided ABCs (`abstract class I...`) & stubbed external boundary interfaces (`interface I...`) |
| `<<service>>` | `SERVICE_COLOR` | `#F3E5F5` | Stateful coordinators, trackers, and orchestrating services |
| `<<entity>>` | `ENTITY_COLOR` | `#E3F2FD` | Immutable DTOs, data contracts, packets, and snapshots |
| `<<enum>>` | `ENUM_COLOR` | `#E0F7FA` | Enums & finite mode/state values |
| `<<adapter>>` | `ADAPTER_COLOR` | `#FFE0B2` | Concrete implementations wrapping runtime/IO/DB/HTTP backends |
| `<<external>>` | `EXTERNAL_COLOR` | `#ECEFF1` | Third-party/runtime library symbols wrapped by an adapter (e.g., `cv2.VideoCapture`, `ort.InferenceSession`) |

#### Standard Header & `skinparam` Block
```plantuml
@startuml <exact-file-stem>

!define INTERFACE_COLOR #E8F5E9
!define SERVICE_COLOR #F3E5F5
!define ENTITY_COLOR #E3F2FD
!define ENUM_COLOR #E0F7FA
!define ADAPTER_COLOR #FFE0B2
!define EXTERNAL_COLOR #ECEFF1

top to bottom direction
skinparam shadowing false
skinparam roundcorner 6
skinparam classAttributeIconSize 0
skinparam nodesep 45
skinparam ranksep 45
skinparam packagePadding 14
skinparam class {
    BackgroundColor<<interface>> INTERFACE_COLOR
    BackgroundColor<<service>> SERVICE_COLOR
    BackgroundColor<<entity>> ENTITY_COLOR
    BackgroundColor<<enum>> ENUM_COLOR
    BackgroundColor<<adapter>> ADAPTER_COLOR
    BackgroundColor<<external>> EXTERNAL_COLOR
}
```
*(Compact diagrams without nested sub-packages may tighten `nodesep` to `35`.)*

#### Component Package & Boundary Conventions
1. **Provided contract inside:** Wrap the component's classes in `package "<Component Name> Component" { ... }`. Keep the provided `abstract class I<Contract> <<interface>>` (using `+{abstract}` on abstract methods/properties) and its owned DTOs (`<<entity>>`) **inside** the package.
2. **Consumed boundary interfaces outside:** Declare every consumed Level 2 / boundary interface (`interface I<Consumed> <<interface>>`) **outside** the component package with **no body** (placed above or below) and connect it with `: consumes`.
3. **Sub-packages for patterns:** Group adapter implementations or cohesive helpers in nested packages (e.g., `package "Stream Source Adapters"`, `package "ONNX Runtime Adapter"`, `package "Source Health Tracking"`).
4. **Accurate `<<external>>` typing:** Alias wrapped third-party types with `class "lib.Symbol" as Symbol <<external>>` and list only the methods actually invoked, using exact library return types (e.g., `ort.ModelMetadata`, never conflating external runtime types with internal DTOs).
5. **Standard relationship labels:** Use `<|--` (`: implements`), `..>` (`: yields` / `: produces` / `: exposes` / `: reports` / `: creates`), and `-->` (`: wraps` / `: uses` / `: tracks via` / `: consumes`).
6. **Index in `05-code/README.md`:** Add a subsection under the container heading in [`docs/02-architecture/05-code/README.md`](../../../../docs/02-architecture/05-code/README.md) with the `.puml` source link, embedded `./<container>/rendered/<component>.svg`, and a `Role | Implemented Class / DTO | Source File` table.

### Rendering & Hygiene
- Keep `@startuml` bare or set `@startuml <exact-file-stem>` so rendered outputs always match `rendered/<stem>.png` and `rendered/<stem>.svg` (enforced by `check-docs.py`).
- Never embed `note ... end note` essays or `legend ... endlegend` tables; put traceability and edge-case notes in the folder's `README.md`.
- Render **both** PNG and SVG into `rendered/`:
  ```bash
  plantuml -tpng -o rendered <file>.puml
  plantuml -tsvg -o rendered <file>.puml
  ```

---

## 4. Mermaid Blueprints in GitHub Issues & PR Comments

When sketching quick visual blueprints in GitHub Issues or PR comments (which users view in both **Dark Mode** and **Light Mode**):
- **Theme-safe `rect` backgrounds:** Never use opaque light-mode `rect rgb(...)` fills (GitHub Dark Mode renders Mermaid labels/arrows in light gray, making text unreadable over bright pastel boxes). Always use low-opacity `rgba(...)` tints:
  - Happy path / primary flow: `rect rgba(59, 130, 246, 0.14)`
  - Retry / offline / error path: `rect rgba(245, 158, 11, 0.14)`
- **No `;` in `sequenceDiagram` `Note` text:** Mermaid treats `;` as a statement separator and throws a parse error; use parentheses or commas instead.
- **Prevent note overflow:** Break long `Note over A,B:` strings onto multiple lines with `<br/>`.
- **Safe type hints in `classDiagram`:** Use `Optional~int~` instead of `int | None` so pipes never break Mermaid's parser.

---

## 5. Pre-PR Verification Checklist

- [ ] `python3 .github/scripts/check-docs.py` passes (`0` broken links, `100%` PlantUML PNG+SVG parity, `100%` valid `.drawio.svg` XML with `<mxfile>`).
- [ ] Every structural diagram uses strict 90° orthogonal connectors and zero sticky notes / legends / inline FR-ID walls.
- [ ] Visually inspected every added or edited diagram (`rendered/*.png` or `.drawio.svg`) for label overlap or clipping.
- [ ] Folder `README.md` and [`docs/02-architecture/interfaces.md`](../../../../docs/02-architecture/interfaces.md) stay in sync.
