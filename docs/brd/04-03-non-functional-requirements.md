[← BRD Index](./README.md)

# 4.3 Non-Functional Requirements

The non-functional requirements below describe how well the system must perform. The targets are proposed or TBD starting points; validate them against the chosen model and test footage before the SRS is baselined.

| **ID** | **Category** | **Requirement** | **Proposed target** | **Traces to** |
|---|---|---|---|---|
| NFR-01 | Performance | Time from a violation appearing on camera to its alert on the dashboard. | 5 seconds or less | BR-01 |
| NFR-02 | Accuracy | Detection quality per violation type, measured on a labelled test set. | Precision and recall targets set per type after baseline testing; TBD | BR-01 |
| NFR-03 | Accuracy | False alerts must be low enough that operators do not ignore them. | Maximum false alerts per camera per hour set after baseline testing; TBD | BR-01, BR-09 |
| NFR-04 | Scalability | Number of camera streams processed at once on the chosen deployment (on-premises, cloud, or edge). | Count set after load testing on the chosen deployment; capacity grows by scaling that deployment, not by rewriting | BR-02, BR-08 |
| NFR-05 | Reliability | The pipeline recovers automatically from a dropped camera stream. | Reconnects without manual restart | BR-01 |
| NFR-06 | Security | Role-based access, encrypted data in transit and at rest, no shared accounts. | All user and system actions logged | BR-10 |
| NFR-07 | Privacy | Redaction applied before footage is shown or exported outside authorised roles. | Applied by default | BR-10 |
| NFR-08 | Usability | An operator can review and resolve an alert in few steps without training on the model. | Usability test with at least 3 representative users | BR-03, BR-09 |
| NFR-09 | Maintainability | Adding a new rule type or safety service needs configuration and one new module, not core changes. | Verified by adding one new rule during testing | BR-07, BR-08 |
| NFR-10 | Interoperability | The event interface is documented and versioned. | Published schema | BR-04 |
| NFR-11 | Portability | The system can run on on-premises servers, in the cloud, or on edge servers without a major architecture rewrite. | Demo runs on the agreed demo deployment; final deployment model TBD (OD-01) | BR-02, BR-11 |
| NFR-12 | Compliance | Reports contain the fields an auditor needs for traceability. | Field list agreed with the supervisor | BR-05 |

Accuracy targets (NFR-02, NFR-03) remain open as OD-02; the deployment model (NFR-11) is OD-01.

---

[← BRD Index](./README.md) | [Previous: 4.2 Functional Requirements](./04-02-functional-requirements.md) | [Next: 4.4 Customer Requirements →](./04-04-customer-requirements.md)
