# Computer Vision Safety Monitoring — What Can Be Monitored
### Broad overview of modules / use cases offered by viAct, Voxel, and Protex AI

All three companies plug into a site's **existing security cameras** and use AI to automatically watch for the situations listed below — no manual CCTV-watching required.
- **viAct** — widest net: 200+ modules plus its own hardware/IoT/wearables ecosystem.
- **Voxel** — tighter, safety/ops-focused set with heavy emphasis on accuracy claims (95%+, trained on 5B+ hours of footage).
- **Protex AI** — configurable "Rules Engine" approach (customer-defined zones/policies on top of pre-trained models), strong analytics/reporting layer, on-edge processing.

Grouped by monitoring category:

---

## 1. PPE (Personal Protective Equipment) Compliance
What's detected: missing or improper hard hats, safety vests/hi-vis, gloves, masks, goggles, ear protection, safety boots, bump caps — including zone-specific rules (e.g., only alert if PPE is required in that area).
- **viAct** — PPE Detection module (helmets, vests, gloves, masks, footwear)
- **Voxel** — PPE detection (hard hats, hi-vis vests, bump caps), reports 95%+ accuracy, even flags unusual PPE variants
- **Protex AI** — PPE non-compliance detection with a configurable Rules Engine for zone-specific requirements; generates compliance trend reports

## 2. Vehicle & Equipment Safety
What's detected: forklift/vehicle speeding, tailgating, no-stops at intersections, blind-spot/pedestrian proximity, unsafe reversing, illegal parking, collision risk between vehicles/machinery and workers.
- **viAct** — Vehicle Control module, viMAC (in-cabin anti-collision device), dump truck/heavy machinery tracking
- **Voxel** — Forklift & Vehicle Safety module (speeding, unsafe stops, pedestrian proximity, tailgating)
- **Protex AI** — Forklift & Machinery Operation module (speeding, unsafe turning, operating too close to workers/unsafe areas), forklift-pedestrian conflict detection

## 3. Danger / Restricted Zone Enforcement
What's detected: unauthorized entry into exclusion zones around excavators, cranes, piling rigs, concrete mixers, electrical/utility infrastructure, crane swing radius, chemical storage — including detection of missing/removed barricades.
- **viAct** — Danger Zone Alert, Missing Barricade Detection, Red Zone Management
- **Voxel** — Area Controls (hazardous-zone entry, suspended-load proximity, pedestrian-zone violations)
- **Protex AI** — Restricted Area Violation detection; zones can be scheduled to auto-open/close (e.g., open during maintenance windows)

## 4. Work at Height & Fall Protection
What's detected: missing harness/lanyard use, unsafe scaffold access, workers near unprotected edges, rooftop/elevated platform risks.
- **viAct** — Work at Height Safety module
- **Voxel** — Not a dedicated module (falls under general area/ergonomic risk detection)
- **Protex AI** — Not offered as a distinct module

## 5. Confined Space Monitoring
What's detected: headcount tracking, worker duration inside manholes, tunnels, underground chambers/vessels; unauthorized entry.
- **viAct** — Confined Space Monitoring module
- **Voxel** — Not offered as a distinct module
- **Protex AI** — Not offered as a distinct module

## 6. Ergonomics / Musculoskeletal Risk
What's detected: improper lifting, bending, overreaching, and posture in the trunk, neck, upper/lower arms, upper/lower legs.
- **viAct** — Ergonomics Assessment module
- **Voxel** — Ergonomics module — trained on 5B+ hours of industrial footage, tracks 6 body regions
- **Protex AI** — Unsafe Materials Handling detection (incorrect lifting, carrying, stacking); ranked highly for ergonomics in the Verdantix Smart Innovators report

## 7. Behavioural / Unsafe Act Detection
What's detected: running, phone use while working, smoking in restricted areas, task-pressure-driven risk-taking, general unsafe acts.
- **viAct** — Behavioural Safety module
- **Voxel** — Captured indirectly through PPE/area/vehicle event detection (no standalone "behaviour" module)
- **Protex AI** — Behavioral safety flagged as a strength area; unsafe acts detected via the Rules Engine rather than a single named module

## 8. Fire, Smoke & Explosion Detection
What's detected: early flame/smoke signatures, heat distortion near flammable surfaces, welding sparks, embers — including thermal camera integration.
- **viAct** — Fire, Smoke & Wildfire Detection module
- **Voxel** — Not offered
- **Protex AI** — Not offered as a distinct module (fire-exit obstruction is covered — see Housekeeping row)

## 9. Housekeeping & Site Conditions
What's detected: clutter, poor material/waste storage, blocked exits/aisles, spills and slip/trip hazards.
- **viAct** — Housekeeping Assessment module
- **Voxel** — Area Controls (spills, blocked exits/aisles, unsafe traffic patterns)
- **Protex AI** — Obstruction in Fire Exits/Safety Routes, Spillage & Slip Hazard detection, clearway obstruction monitoring

## 10. Suspended Load / Lifting Operations
What's detected: workers present beneath active crane lifts or hoisting operations.
- **viAct** — Worker Under Suspended Load detection, viHOI (hoist/crane monitoring device)
- **Voxel** — Suspended-load proximity (part of Area Controls)
- **Protex AI** — Not offered as a distinct module

## 11. Environmental / ESG Monitoring
What's detected: carbon footprint estimation, waste management, water pollution/discharge, air quality — supporting ESG (Environmental, Social & Governance) reporting.
- **viAct** — Environmental modules (carbon, waste, water)
- **Voxel** — Not offered
- **Protex AI** — Not offered

## 12. Productivity & Operations Monitoring
What's detected: worker headcount/productivity, dump truck cycles, excavation progress, door activity, asset utilization, process/workflow compliance, damage attribution, loss prevention (theft/spoilage).
- **viAct** — Productivity modules (worker counting, dump truck management, excavation tracking)
- **Voxel** — Operations solution (SOP compliance, damage documentation, loss prevention, workflow efficiency)
- **Protex AI** — Occupancy/activity pattern tracking to spot underused space and congestion for layout/rebalancing decisions

## 13. Worker Location, Health & Lone-Worker Monitoring
What's detected: GPS location, fall/motionless detection, fatigue indicators, vital signs, gas exposure, distress signals — mainly via wearables rather than cameras.
- **viAct** — viWEAR (smart helmet, smart watch), worker tags
- **Voxel** — Not offered (camera-only, no wearables)
- **Protex AI** — Not offered (camera-only, no wearables)

## 14. Access Control & Site Security
What's detected: unauthorized entry via RFID (radio ID cards), BLE (Bluetooth proximity), facial recognition; automated lock/unlock tied to active work permits.
- **viAct** — Access Control System, Smart Lock, Permit to Work (PTW) integration
- **Voxel** — Not offered
- **Protex AI** — Not offered as a distinct hardware module (covered indirectly via Restricted Area Violation detection)

## 15. Environmental Sensing (Non-Video IoT)
What's detected: gas leaks, air quality, temperature/humidity/wind (weather stations), fleet vehicle location/behavior/maintenance.
- **viAct** — Gas Leak Detector, Weather Station, Fleet Tracking System
- **Voxel** — Not offered (camera-only platform)
- **Protex AI** — Not offered (camera-only platform)

## 16. Risk Quantification & Reporting
What's outputted: near-miss/incident trend dashboards, safety scorecards (merging metrics like TRIR/DART/LTI — standard injury-rate benchmarks), audit-ready compliance evidence, insurance/liability risk documentation.
- **viAct** — viHUB dashboards, Safety Score, site-wise scorecards
- **Voxel** — Executive reporting, Risk Management solution (audit/insurance-ready evidence)
- **Protex AI** — Heatmaps, trend analytics, predictive risk insight, natural-language querying; integrates into external EHS/WMS/LMS/MES/BI systems (Intelex, EcoOnline, etc.)

## 17. Conversational / Agentic AI Layer
What's offered: chatbot-style AI that interprets alerts, answers safety questions, drafts reports, and recommends corrective actions.
- **viAct** — viGENT (300+ AI agents)
- **Voxel** — Not offered
- **Protex AI** — Natural-language querying of safety data (asking questions of the platform), automated root-cause pattern clustering and drafted corrective-action recommendations

---

## Quick Takeaway
- **Shared strength (all three do this well):** PPE detection, vehicle/forklift safety, restricted-zone monitoring, ergonomics/unsafe handling, spill/housekeeping-type area risks, dashboard/trend reporting.
- **viAct-only:** work-at-height, confined space, fire/smoke, environmental/ESG, wearables, IoT sensors (gas/weather/locks/fleet), access control, agentic AI chatbot, drone/LiDAR/robot hardware.
- **Voxel differentiators:** not extra *modules* so much as deeper accuracy claims (95%+, trained on 5B+ hours of footage), a clean three-persona framing (Safety / Operations / Risk Management), and privacy/compliance certifications (SOC 2, ISO 27001, GDPR) marketed as a core feature.
- **Protex AI differentiators:** a configurable, no-data-science-needed Rules Engine for defining custom zones/policies per site, on-edge processing (video never leaves site), sub-2-second alert latency, and the deepest third-party EHS-system integrations (Intelex, EcoOnline, WMS, LMS, MES, BI tools) of the three.
