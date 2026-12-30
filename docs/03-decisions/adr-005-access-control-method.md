[← Decisions Hub](./README.md) | [Access Control Research](../04-research/02-access-control/README.md)

# ADR-005: Access Control Unauthorized-Presence Detection Method

| Field | Value |
|---|---|
| **Status** | Proposed |
| **Linked BRD Items** | `Open #1` (Unauthorized-presence method), `FR-04`, `BR-07`, `MVP-C02` |
| **Research Input** | [`docs/04-research/02-access-control/`](../04-research/02-access-control/README.md) |

## 1. Context
`FR-04` defines unauthorized presence as *"a person who is not one of the workers assigned to that section"*, while `MVP-C02` strictly prohibits face recognition and RFID/UWB/BLE/GPS tags. We must lock a camera-only, non-biometric detection method for the MVP.

## 2. Options Considered
| Option | How It Works | Pros | Cons |
|---|---|---|---|
| **A. Restricted Polygon Zone + Dwell** *(Proposed Default)* | Any tracked person (`ByteTrack`) remaining inside a configured restricted polygon for ≥ `T` seconds triggers `access` | Simple, config-driven (`BR-07`), high reliability, zero biometrics | Cannot distinguish authorized vs. unauthorized inside an active shared zone without schedule |
| **B. Restricted Zone + Schedule Window** | Same as A, active only outside authorized shift/operating hours | Handles after-hours / closed-bay enforcement cleanly | Requires schedule config |
| **C. Zone + Vest/Uniform Colour** | Person inside zone without expected section vest colour | Distinguishes section crews visually | Sensitive to lighting/occlusion and requires factory-specific uniform policy |

## 3. Proposed Decision (Pending Team Sign-Off)
- Adopt **Option A** (Restricted polygon zone + dwell/debounce filter) as the core MVP rule, optionally parameterized by active time window (Option B) via `IRuleConfig`.

## 4. Impacted Artifacts
- [ ] [`docs/01-requirements/requirements.md`](../01-requirements/requirements.md) (close Open #1)
- [ ] [`docs/02-architecture/interfaces.md`](../02-architecture/interfaces.md) (`IRuleEvaluator` / `AccessRule` & `IRuleConfig` parameters)
