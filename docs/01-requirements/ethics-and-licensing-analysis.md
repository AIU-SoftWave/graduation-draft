# Adopted Ethics Principles and Licensing Analysis

[← Requirements Hub](./README.md) | [MVP Requirements](./requirements.md) | [Privacy ADR](../03-decisions/adr-002-evidence-and-privacy.md)

**Scope and status:** Covers the AI-Powered Industrial Safety & Surveillance System (single-host 4-container Docker Compose stack, local `.mp4` / RTSP RGB inputs, view-only alerts with 1 JPEG snapshot, and zone/shift/crew risk views) aligned with ADRs (`ADR-001`–`ADR-006`; `ADR-004` and `ADR-005` remain proposed). This is the engineering analysis for Issue [#103](https://github.com/AIU-SoftWave/graduation-draft/issues/103); the university's report template and artifact-level license manifest must be checked before final report assembly. The controls below are design commitments and verification actions, not a claim of successful testing, legal clearance, or certified fire detection.

## 5.1 Adopted Software Engineering and AI Ethics Principles

The team adopts the ACM Code of Ethics (2018) [1] and the joint IEEE-CS/ACM Software Engineering Code of Ethics and Professional Practice [2]. The primary stakeholders are factory workers and visitors, supervisors, IT/maintenance personnel, the factory owner and safety team, the project engineers, and dataset/model creators. Human safety, privacy, and the rights of these stakeholders take priority over demonstration quality or convenience.

| Principle | Application to this project | Requirement / evidence |
|---|---|---|
| Public good; avoid harm (ACM 1.1, 1.2; SE Code 1) | Use AI to assist human early-warning awareness, not replace existing certified alarms, procedures, or professional judgment. Never command PLCs, machinery, or access hardware. | `MVP-C03`, `OPR-03`; validate outbound payloads and no command endpoint. |
| Honesty and trust (ACM 1.3, 2.5; SE Code 4, 6) | Describe prototypes and validation runs honestly (e.g. recorded-video proof of concept vs. live-site deployment). Disclose misses, false positives, class imbalance, domain shift, lighting/occlusion limitations, model provenance and latency measurement conditions; never invent benchmark values. Stage budgets are design targets, not measurements; event telemetry is separate, correlated by event ID, not worker identity. | `NFR-01`–`NFR-03`; #110 and actual experiment records. |
| Fairness and non-discrimination (ACM 1.4; SE Code 1, 3) | Detect hazards rather than identify staff. Evaluate representative conditions across cameras, lighting, backgrounds and difficult negatives. Do not infer worker identity, performance or blame from Fire alerts. | `MVP-C02`, `FR-07.4`; stratified validation and schema review. |
| Respect privacy and confidentiality (ACM 1.6, 1.7; SE Code 2, 3) | Keep inputs and evidence on-prem/local, limit evidence to one necessary JPEG, prohibit face recognition, control site access, and retain only approved data for the approved period. Images may still contain identifiable persons. | `OPR-01`, `OPR-06`, `MVP-C13`, `MVP-C14`, `FR-09.4`; inspect retention/access configuration. |
| Professional competence and quality (ACM 2.1–2.5, 2.9; SE Code 3, 5, 8) | Test negative and positive clips, timing, failure recovery, integrity and access boundaries; use peer review, documented decisions, and reproducible experiments. Treat model uncertainty and unavailable input as limitations, not evidence of safety. | `NFR-01`–`NFR-03`, `NFR-10`; peer review and test records. |
| Respect intellectual work (ACM 1.5; SE Code 2, 7) | Attribute authors, verify dataset and checkpoint provenance and redistribution conditions, preserve license notices, and do not commit third-party raw media or pretrained weights. | License audit §5.3; artifact manifest and review gate. |

## 5.2 Ethical Alternatives, Consequences and Chosen Actions

| Decision | Alternatives and likely consequences | Adopted action and rationale |
|---|---|---|
| Video processing location | Cloud-streaming can simplify centralized compute but increases disclosure, transfer and WAN-outage risk. Local processing limits movement of raw video but requires sufficient local compute and secure configuration. | Co-locate the four Compose containers on-site; private backend filesystem volume holds evidence and no raw video leaves the approved environment, preserving on-premise privacy (`OPR-06`). |
| Worker identity | Face recognition may identify who is present but introduces biometric surveillance, consent, misidentification and misuse risks. Hazard detection without identities may not distinguish authorized individuals. | No face recognition, biometrics or worker identity fields (`MVP-C02`, `FR-07.4`); evaluate hazards only. Access-control rules remain strictly non-biometric. |
| Response autonomy | Automatically triggering a PLC, shutdown or access denial could reduce response delay but false positives can stop safe operations and false negatives create misplaced reliance. Human-only response requires trained staff and clear procedures. | Alerts are informational and view-only. Supervisors respond outside the system using existing site procedures; no physical actuation or in-app confirm/dismiss/escalate (`MVP-C03`, `MVP-C12`, `OPR-03`). |
| Evidence scope | Continuous recording or replay can improve retrospective context but increases collection, exposure and retention. No visual evidence minimizes collection but makes alert review difficult. | Preserve strictly one JPEG per event (`OPR-01`, `MVP-C13`), never a raw-video clip or player. A distinct static reference JPEG per source supports IT ROI configuration only; it is not extra alert evidence. Local source-file ingestion is not platform recording. Minimize irrelevant scene content when compatible with validation; restrict and purge evidence under the approved policy. |
| False-alarm fatigue | Raising every prediction generates nuisance alerts and reduces trust; aggressive suppression can miss early fires or delay alerts. | Tune confidence, multi-frame debounce and cooldown with Fire-positive and hard-negative footage using `FR-25.2`–`FR-25.4`, `NFR-03`; evaluate recall and latency together, record false alerts per camera-hour and onset-to-UI latency, and document threshold trade-offs. |
| Sensing and evaluation | New thermal/other sensors might improve detection under some conditions, but introduce cost and scope. Unvalidated RGB inference may fail with smoke, occlusion, reflections or darkness. Manual walkthroughs and certified detectors remain essential. | Use existing RGB footage only (`MVP-C01`, `MVP-C02`); explicitly communicate RGB limitations and do not claim absence of an alert means absence of fire. Do not stage dangerous fires for data collection. |

### Residual risks and accountability

- **Permission:** Use only footage explicitly authorized for the relevant research/demo purpose. A public benchmark license is not permission to collect factory footage. Obtain site approval for worker notice, recording use, evidence access, retention/deletion and disclosure before any pilot; do not use unapproved identifiable footage in the defense.
- **Privacy:** Local processing and a single JPEG reduce, not eliminate, privacy risk. Keep source clips, snapshots and weights out of Git; limit access to trusted authorized devices/personnel, avoid unnecessary logging and exclude credentials, worker identifiers and raw image data from event JSON.
- **Security:** MVP deliberately excludes account management/RBAC (`MVP-C14`), so the trusted local/LAN boundary is critical. Restrict network exposure and config endpoints, validate inputs and keep dependencies patched. Do not expose the demonstrator to the public internet.
- **Safety:** Establish an operator-visible failure indication for unreadable input/service failures; ensure no physical action endpoint exists. Treat an AI alert as a cue for existing site safety procedures, not a guarantee, authorization or replacement for certified protection.
- **Validation:** Track both precision/recall and false alerts over real playback duration; include fire-like negatives (reflections, welding-like light where footage is authorized, sunsets, lighting changes). Keep train/test groups disjoint by source scene/video to avoid leakage; document known limitations and untested site conditions.
- **Ownership:** The supervisor/site safety team owns response, the IT/maintenance team owns authorized access/configuration, AI engineers own model evaluation/provenance, and the Software team verifies data handling, retry integrity, event schema and UI boundaries. Obtain team/site sign-off for the unresolved retention policy (`Open #15`).

## 5.3 Dataset and Model Licensing Audit

**Audit rule:** A source repository, paper, dataset archive, individual image/video, checkpoint, training code and runtime may have separate terms. A license label on a mirror does not automatically clear underlying third-party assets. Track the exact version, license text, origin, authors, source restrictions and permitted use for each artifact. The following review is a research decision aid; it is not a legal opinion or an unconditional license grant.

### Dataset sources

| Dataset | Published terms / provenance | Project decision and remaining check |
|---|---|---|
| D-Fire | The original maintainers publish the collection under CC0 1.0 Universal [3] and identify multiple sources, including web and public-dataset images. The CC0 dedication covers the rights the maintainers hold; it does not itself establish clearance for every third-party image or other rights. | CC0-labelled candidate for Fire research; record the exact archive/version, check source-level obligations and record attribution/exclusions. Do not infer universal clearance for every underlying asset. |
| FASDD | Original paper and dataset DOI [4] describe the source collection; a published dataset mirror [5] labels it CC BY 4.0. CC BY requires attribution, license link and indication of changes; source-level terms still require review. | Verify the exact original archive license and provenance before adoption. Attribute authors, identify modifications and preserve notices; do not commit images or labels to Git. |
| FIRESENSE | Official Zenodo deposit by Grammalidis, Dimitropoulos and Cetin, DOI `10.5281/zenodo.836749`, explicitly identifies CC BY 4.0 [6]. | Cite the deposit/authors and license, record modified subsets, verify source files and intended use. The project treats it as a controlled academic validation source, not an unrestricted redistribution clearance. |
| VisiFire | Bilkent University publishes research sample videos [7]; a blanket license for all videos was not established from the source page. Public availability alone is not an open license. | Use only if terms or written permission cover our exact academic evaluation and defense use. No redistribution while unresolved; exclude from tests if authorization cannot be established. |

### Models and runtime

| Candidate | License evidence and ethical consequence | Project decision |
|---|---|---|
| Ultralytics YOLO (including Fire fine-tuned checkpoints) | Ultralytics describes AGPL-3.0 and Enterprise licensing routes [8]; the inspected `rabahdev/fire-smoke-yolov8n` model card explicitly identifies AGPL-3.0 and D-Fire fine-tuning [9]. Using, modifying, serving or distributing this software/model may trigger obligations depending on actual use and terms. | Treat as a controlled comparison candidate, not a permissively licensed release default. Confirm obligations and checkpoint lineage before use/distribution. A D-Fire-trained checkpoint is not a zero-shot independent D-Fire evaluation; investigate scene overlap. |
| DEIM-D-FINE-S (COCO-only) | The official DEIM repository lists COCO-trained variants and publishes an Apache-2.0 LICENSE [10]. D-FINE maintainers clarify Apache-2.0 for source and COCO-only weights, unlike Objects365-derived weights [11]. A COCO-only D-FINE checkpoint and DEIM variant need exact identity/provenance verification; the name alone is insufficient. | Prefer the verified COCO-only, Apache-2.0 lineage as the permissive candidate; avoid Objects365-derived checkpoints for this path. Preserve license/NOTICE and modification notices as applicable; verify the exact DEIM/D-FINE artifact, training data obligations and license before release. Selection also depends on empirical Fire evaluation, not licensing alone. |
| ONNX Runtime | The runtime repository identifies MIT terms [12]; the exported model retains its own upstream licensing and dataset/checkpoint obligations. | Prefer the MIT-licensed runtime for local inference if compatible with the model validated in #99; retain the applicable copyright/license notices. ONNX conversion does not remove upstream obligations. |

### Required manifest before final model/dataset lock

| Field | Required record |
|---|---|
| Artifact identity | Name, upstream owner/authors, source URL, version/release/commit, file name and checksum |
| Provenance | Training data/pretraining lineage, source images/videos, annotation origin, split and duplicate/scene checks |
| Terms | Verified license text and version, applicable restrictions, attribution/NOTICE, permission evidence where needed |
| Use and distribution | Academic benchmark, fine-tuning, on-device demo, report images, deployment and redistribution evaluated separately |
| Decision | Approved, restricted, or excluded; reviewer/date and reason; record alternatives for unresolved artifacts |

Keep only textual provenance and permitted references in Git; store authorized media and weights in the approved team Drive/location. Reassess obligations if the project becomes public or commercial. The dataset research draft [#117](https://github.com/AIU-SoftWave/graduation-draft/pull/117) is not an artifact-level frozen manifest. Confirm the exact checkpoint source, license, version/hash, training-data lineage and permitted redistribution in #98/#99; the accepted architecture does not select or clear any checkpoint. Final license review must be reconciled with the AI benchmark and final E2E report; do not present provisional candidate terms as license clearance.

## References

1. ACM, *ACM Code of Ethics and Professional Conduct* (2018), principles 1.1–1.7 and 2.1–2.9. [Official code booklet](https://www.acm.org/binaries/content/assets/about/acm-code-of-ethics-booklet.pdf).
2. IEEE Computer Society / ACM, *Software Engineering Code of Ethics and Professional Practice* (v5.2). [Official code](https://www.computer.org/education/code-of-ethics).
3. GAIA Solutions on Demand, *D-Fire Dataset*, original repository, source/attribution notes and CC0 1.0 dedication. [Repository](https://github.com/gaia-solutions-on-demand/DFireDataset); [official license](https://github.com/gaia-solutions-on-demand/DFireDataset/blob/master/LICENSE).
4. M. Wang, P. Yue, L. Jiang, D. Yu, T. Tuo and J. Li, *An open flame and smoke detection dataset for deep learning in remote sensing based fire detection*, Geo-spatial Information Science 28(2), 511–526 (2025; published online 2024). [Paper](https://doi.org/10.1080/10095020.2024.2347922); [authors' repository](https://github.com/openrsgis/FASDD); [dataset DOI](https://doi.org/10.57760/sciencedb.j00104.00103).
5. FASDD-CV mirror, dataset license metadata. [Dataset card](https://huggingface.co/datasets/seawsurf/fire_smoke_dataset_fasdd_cv); [CC BY 4.0 terms](https://creativecommons.org/licenses/by/4.0/).
6. N. Grammalidis, K. Dimitropoulos and E. Cetin, *FIRESENSE database of videos for flame and smoke detection* (2017). [Zenodo record and license](https://zenodo.org/records/836749).
7. Bilkent University, *VisiFire* research video samples. [Original project page](https://kilyos.ee.bilkent.edu.tr/~signal/VisiFire/).
8. Ultralytics, licensing options and model terms. [Official licensing page](https://www.ultralytics.com/license); [AGPL-3.0 text](https://www.gnu.org/licenses/agpl-3.0.html).
9. rabahdev, *fire-smoke-yolov8n*, model card and training data/license. [Hugging Face model card](https://huggingface.co/rabahdev/fire-smoke-yolov8n).
10. Intellindust AI Lab, *DEIM: DETR with Improved Matching for Fast Convergence*, official repository and model zoo. [Repository](https://github.com/Intellindust-AI-Lab/DEIM); [official Apache-2.0 license](https://github.com/Intellindust-AI-Lab/DEIM/blob/main/LICENSE).
11. D-FINE maintainers, checkpoint/source licensing clarification (COCO-only versus Objects365 lineage). [Maintainer discussion #357](https://github.com/Peterande/D-FINE/issues/357); [Apache-2.0 terms](https://www.apache.org/licenses/LICENSE-2.0).
12. Microsoft, *ONNX Runtime*, MIT license. [Official license](https://github.com/microsoft/onnxruntime/blob/main/LICENSE).

Source terms reviewed 26 December 2026; re-check at artifact lock and report submission.
