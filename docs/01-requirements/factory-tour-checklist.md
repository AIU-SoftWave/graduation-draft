# Factory Tour — Requirements Sign-Off & Site Discovery Checklist

[← Requirements Hub](./README.md) | [MVP Requirements](./requirements.md) | [Team Playbook](../05-team-and-workflow/team-playbook.md)

Use this checklist during the factory tour so **all 6 engineers** leave with:
1. **Approved MVP scope** from the factory stakeholder, and
2. **Concrete technical answers** to close Blocking Open Items `#1`–`#9` (`ADR-001`–`ADR-006`) and start Sprint 1 immediately.

---

## 1. Tour Role Split (6 People → 3 Focused Pairs)

Do not crowd one person with random questions. Split into 3 pairs on site and sync for 15 minutes right after leaving:

| Pair | Focus | Who You Talk To | What You Bring Back |
|---|---|---|---|
| **Pair 1 — Operations & Safety (2)** | Scope sign-off, hazard definitions, shifts/crews, alert expectations | Safety Manager / Floor Supervisor | Part A sign-off + exact definitions of restricted zones, housekeeping hazards, fire false-positive sources, and shift schedules (`Open #1, #2, #3, #5`) |
| **Pair 2 — IT, CCTV & Compute (2)** | Existing cameras, NVR/VMS, RTSP streams, LAN/internet, on-site PC/GPU | Factory IT / Security Admin | Part B IT audit + exact camera count, codec/resolution/FPS, RTSP access method, and available compute (`Open #6, #8, #9`) |
| **Pair 3 — Site Zones & Privacy (2)** | Physical camera angles, lighting/glare, floor hazards, footage/privacy rules | Security Lead / Facility Manager | Part C camera-zone inventory + privacy/video recording permissions + sample test clip approval (`Open #4, #7`) |

---

## 2. Part A — MVP Scope & Guardrails Sign-Off (Pair 1)

Walk through each point with the factory stakeholder and confirm `[x]` or note requested changes:

- [ ] **No new hardware:** System runs strictly on existing factory cameras — zero new cameras, thermal sensors, or worker RFID/BLE tags (`MVP-C01`, `MVP-C02`).
- [ ] **4 MVP services confirmed in priority order:**
  1. [ ] **Fire detection** (visual RGB fire — validated **first** because of false-positive risk)
  2. [ ] **Access control** (unauthorized presence in restricted zones — non-biometric, no face recognition)
  3. [ ] **Housekeeping** (blocked walkways/exits, spills, clutter)
  4. [ ] **Risk Quantification Dashboard** (risk breakdown by zone, shift, and crew)
- [ ] **Human-in-the-loop only:** Alerts are **view-only**; the system never locks doors, shuts down machines, or requires in-app confirm/dismiss clicks (`MVP-C03`, `MVP-C12`).
- [ ] **Evidence format:** Each alert includes **1 JPEG snapshot** only — no live or replay video player in MVP (`MVP-C13`, `Open #4`).
- [ ] **Configuration:** Factory IT edits cameras, zone polygons, rules, and shift schedules directly on the trusted factory LAN without RBAC/approval workflows (`MVP-C14`, `Open #6`).
- [ ] **Descoping rule accepted:** If any single detection service fails accuracy/false-alert thresholds under real camera lighting, it is documented and descoped without blocking the rest of the platform (`MVP-C07`).

**Stakeholder feedback / scope changes noted on site:**
- `Notes:` 

---

## 3. Part B — Blocking Technical Questions (`Open #1`–`#9`)

### Pair 1 — Hazards, Alerts & Shifts
1. **Access Control (`Open #1` → `ADR-005`):**
   - Which specific rooms, gates, or machine perimeters are restricted?
   - Is a zone restricted **24/7** or only during specific hours/shifts?
   - How many seconds of dwell time distinguish a real violation from someone walking past (`e.g., 3s / 5s / 10s`)?
   - *Answer:* 
2. **Housekeeping (`FR-26`):**
   - What are the top 2–3 real housekeeping violations on this floor (e.g., pallets blocking yellow walkways/fire exits, liquid/oil spills, boxes in aisles)?
   - How long must an obstruction stay before it is a violation vs. normal loading (`e.g., 30s / 2 min / 5 min`)?
   - *Answer:* 
3. **Fire & False-Positive Sources (`Open #3` → `ADR-004`):**
   - Are there welding stations, furnaces, orange hi-vis vests, reflective metal glare, steam, or sunlight beams in the monitored cameras?
   - What false-alert rate would make supervisors ignore the system (e.g., `> 1 false alert/day`)?
   - *Answer:* 
4. **Latency & Shifts (`Open #2`, `Open #5` → `ADR-003`, `ADR-006`):**
   - Is `≤ 5 seconds` from event to supervisor screen acceptable for fire & access alerts?
   - How many shifts run per day, what are their exact times, and how are crews mapped to zones (static schedule, weekly Excel sheet, or rotating)?
   - *Answer:* 

### Pair 2 — Existing CCTV, Network & Compute
5. **Camera System & RTSP Access (`Open #9` → `ADR-001`):**
   - Camera brand/model and NVR/VMS software (e.g., Hikvision, Dahua, Axis, Uniview): `__________`
   - Total cameras on site vs. **how many cameras for the pilot** (target `2–6` representative feeds): `__________`
   - Can the NVR/cameras expose **RTSP sub-streams** (`720p`/`1080p` @ `10–15 FPS`, H.264)? Are credentials available to IT?
   - *Answer:* 
6. **Compute & Deployment (`Open #8` → `ADR-001`, `ADR-006`):**
   - Does the factory have an on-premise server/PC in the control room (CPU/RAM/GPU specs)? Or do we bring our own edge box/laptop for validation?
   - Is the camera network air-gapped (LAN only) or does it have outbound internet? What happens if internet drops?
   - *Answer:* 
7. **IT Configuration (`Open #6` → `ADR-003`):**
   - Who will actually touch camera/zone/shift settings during validation (IT admin vs. safety supervisor)?
   - *Answer:* 

### Pair 3 — Privacy, Evidence & Validation Footage
8. **Privacy & Data Rules (`Open #4`, `Open #7` → `ADR-002`):**
   - Must all video and snapshots stay strictly on-premise (no cloud upload)?
   - Are workers visible in snapshots okay without face-blurring, or is blurring/anonymization required?
   - How long should events and snapshots be retained (`e.g., 7 / 30 / 90 days`)?
   - *Answer:* 
9. **Sample Footage for Research & Testing (`A-03`):**
   - Can IT export **10–30 minutes of anonymized/approved MP4 footage** from 2–3 pilot cameras (day + night/shift lighting, normal operations + staged safe housekeeping/access tests — **never real fire**) so our AI squad can measure real false-positive rates?
   - *Answer:* 

---

## 4. Part C — Pilot Camera & Zone Inventory (Pair 3)

Fill one row per candidate pilot camera:

| Cam ID | Physical Location | Lighting / Glare / Obstructions | Mounted Height & Angle | Target Service(s) (`Fire` / `Access` / `Housekeeping`) | RTSP Sub-stream Verified? |
|---|---|---|---|---|---|
| `cam-01` | | | | | [ ] Yes / [ ] No |
| `cam-02` | | | | | [ ] Yes / [ ] No |
| `cam-03` | | | | | [ ] Yes / [ ] No |
| `cam-04` | | | | | [ ] Yes / [ ] No |

---

## 5. Part D — Within 48 Hours After the Tour

1. **Same evening (30-min team debrief):** Consolidate all 3 tour pairs' notes into a PR updating [`requirements.md`](./requirements.md) and locking [`roster.md`](../05-team-and-workflow/roster.md) (assign the 2 flexible teams — 3 AI + 3 Software — plus Tech Lead + Factory Liaison).
2. **Upload approved sample clips** (if granted) to the team's shared **Google Drive** (`04-datasets-and-footage/`) — never commit video files to Git.
3. **Kick off Sprint 0 ADRs & Research Issues:** Both teams take ownership of their blocking ADRs (`ADR-001`–`ADR-006`) and Fire-first baseline study so Sprint 1 coding starts on locked contracts.
