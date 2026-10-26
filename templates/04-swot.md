# 4. SWOT Analysis

## 4.1 SWOT Matrix

| **Strengths (internal)** | **Weaknesses (internal)** |
|--------------------------|---------------------------|
| S1. {{e.g., works with existing CCTV — no hardware CAPEX}} | W1. {{e.g., no labeled dataset for the target environment — model work starts from zero}} |
| S2. {{e.g., mixed AI + software team; full-stack capability (ASP.NET Core, FastAPI, Next.js)}} | W2. {{e.g., 6 part-time students, fixed graduation deadline}} |
| S3. {{e.g., Arabic-first, priced for the local market}} | W3. {{e.g., hard detection classes (e.g., work at height) may not reach acceptable accuracy}} |
| S4. {{e.g., human-in-the-loop design — lower liability than fully automated systems}} | W4. {{e.g., no real factory pilot access yet}} |

| **Opportunities (external)** | **Threats (external)** |
|------------------------------|------------------------|
| O1. {{e.g., rising enforcement/awareness of industrial safety regs}} | T1. {{e.g., international competitors entering the market with mature products}} |
| O2. {{e.g., most factories already have CCTV installed}} | T2. {{e.g., cheap generic object-detection APIs erode our technical edge}} |
| O3. {{e.g., open-source CV models (YOLO, etc.) matured — fast prototype path}} | T3. {{e.g., client data-privacy objections block camera access}} |
| O4. {{e.g., safety-monitoring AI market growing (cite §2.2 stat)}} | T4. {{e.g., graduation timeline too short for real-world validation}} |

<!-- Rules:
- S/W = things about US (the team + product). O/T = things in the WORLD.
- Each cell ≥ 3 items, each item one concrete sentence, no vague words ("innovative", "modern").
- Every threat should be traceable to the BRD risk table or market section.
-->

## 4.2 TOWS Strategies (SWOT → decisions)

| | Opportunities (O1–O4) | Threats (T1–T4) |
|---|---|---|
| **Strengths (S1–S4)** | **SO (attack):** {{e.g., O2 + S1 → market a "zero new hardware" deployment pitch to CCTV-equipped factories}} | **ST (defend):** {{e.g., T2 + S4 → compete on workflow + human approval, not raw model accuracy}} |
| **Weaknesses (W1–W4)** | **WO (fix):** {{e.g., O3 + W1 → use public/open datasets to pre-train before collecting our own}} | **WT (survive):** {{e.g., T4 + W3 → cut work-at-height from the demo scope; demo the 3 achievable categories}} |

<!-- Rule: at least one strategy per quadrant. Each strategy names item codes (e.g., "S2 + O1") so it visibly derives from the matrix — this is what graders look for. -->

## 4.3 SWOT → Scope Decisions (optional, high impact)

| Decision driven by SWOT | Derived from | Where it lands |
|-------------------------|--------------|----------------|
| {{e.g., flagship scope is PPE + zone intrusion, not work at height}} | W3 + T4 | Clear Idea §1.5 |
| {{...}} | {{...}} | {{...}} |

---

### Section checklist (verify before submission)

- [ ] 2×2 matrix present, ≥3 items per quadrant
- [ ] S/W are internal, O/T are external — nothing misfiled
- [ ] TOWS table present with all 4 quadrants (SO, ST, WO, WT)
- [ ] Each TOWS cell cites item codes (S1+O2 style)
- [ ] Threats are consistent with the risk table in Analysis §3.10
- [ ] It is in the table of contents of the main document
- [ ] Total length: 1–1.5 pages
