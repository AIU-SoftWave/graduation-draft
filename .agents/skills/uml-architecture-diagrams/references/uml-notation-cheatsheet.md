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

Use for `01-use-case/`, `02-system-context/`, `03-containers/`, `04-components/`, and `06-deployment/`.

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

## 3. PlantUML (`.puml`) — Behavioral & Data Views

Use for `05-sequence/`, ERD, selective State Machine, and selective Level 3 Class diagrams (requires PlantUML `1.2023+`, tested on `1.2026.10`).

### Starter Templates (`./templates/`)
- Sequence (happy-path critical path): [`sequence-critical-path.puml`](../templates/sequence-critical-path.puml)
- Database ERD: [`erd-schema.puml`](../templates/erd-schema.puml)
- State Machine (debounce / cooldown / retry): [`state-machine.puml`](../templates/state-machine.puml)
- Selective Level 3 Class: [`level3-class.puml`](../templates/level3-class.puml)

### Rendering & Hygiene
- Always omit the name after `@startuml` so output filenames match `<stem>.png` and `<stem>.svg`.
- Never embed `note ... end note` essays or `legend ... endlegend` tables; put traceability and edge-case notes in the folder's `README.md`.
- Render **both** PNG and SVG into `rendered/`:
  ```bash
  plantuml -tpng -o rendered <file>.puml
  plantuml -tsvg -o rendered <file>.puml
  ```

---

## 4. Pre-PR Verification Checklist

- [ ] `python3 .github/scripts/check-docs.py` passes (`0` broken links, `100%` PlantUML PNG+SVG parity, `100%` valid `.drawio.svg` XML with `<mxfile>`).
- [ ] Every structural diagram uses strict 90° orthogonal connectors and zero sticky notes / legends / inline FR-ID walls.
- [ ] Visually inspected every added or edited diagram (`rendered/*.png` or `.drawio.svg`) for label overlap or clipping.
- [ ] Folder `README.md` and [`docs/02-architecture/interfaces.md`](../../../../docs/02-architecture/interfaces.md) stay in sync.
