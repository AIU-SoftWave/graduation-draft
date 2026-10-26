[← BRD Index](./README.md)

# 2. Business Objectives

## 2.1 Business Goals

The business goals the project aims to achieve:

| **ID** | **Business goal** | **Solves** |
|---|---|---|
| G-01 | Detect safety violations as they happen, instead of at audits or after incidents. | P1 |
| G-02 | Give one unified view of floor activity and facility risk. | P2 |
| G-03 | Make AI safety monitoring affordable by reusing existing cameras, with no new cameras or sensors. | P3 |
| G-04 | Produce the data needed for audits and regulatory reporting. | P1 |

## 2.2 Project Objectives

The project objectives are the business requirements (BR). Each one answers at least one of the core [problems in section 3.2](./03-current-business-environment.md#32-challenges-and-issues).

| **ID** | **Business requirement** | **Solves** |
|---|---|---|
| BR-01 | Continuously convert existing camera feeds into structured, timestamped, actionable safety events in real time for the four in-scope violation types. | P1 |
| BR-02 | Operate on existing CCTV/IP cameras and recorded footage only, with no new cameras or sensors. | P3 |
| BR-03 | Provide one central dashboard with live or replayed feeds, an alert list and a facility-wide view. | P2 |
| BR-04 | Expose a standardized event stream usable by alerts, dashboards and external systems. | P2 |
| BR-05 | Provide a facility-level risk picture and reports for audits and regulatory reporting. | P1, P2 |
| BR-06 | Provide an agentic AI assistant that interprets events, answers questions and drafts reports. | P1, P2 |
| BR-07 | Be generic and reusable: zones, schedules and rule types come from configuration, not code. | P3 |
| BR-08 | Let a facility adopt any subset of safety services without affecting the platform core. | P3 |
| BR-09 | Keep high-consequence decisions with humans; the system recommends, operators decide. | P1 |
| BR-10 | Meet privacy and security obligations: role-based access, encryption, redaction, audit logs. | P1 |
| BR-11 | Deliver a defendable end-to-end graduation demo across model, pipeline, dashboard and reporting. | P3 |

## 2.3 Success Criteria

The project is successful when the following criteria are met. Targets marked as proposed or TBD are to be confirmed with the supervisor.

| **ID** | **Success criterion** | **Traces to** |
|---|---|---|
| S-01 | Each of the four violation types (missing PPE, hazardous-zone intrusion, unprotected work at height, unsafe machine proximity) is detected and raised as an event in the end-to-end demo. | BR-01 |
| S-02 | Alerts reach the dashboard within the latency target in NFR-01 (proposed: 5 seconds or less). | BR-01, BR-03 |
| S-03 | Detection accuracy and false-alert rates meet the targets agreed after baseline testing (NFR-02, NFR-03); the targets are TBD. | BR-01, BR-09 |
| S-04 | The demo runs on camera-style footage using existing or recorded feeds, with no new cameras or sensors. | BR-02, BR-11 |
| S-05 | A new zone, schedule or rule is added through configuration only, without code changes. | BR-07 |
| S-06 | An audit report is generated from stored events and exported. | BR-05 |
| S-07 | The supervisor and examiners accept the end-to-end demo. | BR-11 |
| S-08 | The assistant answers at least three representative natural-language questions about stored events and cites the events used. | BR-06, BR-09 |
| S-09 | The assistant drafts a report that a manager reviews and edits before export; the final report is attributed to the human approver. | BR-06, BR-09 |

---

[← BRD Index](./README.md) | [Previous: 1. Introduction](./01-introduction.md) | [Next: 3. Current Business Environment →](./03-current-business-environment.md)
