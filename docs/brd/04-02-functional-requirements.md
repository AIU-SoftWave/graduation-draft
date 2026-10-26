[← BRD Index](./README.md)

# 4.2 Functional Requirements

The functional requirements are listed below in the template format, one table per requirement. Each requirement ends with its priority (Must or Should), which is a proposal for the team to confirm.

## Functional Requirements Index

| **ID** | **Requirement** | **Priority** |
|---|---|---|
| FR-01 | Connect to camera streams and video files | Must |
| FR-02 | Detect people and objects in real time | Must |
| FR-03 | Detect missing PPE | Must |
| FR-04 | Detect hazardous-zone intrusion | Must |
| FR-05 | Detect unprotected work at height | Must |
| FR-06 | Detect unsafe person-machine proximity | Must |
| FR-07 | Create structured safety events | Must |
| FR-08 | Publish a standardized event stream | Must |
| FR-09 | Store events and evidence | Must |
| FR-10 | Show live or replayed feeds | Must |
| FR-11 | Show a filterable alert list | Must |
| FR-12 | Show a facility-wide view | Should |
| FR-13 | Operator decides on each alert | Must |
| FR-14 | Compute facility risk indicators | Must |
| FR-15 | Generate and export audit reports | Must |
| FR-16 | Answer questions about events | Must |
| FR-17 | Interpret and summarize events | Must |
| FR-18 | Draft reports for human review | Must |
| FR-19 | Configure cameras, zones, schedules and rules | Must |
| FR-20 | Enable or disable safety services | Must |
| FR-21 | Role-based access | Must |
| FR-22 | Audit log | Must |
| FR-23 | Redact faces and identities | Should |
| FR-24 | Demo replay mode | Must |

## FR-01 — Connect to camera streams and video files

| Requirement ID | FR-01 |
|---|---|
| Requirement Name | Connect to camera streams and video files |
| Requirement Description | Connect to configured camera streams and recorded video files. Priority: Must. |
| Impacted Stakeholders | IT / system administrator; Security / control-room operator |
| Business Objective | BR-01 - Convert camera feeds into real-time safety events<br>BR-02 - Operate on existing cameras only |

## FR-02 — Detect people and objects in real time

| Requirement ID | FR-02 |
|---|---|
| Requirement Name | Detect people and objects in real time |
| Requirement Description | Detect people and relevant objects in each processed frame in real time. Priority: Must. |
| Impacted Stakeholders | Security / control-room operator; Safety / operations manager |
| Business Objective | BR-01 - Convert camera feeds into real-time safety events |

## FR-03 — Detect missing PPE

| Requirement ID | FR-03 |
|---|---|
| Requirement Name | Detect missing PPE |
| Requirement Description | Detect missing PPE (for example helmet, vest) on a person inside a monitored area. Priority: Must. |
| Impacted Stakeholders | Security / control-room operator; Safety / operations manager; Auditor / regulator |
| Business Objective | BR-01 - Convert camera feeds into real-time safety events |

## FR-04 — Detect hazardous-zone intrusion

| Requirement ID | FR-04 |
|---|---|
| Requirement Name | Detect hazardous-zone intrusion |
| Requirement Description | Detect a person entering a configured hazardous zone. Priority: Must. |
| Impacted Stakeholders | Security / control-room operator; Safety / operations manager |
| Business Objective | BR-01 - Convert camera feeds into real-time safety events<br>BR-07 - Configuration, not code |

## FR-05 — Detect unprotected work at height

| Requirement ID | FR-05 |
|---|---|
| Requirement Name | Detect unprotected work at height |
| Requirement Description | Detect unprotected work at height. Priority: Must. |
| Impacted Stakeholders | Security / control-room operator; Safety / operations manager |
| Business Objective | BR-01 - Convert camera feeds into real-time safety events |

## FR-06 — Detect unsafe person-machine proximity

| Requirement ID | FR-06 |
|---|---|
| Requirement Name | Detect unsafe person-machine proximity |
| Requirement Description | Detect unsafe proximity between a person and a machine. Priority: Must. |
| Impacted Stakeholders | Security / control-room operator; Safety / operations manager |
| Business Objective | BR-01 - Convert camera feeds into real-time safety events |

## FR-07 — Create structured safety events

| Requirement ID | FR-07 |
|---|---|
| Requirement Name | Create structured safety events |
| Requirement Description | Turn each detection into a structured event with timestamp, camera, zone, type, confidence and an evidence reference. Priority: Must. |
| Impacted Stakeholders | Security / control-room operator; Safety / operations manager; IT / system administrator |
| Business Objective | BR-01 - Convert camera feeds into real-time safety events<br>BR-04 - Standardized event stream |

## FR-08 — Publish a standardized event stream

| Requirement ID | FR-08 |
|---|---|
| Requirement Name | Publish a standardized event stream |
| Requirement Description | Publish events through a standardized interface that alerts, dashboards and external systems can consume. Priority: Must. |
| Impacted Stakeholders | IT / system administrator; Safety / operations manager |
| Business Objective | BR-04 - Standardized event stream |

## FR-09 — Store events and evidence

| Requirement ID | FR-09 |
|---|---|
| Requirement Name | Store events and evidence |
| Requirement Description | Store events and their evidence (snapshot or clip) for search and reporting. Priority: Must. |
| Impacted Stakeholders | Safety / operations manager; Auditor / regulator |
| Business Objective | BR-04 - Standardized event stream<br>BR-05 - Facility risk picture and audit reports |

## FR-10 — Show live or replayed feeds

| Requirement ID | FR-10 |
|---|---|
| Requirement Name | Show live or replayed feeds |
| Requirement Description | Show live or replayed camera feeds with detection overlays. Priority: Must. |
| Impacted Stakeholders | Security / control-room operator |
| Business Objective | BR-03 - One central dashboard |

## FR-11 — Show a filterable alert list

| Requirement ID | FR-11 |
|---|---|
| Requirement Name | Show a filterable alert list |
| Requirement Description | Show an alert list that can be filtered by type, camera, zone, time and status. Priority: Must. |
| Impacted Stakeholders | Security / control-room operator; Safety / operations manager |
| Business Objective | BR-03 - One central dashboard |

## FR-12 — Show a facility-wide view

| Requirement ID | FR-12 |
|---|---|
| Requirement Name | Show a facility-wide view |
| Requirement Description | Show a facility-wide view of current events and zones. Priority: Should. |
| Impacted Stakeholders | Safety / operations manager; Facility owner |
| Business Objective | BR-03 - One central dashboard |

## FR-13 — Operator decides on each alert

| Requirement ID | FR-13 |
|---|---|
| Requirement Name | Operator decides on each alert |
| Requirement Description | Let an operator confirm, dismiss or escalate each alert; the system never takes a high-consequence action on its own. Priority: Must. |
| Impacted Stakeholders | Security / control-room operator; Safety / operations manager |
| Business Objective | BR-09 - Humans decide high-consequence actions |

## FR-14 — Compute facility risk indicators

| Requirement ID | FR-14 |
|---|---|
| Requirement Name | Compute facility risk indicators |
| Requirement Description | Compute facility-level risk indicators from stored events (for example violations by type, zone and period). Priority: Must. |
| Impacted Stakeholders | Safety / operations manager; Facility owner |
| Business Objective | BR-05 - Facility risk picture and audit reports |

## FR-15 — Generate and export audit reports

| Requirement ID | FR-15 |
|---|---|
| Requirement Name | Generate and export audit reports |
| Requirement Description | Generate audit and regulatory reports from stored events and export them in a shareable format. Priority: Must. |
| Impacted Stakeholders | Safety / operations manager; Auditor / regulator; Facility owner |
| Business Objective | BR-05 - Facility risk picture and audit reports |

## FR-16 — Answer questions about events

| Requirement ID | FR-16 |
|---|---|
| Requirement Name | Answer questions about events |
| Requirement Description | Answer natural-language questions about events and risk using stored data. Priority: Must. |
| Impacted Stakeholders | Safety / operations manager; Security / control-room operator |
| Business Objective | BR-06 - Agentic AI assistant |

## FR-17 — Interpret and summarize events

| Requirement ID | FR-17 |
|---|---|
| Requirement Name | Interpret and summarize events |
| Requirement Description | Interpret and summarize events for an operator. Priority: Must. |
| Impacted Stakeholders | Security / control-room operator |
| Business Objective | BR-06 - Agentic AI assistant |

## FR-18 — Draft reports for human review

| Requirement ID | FR-18 |
|---|---|
| Requirement Name | Draft reports for human review |
| Requirement Description | Draft reports for human review before they are issued. Priority: Must. |
| Impacted Stakeholders | Safety / operations manager; Auditor / regulator |
| Business Objective | BR-06 - Agentic AI assistant<br>BR-09 - Humans decide high-consequence actions |

## FR-19 — Configure cameras, zones, schedules and rules

| Requirement ID | FR-19 |
|---|---|
| Requirement Name | Configure cameras, zones, schedules and rules |
| Requirement Description | Let an administrator define cameras, zones, schedules and rule types without changing code. Priority: Must. |
| Impacted Stakeholders | IT / system administrator |
| Business Objective | BR-07 - Configuration, not code |

## FR-20 — Enable or disable safety services

| Requirement ID | FR-20 |
|---|---|
| Requirement Name | Enable or disable safety services |
| Requirement Description | Let an administrator enable or disable each safety service independently. Priority: Must. |
| Impacted Stakeholders | IT / system administrator; Facility owner |
| Business Objective | BR-08 - Adopt any subset of services |

## FR-21 — Role-based access

| Requirement ID | FR-21 |
|---|---|
| Requirement Name | Role-based access |
| Requirement Description | Restrict every function by user role. Priority: Must. |
| Impacted Stakeholders | IT / system administrator; all users |
| Business Objective | BR-10 - Privacy and security |

## FR-22 — Audit log

| Requirement ID | FR-22 |
|---|---|
| Requirement Name | Audit log |
| Requirement Description | Record an audit log of user and system actions. Priority: Must. |
| Impacted Stakeholders | Auditor / regulator; IT / system administrator |
| Business Objective | BR-10 - Privacy and security |

## FR-23 — Redact faces and identities

| Requirement ID | FR-23 |
|---|---|
| Requirement Name | Redact faces and identities |
| Requirement Description | Redact faces or identities in stored and displayed footage according to policy. Priority: Should. |
| Impacted Stakeholders | Facility owner; IT / system administrator; Auditor / regulator |
| Business Objective | BR-10 - Privacy and security |

## FR-24 — Demo replay mode

| Requirement ID | FR-24 |
|---|---|
| Requirement Name | Demo replay mode |
| Requirement Description | Provide a replay mode with sample footage that runs the whole flow from detection to report. Priority: Must. |
| Impacted Stakeholders | Supervisor and examiners |
| Business Objective | BR-11 - End-to-end graduation demo |

## 4.2.1 Use Cases

### UC-01 — Respond to a missing-PPE alert

| Use Case ID | UC-01 |
|---|---|
| Use Case Name | Respond to a missing-PPE alert |
| Actors | Security / control-room operator (primary); the system |
| Pre Conditions | A camera is connected and the PPE rule is enabled for the zone. The operator is logged in with permission to handle alerts. |
| Primary Steps | 1. The system processes the camera feed.<br>2. The system detects a person without the required PPE inside the monitored zone.<br>3. The system creates a timestamped event with evidence and shows it in the alert list.<br>4. The operator opens the alert and reviews the snapshot or clip.<br>5. The operator confirms, dismisses or escalates the alert.<br>6. The system records the decision and who made it. |
| Alternate Steps | A1. The detection is wrong: the operator dismisses it and marks it as a false alert.<br>A2. The camera stream drops: the system reconnects and shows the camera as offline until it returns.<br>A3. The violation is serious: the operator escalates it to the safety manager. |
| Business Objective | BR-01 - Convert camera feeds into real-time safety events<br>BR-03 - One central dashboard<br>BR-09 - Humans decide high-consequence actions |

### UC-02 — Generate an audit report

| Use Case ID | UC-02 |
|---|---|
| Use Case Name | Generate an audit report |
| Actors | Safety / operations manager (primary); Auditor / regulator; the AI assistant |
| Pre Conditions | Events are stored for the period. The user has a reporting role. |
| Primary Steps | 1. The manager selects the period and the facility or zone.<br>2. The system computes the risk indicators from stored events.<br>3. The AI assistant drafts the report.<br>4. The manager reviews and edits the draft.<br>5. The system exports the report in a shareable format.<br>6. The system logs the export. |
| Alternate Steps | A1. No events in the period: the report states that none were recorded.<br>A2. The AI assistant is unavailable: the manager generates the standard report without a draft. |
| Business Objective | BR-05 - Facility risk picture and audit reports<br>BR-06 - Agentic AI assistant<br>BR-09 - Humans decide high-consequence actions |

### UC-03 — Configure a hazardous zone

| Use Case ID | UC-03 |
|---|---|
| Use Case Name | Configure a hazardous zone |
| Actors | IT / system administrator (primary) |
| Pre Conditions | A camera is connected. The administrator is logged in with the administrator role. |
| Primary Steps | 1. The administrator selects a camera.<br>2. The administrator draws the zone on the camera view.<br>3. The administrator sets the schedule and the rule type for the zone.<br>4. The administrator saves the configuration.<br>5. The system applies the zone to detection without any code change. |
| Alternate Steps | A1. The zone or schedule is invalid: the system shows the error and keeps the previous configuration. |
| Business Objective | BR-07 - Configuration, not code<br>BR-08 - Adopt any subset of services |

## 4.2.2 Scenarios

### SCN-01 — Missing PPE raises an alert

| Scenario ID | SCN-01 |
|---|---|
| Scenario Name | Missing PPE raises an alert |
| GIVEN | A camera is connected and the PPE rule is enabled for Zone A. |
| WHEN | A person without the required PPE is detected in Zone A. |
| THEN | An event is created within the latency target, with camera, zone, timestamp and evidence, and it appears in the alert list. |
| Business Objective | BR-01 - Convert camera feeds into real-time safety events<br>BR-03 - One central dashboard |

### SCN-02 — Zone intrusion follows the schedule

| Scenario ID | SCN-02 |
|---|---|
| Scenario Name | Zone intrusion follows the schedule |
| GIVEN | Zone B is configured as hazardous with a schedule. |
| WHEN | A person enters Zone B during the scheduled period; and, separately, outside the scheduled period. |
| THEN | An intrusion event is raised during the scheduled period and no event is raised outside it. |
| Business Objective | BR-01 - Convert camera feeds into real-time safety events<br>BR-07 - Configuration, not code |

### SCN-03 — Operator dismisses a false alert

| Scenario ID | SCN-03 |
|---|---|
| Scenario Name | Operator dismisses a false alert |
| GIVEN | An alert is open in the alert list. |
| WHEN | The operator dismisses it as a false alert. |
| THEN | The alert is closed and the decision is logged with the user and the time. |
| Business Objective | BR-09 - Humans decide high-consequence actions<br>BR-10 - Privacy and security |

### SCN-04 — Role restriction

| Scenario ID | SCN-04 |
|---|---|
| Scenario Name | Role restriction |
| GIVEN | A user without the administrator role is logged in. |
| WHEN | The user opens the configuration screen. |
| THEN | Access is denied and the attempt is written to the audit log. |
| Business Objective | BR-10 - Privacy and security |

### SCN-05 — Operator asks the assistant about events

| Scenario ID | SCN-05 |
|---|---|
| Scenario Name | Operator asks the assistant about events |
| GIVEN | Events are stored and the AI assistant is available. |
| WHEN | The operator asks a natural-language question about events in a zone or period. |
| THEN | The assistant answers using stored events and cites the events used. |
| Business Objective | BR-06 - Agentic AI assistant |

---

[← BRD Index](./README.md) | [Previous: 4.1 Description of the Solution](./04-01-solution-description.md) | [Next: 4.3 Non-Functional Requirements →](./04-03-non-functional-requirements.md)
