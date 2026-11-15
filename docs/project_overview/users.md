---
title: "Users & Roles"
status: "reference"
last_updated: "2026-11-15"
tags:
  - users
  - personas
  - roles
  - dashboard
---

# Users & Roles

## Purpose

Who uses the system and what each user does inside it. Feeds the [BRD stakeholders section](../brd/05-stakeholders.md) and **slide 11 (User Analysis)** of the [midterm talking points](../GP_Midterm/midterm_talking_points.md).

> Naming note: the "Supervisor and examiners" in the [BRD stakeholders](../brd/05-stakeholders.md) are the **graduation-project supervisors** — different from the factory Supervisor user below.

---

## 1. Users

| User | Primary use of the system | MVP features they touch |
|---|---|---|
| **Supervisor (factory supervisor)** | The main dashboard user: watches the live event feed, reads the risk-quantification dashboard (risk by zone/shift/crew), generates and reviews analytics reports, follows up on alerts and assigns actions | Risk Quantification Dashboard · event feed & alerts · reports |
| **Maintenance (technician / maintenance staff)** | Receives and resolves facility issues the system detects (blocked routes/exit obstructions, spills, equipment-area hazards); keeps the detection pipeline healthy (camera availability, device health) | Housekeeping events · alerts → action workflow · system health |

## 2. How users flow through the system

```
Cameras → CV pipeline → Rules engine → Event API ─┬─ Dashboard / analytics / reports → Supervisor
                                                  ├─ Alerts → action items → Maintenance (resolve, close loop)
                                                  └─ System health (cameras/devices) → Maintenance
```

- The **supervisor** consumes the output: events, dashboard, analytics, reports — and follows up on what matters.
- **Maintenance** acts on the issues events raise (clear the blocked exit, fix the hazard) and keeps the cameras/pipeline healthy so the system keeps seeing.

## 3. Why these users (traceability)

- The **supervisor** user answers the factory-visit requirement of a *Risk Quantification Dashboard* — "managers can't answer where risk is concentrated and why" ([executive summary](./executive_summary.md)).
- The **maintenance** user covers the *housekeeping* MVP service end-to-end (detect → alert → resolve).

## Related

- [BRD 5. Stakeholders](../brd/05-stakeholders.md) — stakeholder pains and formal roles
- [Scope, MVP & Future Scope](./scope_mvp.md) — the features mapped above
- [What We Offer & How We Differ](./what_we_offer.md) — the layers users interact with
