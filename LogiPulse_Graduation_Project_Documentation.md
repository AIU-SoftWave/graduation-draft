# LogiPulse

### An AI-Powered Industrial Logistics and Supply Chain Management Platform for Factories and Businesses

with Integrated Machinery Maintenance, Regulatory Compliance, and Insurance Risk Modules

Graduation Project Documentation

Version 2.0 — July 2026

Team Members: ____________________________

Supervisor: ____________________________

Faculty / Department: ____________________________

## Abstract

Logistics is the circulatory system of every factory and product-based business: raw materials must arrive on time, warehouses must hold the right stock in the right quantities, and finished goods must reach customers through efficient distribution routes. Yet despite modern ERP and warehouse systems, a large share of supply chain organizations still lack real-time coordination because their data lives in silos and their decisions lag behind events. The cost of this gap is enormous — industry research indicates that embedding AI in supply chain operations can reduce logistics costs by roughly 5–20%, cut inventory holding by up to 30%, and reduce demand forecasting errors by as much as 50%, while modern route optimization alone typically cuts transportation costs by 10–20%. Small and medium factories and distributors, especially in emerging markets, cannot afford the enterprise platforms (SAP, Oracle, Blue Yonder, Kinaxis) that deliver these gains, so they continue to plan with spreadsheets, phone calls, and intuition.

LogiPulse is a unified, web-based logistics intelligence platform built around this gap. Its core is an end-to-end logistics engine covering the three flows of an industrial supply chain: inbound (procurement and supplier management), internal (warehouse and inventory control), and outbound (order fulfillment, fleet management, and delivery routing). On top of this operational core sit three AI services: (1) a demand forecasting engine using machine learning models (XGBoost, LSTM, and statistical baselines) trained on public retail/supply-chain benchmark datasets; (2) an inventory optimization service that converts forecasts into concrete reorder points, safety stock levels, and purchase suggestions; and (3) a delivery route optimization service that solves the Vehicle Routing Problem using Google OR-Tools and real road networks (OpenStreetMap/OSRM), benchmarked against classical heuristics on standard Solomon VRP instances.

Because a factory's logistics cannot be separated from the health of its machines or its legal obligations, the platform includes supporting modules for machinery maintenance (machine status and predicted part failures automatically feed spare-part logistics), regulatory compliance (shipping documents, safety inspections, and audit trails), and insurance risk (a data-driven risk score covering warehouse, fleet, and cargo exposure). The expected outcome is a working end-to-end prototype demonstrating that accessible open-source technology can deliver enterprise-grade logistics intelligence to the businesses that need it most.

*Keywords: Logistics, Supply Chain Management, Demand Forecasting, Inventory Optimization, Vehicle Routing Problem, Machine Learning, Warehouse Management, Fleet Management, Compliance, Insurance Risk.*

## 1. Introduction

### 1.1 Background

Every manufacturing business runs on three physical flows: materials flowing in from suppliers, inventory flowing through warehouses and production, and finished products flowing out to customers. Managing these flows — logistics — determines whether the business is profitable. Hold too much inventory and capital is frozen on shelves; hold too little and production stops or customers are lost. Route delivery trucks poorly and fuel, driver hours, and delivery promises are wasted. Choose unreliable suppliers and every downstream plan collapses.

The last few years have transformed how leading companies manage these flows. Artificial intelligence has moved from experiment to operational backbone: AI now powers real-time demand forecasting, dynamic delivery routing, and self-correcting inventory decisions across modern supply chains. The measurable results are well documented: reinforcement-learning and modern optimization approaches to routing consistently outperform classical heuristics such as Clarke-Wright savings and nearest-neighbor, typically delivering 8–15% transportation cost reductions; AI demand sensing achieves markedly better short-term forecast accuracy than manual planning; and companies that integrated predictive AI into planning have reduced forecasting errors by double-digit percentages, directly improving order accuracy and inventory balance.

### 1.2 The Gap and the Motivation

These capabilities, however, are concentrated at the top of the market. Enterprise AI supply chain platforms cost from roughly \$100,000 to over \$1,000,000 annually and are engineered for multinational networks. Meanwhile, surveys report that a large majority of supply chain leaders — around 72% according to Gartner-cited industry research — still lack real-time coordination because of data silos and delayed decisions, and the situation is far worse in small and medium factories, distributors, and trading businesses in Egypt and the MENA region, where logistics is still largely managed with spreadsheets, WhatsApp messages, and paper delivery notes.

This is precisely the kind of gap a graduation project can attack credibly: the underlying science (time-series forecasting, inventory theory, vehicle routing) is mature and well published; the required building blocks (Python ML stack, Google OR-Tools, OpenStreetMap routing, open benchmark datasets) are free and open source; and the target users are real and local. The project is therefore technically deep, academically defensible, and commercially plausible at the same time.

### 1.3 Project Vision

LogiPulse aims to be the logistics brain of a factory or distribution business. A logistics manager opens one dashboard and sees: what customer demand will look like over the coming weeks, which items must be reordered today and in what quantities, which suppliers are drifting into unreliability, how today's delivery routes should be driven and in what sequence, which trucks and warehouses are overloaded, and which shipping documents, inspections, or insurance renewals are due. Every recommendation is explainable — the system shows why it forecast a demand spike or why it routed a truck a particular way — and every event feeds the others: a demand spike raises reorder suggestions, a machine breakdown reprioritizes spare-part procurement, and disciplined operations improve the company's computed insurance risk profile.

## 2. Problem Statement

Small and medium factories and product businesses lack an integrated, affordable system for planning and executing their logistics. This produces five concrete, recurring problems:

1.  Blind demand planning: purchasing and production quantities are decided by intuition or simple averages, causing simultaneous overstock of slow items (frozen capital, expiry, storage cost) and stock-outs of fast items (lost sales, stopped production lines).

2.  Chaotic inventory control: stock records are inaccurate, reorder timing is reactive, and safety stocks are guesses, so warehouses are simultaneously full and unable to serve demand.

3.  Inefficient distribution: delivery routes are planned manually by drivers or dispatchers, wasting fuel and vehicle capacity, producing unreliable delivery times, and making it impossible to promise customers accurate ETAs.

4.  Unmanaged supplier risk: supplier delays and quality failures are discovered only when they happen; there is no systematic scoring of supplier reliability, price stability, or lead-time performance to inform sourcing decisions.

5.  Disconnected operational context: logistics decisions ignore machinery condition (a failing machine changes spare-part and production logistics), regulatory obligations (transport documents, safety inspections), and insurance exposure (cargo, fleet, warehouse) — because these live in separate systems or on paper.

The research question of this project is: can a single web-based platform, powered by machine learning forecasting and combinatorial route optimization and built entirely with open-source technology, measurably improve demand planning accuracy, inventory efficiency, and distribution cost for a small industrial business — and can this be demonstrated end-to-end using public benchmark data?

## 3. Objectives and Scope

### 3.1 Objectives

1.  Design and implement a full-stack web platform (LogiPulse) with role-based access for logistics managers, warehouse staff, procurement officers, dispatchers/drivers, and administrators.

2.  Implement the operational logistics core: product and warehouse management, stock movements with full traceability, purchase orders and supplier records, customer orders, and delivery/shipment lifecycle.

3.  Develop and evaluate demand forecasting models (statistical baselines, XGBoost, LSTM) on public benchmark datasets, and serve the best model through an API that produces per-item, per-period forecasts with confidence intervals.

4.  Implement inventory optimization: convert forecasts and supplier lead times into reorder points, safety stock levels, Economic Order Quantities, and automatic purchase suggestions.

5.  Implement delivery route optimization: solve capacitated VRP with time windows using Google OR-Tools over real road distances (OpenStreetMap/OSRM), and benchmark solution quality against classical heuristics on Solomon instances.

6.  Build a supplier analytics service that scores suppliers on delivery reliability, lead-time variance, price stability, and quality returns.

7.  Implement the supporting modules: machinery maintenance status linked to spare-part logistics; compliance calendar with document management and audit trail; and an insurance risk score covering warehouse, fleet, and cargo exposure.

8.  Deliver analytics dashboards with logistics KPIs: forecast accuracy (MAPE), inventory turnover, stock-out rate, order fill rate, on-time delivery rate, cost per delivery, and fleet utilization.

### 3.2 Scope

**In scope:** a working web application centered on the logistics modules above; ML forecasting and OR-Tools routing served through APIs; a business-data simulator that generates realistic orders, deliveries, and stock movements for live demonstration; interactive map-based route visualization; dashboards; notifications; and full technical documentation.

**Out of scope:** live deployment inside a real company; GPS hardware tracking of real trucks (simulated positions are used); customs/legal advice (the compliance module tracks obligations defined by the business); and actual insurance underwriting — the risk score is a decision-support indicator, not an actuarial product.

## 4. Literature Review and Related Work

### 4.1 AI in Logistics and Supply Chain: State of the Art

Industry analysis of 2026 converges on a clear picture: AI in supply chains has moved past hype into targeted, production-proven applications, with the strongest documented ROI in exactly three areas — demand forecasting, route optimization, and anomaly/exception detection. Practitioners emphasize that value comes from specific use cases rather than vague "AI transformation": route optimization, ETA prediction, inventory balancing, and demand sensing. Quantitatively, the literature reports transportation cost reductions of 10–20% from route optimization, inventory reductions up to 30%, procurement cost reductions up to 15%, and forecast error reductions up to 50% when ML replaces manual or naive planning. The newest architectural trend is "agentic" logistics — orchestrated AI agents spanning routing, procurement, and documentation rather than isolated point tools — pioneered on enterprise platforms such as IBM Sterling; this trend validates LogiPulse's central design decision that the forecasting, inventory, routing, and context modules must share one data core and trigger each other automatically.

### 4.2 Existing Commercial Solutions

Enterprise supply chain suites — SAP (IBP/S4), Oracle SCM, Blue Yonder Luminate, Kinaxis, C3 AI — provide cognitive demand planning, inventory balancing, and transportation optimization for global corporations, at annual costs starting around six figures. Specialized tools cover single functions: routing/last-mile platforms (Onfleet, Routific, OptimoRoute), warehouse management systems, freight visibility platforms (project44, FourKites), and forecasting SaaS. For small businesses, generic tools (Excel, basic ERPs like Odoo) provide record-keeping but no intelligence: no ML forecasting, no route optimization, no supplier scoring, and no connection to maintenance, compliance, or insurance context.

| **Solution**                     | **Category**            | **Strengths**                                                          | **Limitations for SMEs**                                 |
|----------------------------------|-------------------------|------------------------------------------------------------------------|----------------------------------------------------------|
| SAP / Oracle SCM                 | Enterprise suite        | Full-spectrum planning & execution                                     | Cost, complexity, consultants required                   |
| Blue Yonder / Kinaxis / C3 AI    | AI planning platforms   | Cognitive forecasting, real-time balancing                             | Enterprise pricing and data requirements                 |
| Routific / OptimoRoute / Onfleet | Route optimization SaaS | Good VRP solving, driver apps                                          | Routing only; no inventory/forecasting/context           |
| Odoo / basic ERPs                | SME ERP                 | Affordable records & workflows                                         | No ML forecasting, no route optimization, weak analytics |
| LogiPulse (this project)         | Integrated SME platform | Forecasting + inventory + routing + suppliers + factory context in one | Prototype scale                                          |

### 4.3 Academic Foundations

**Demand forecasting.** Time-series forecasting for retail and supply chain demand is a mature research field with strong public benchmarks. The M5 competition (Walmart daily sales, ~42,000 hierarchical series) established that gradient-boosted tree models (LightGBM/XGBoost) with engineered calendar, price, and lag features dominate classical statistical methods (ARIMA, exponential smoothing) at scale, while deep sequence models (LSTM, N-BEATS, and more recent transformer architectures) are competitive on long-horizon and intermittent-demand settings. Standard evaluation uses MAPE, WRMSSE, and RMSE against naive and seasonal-naive baselines — a protocol this project adopts directly.

**Inventory optimization.** Classical operations research provides the analytical layer that converts forecasts into decisions: the Economic Order Quantity model, reorder-point logic under lead-time demand uncertainty, and safety stock sizing from forecast error distributions and target service levels. The project implements these models and drives them with ML forecast outputs, which is the standard modern architecture: ML predicts, OR decides.

**Vehicle routing.** The Vehicle Routing Problem and its capacitated, time-window variant (CVRPTW) are canonical NP-hard combinatorial problems. Classical constructive heuristics (Clarke-Wright savings, nearest neighbor) provide fast baselines; metaheuristics (tabu search, guided local search, genetic algorithms) provide strong solutions; and Google OR-Tools packages state-of-practice solvers behind a simple API. The Solomon benchmark instances are the standard test bed for CVRPTW solution quality, enabling objective evaluation of the routing service. Recent industry results confirm that modern optimization consistently beats manual and simple-heuristic routing by 8–15% in transportation cost.

**Supplier evaluation.** Supplier risk scoring in the literature combines delivery performance (on-time-in-full rate), lead-time variance, price volatility, and quality metrics into weighted or ML-learned scores; AI-driven supplier risk monitoring is one of the named production-ready supply chain AI applications in current industry guidance.

### 4.4 Benchmark Datasets

| **Dataset**                        | **Content**                                                                       | **Use in this project**                                                        |
|------------------------------------|-----------------------------------------------------------------------------------|--------------------------------------------------------------------------------|
| M5 Forecasting (Walmart/Kaggle)    | 5 years of daily sales for ~42k item-store series with prices and calendar events | Training and benchmarking demand forecasting models                            |
| DataCo Smart Supply Chain (Kaggle) | 180k orders with shipping modes, delays, customer segments, and delivery outcomes | Order/delivery analytics, late-delivery risk model, demo data                  |
| Solomon VRPTW instances            | Standard benchmark instances for vehicle routing with time windows                | Objective evaluation of the routing service vs. published results              |
| OpenStreetMap + OSRM               | Real road network and travel-time engine                                          | Realistic distance matrices and map visualization for local routes             |
| NASA IMS bearing dataset           | Run-to-failure machine vibration data                                             | Supporting maintenance module: failure prediction feeding spare-part logistics |

## 5. Proposed Solution

LogiPulse is organized as a logistics core surrounded by three AI services and three context modules. The core records reality (products, stock, orders, suppliers, vehicles, deliveries); the AI services convert that reality into decisions (what to buy, how much to hold, how to deliver); the context modules connect logistics to the rest of the business (machines, regulations, insurance).

### 5.1 Logistics Core — Inbound: Procurement & Suppliers

The inbound module manages the supplier catalog (contacts, price lists, contracted lead times), purchase orders through their lifecycle (draft, approved, sent, partially received, closed), and goods receiving with quality acceptance. Every receipt automatically updates the supplier's performance history — actual vs. promised lead time, quantity accuracy, rejection rate — which feeds the supplier scoring service. Purchase suggestions generated by the inventory optimizer arrive here as drafts for one-click approval.

### 5.2 Logistics Core — Internal: Warehouse & Inventory

The warehouse module maintains multi-warehouse, multi-location stock with full movement traceability: receipts, issues to production, transfers, adjustments, and returns, each with user, timestamp, and reason. It supports batch/expiry tracking for perishable materials, cycle counting workflows, and barcode/QR identification of items and locations. Real-time views show stock on hand, reserved, in transit, and projected (based on open orders and forecasts). Slow-moving and dead stock are flagged automatically with capital-frozen estimates.

### 5.3 Logistics Core — Outbound: Orders, Fleet & Delivery

The outbound module manages customer orders, picking and packing, shipment building, and a fleet registry (vehicles with capacities, costs per km, availability; drivers with licenses and schedules). Dispatchers group the day's deliveries and send them to the routing service; the resulting optimized routes appear on an interactive map with stop sequences and ETAs, and can be dispatched to a simple driver view (mobile-friendly web page) with stop-by-stop status updates (delivered, failed, rescheduled). Proof-of-delivery (photo/signature note) closes each stop, and on-time performance feeds the KPI dashboard.

### 5.4 AI Service 1 — Demand Forecasting

The forecasting service produces per-item weekly (and optionally daily) demand forecasts with confidence intervals. The modeling ladder is: (1) baselines — naive, seasonal naive, moving average, exponential smoothing (Holt-Winters); (2) machine learning — XGBoost/LightGBM with lag features, rolling statistics, calendar features (day of week, month, holidays), and price features; (3) deep learning — LSTM sequence models. Models are trained and compared on the M5 benchmark using MAPE/RMSE relative to baselines, then applied to the platform's simulated business data. Forecasts are explainable: the UI shows each item's history, the forecast band, and the top features driving the prediction.

### 5.5 AI Service 2 — Inventory Optimization

This service converts forecasts into concrete replenishment decisions. For each item it computes expected lead-time demand from the forecast and the supplier's actual lead-time distribution, sizes safety stock from forecast error and a configurable target service level, computes the reorder point and an EOQ-based order quantity, and raises a purchase suggestion whenever projected stock crosses the reorder point. The service also runs what-if analysis (e.g., "what happens to stock-outs if we cut safety stock 20%?") and quantifies the working capital impact of its recommendations — directly addressing the documented industry gain of reducing safety stock without increasing stock-outs.

### 5.6 AI Service 3 — Route Optimization

The routing service solves the day's delivery problem as a capacitated VRP with time windows: given orders (locations, weights/volumes, delivery windows), vehicles (capacities, costs, shift lengths), and a real road distance/time matrix from OSRM over OpenStreetMap, it returns minimal-cost route assignments using OR-Tools (guided local search). Solution quality is validated two ways: against classical heuristics (nearest neighbor, Clarke-Wright) implemented by the team, and against published best-known solutions on Solomon benchmark instances. The service also supports dynamic re-optimization: when an order is cancelled or a vehicle breaks down mid-day, remaining stops are re-optimized and routes updated live.

### 5.7 Supplier Intelligence

A scoring service aggregates each supplier's on-time-in-full rate, lead-time variance, price stability, and quality rejections into a transparent 0–100 reliability score with trend indicators. Procurement screens show the score next to every sourcing decision, and the inventory optimizer uses supplier-specific lead-time distributions rather than promised lead times — so an unreliable supplier automatically translates into higher recommended safety stock, making risk visible in money terms.

### 5.8 Context Module A — Machinery & Maintenance Link

Factories' logistics cannot ignore machine health: a failing machine changes both production output (affecting demand fulfillment) and spare-part demand. This module keeps a machine registry with health status and maintenance work orders, and — using models trained on the NASA IMS bearing dataset in a simplified predictive pipeline — demonstrates the flagship cross-module flow: a predicted component failure automatically checks spare-part stock, and if the part is missing, injects a prioritized purchase suggestion sized against the supplier lead time and the predicted failure window.

### 5.9 Context Module B — Compliance & Documentation

Logistics is document-heavy and regulated: delivery notes, transport permits, driver licenses, vehicle inspections, warehouse safety and fire certificates, and (for relevant goods) handling requirements. This module maintains a compliance calendar of recurring obligations with owners, deadlines, and evidence attachments; stores shipment and vehicle documents against the relevant entities; and writes every logistics action to an append-only audit trail from which an audit pack can be exported on demand — the industry-standard definition of audit-readiness.

### 5.10 Context Module C — Insurance & Risk Score

The platform stores the business's insurance policies (warehouse/property, fleet, cargo/goods-in-transit) with coverage, premiums, renewal dates, and claims history, and computes a Logistics Risk Score from live operational data: fleet incident and breakdown history, driver compliance (licenses, inspections), warehouse safety compliance rate, cargo value at risk per route, and stock concentration. The score's transparent breakdown gives management a quantified risk view and produces a data-backed report that a disciplined business could present to insurers when negotiating premiums.

### 5.11 Cross-Module Scenario (Illustrative Flow)

Monday 7:00 — the forecasting service projects a 40% demand spike for Product P-14 over the next three weeks (seasonal pattern plus a promotion flag). The inventory optimizer finds projected stock crossing the reorder point in 6 days, checks Supplier S-3's actual lead-time distribution (9 ± 2 days), and raises an urgent purchase suggestion with quantity and cost. The procurement officer approves it in one click. Wednesday — a packaging machine's health index drops; the maintenance link predicts a belt failure within ~10 days, finds no belt in stock, and injects a prioritized purchase line. Friday — 38 customer orders are dispatched; the routing service assigns them to 3 trucks over real roads, cutting planned distance 17% versus the manual plan, and the dashboard logs on-time delivery at 97%. Every action lands in the audit trail, and the week's discipline nudges the insurance risk score upward. Nothing in this chain required a phone call.

## 6. System Architecture

### 6.1 Layered Architecture

- **Application layer:** a React single-page application with role-specific workspaces (logistics manager, procurement, warehouse, dispatcher, driver view, compliance officer, administrator), interactive map routing (Leaflet + OpenStreetMap), real-time dashboards (WebSocket updates), and PDF export for purchase orders, delivery manifests, audit packs, and insurance reports.

- **Core backend:** Django REST Framework (Python) implementing the logistics core business logic over PostgreSQL, with JWT authentication, role-based access control, and a notification service (in-app + email).

- **AI services layer:** separate Python/FastAPI microservices for forecasting (scikit-learn, XGBoost/LightGBM, TensorFlow/Keras), inventory optimization (NumPy/SciPy analytical models), and routing (Google OR-Tools + OSRM client). Services communicate with the core over REST and publish results back to the platform database.

- **Data layer:** PostgreSQL as the system of record; TimescaleDB extension for time-series (demand history, vehicle position pings, machine sensor streams); object storage for documents and proof-of-delivery images.

- **Simulation layer:** a Python business simulator generating realistic customers, seasonal-plus-noise demand, orders, supplier behavior (stochastic lead times), vehicle movements, and machine degradation — making the entire platform demonstrable live without a real company.

### 6.2 Technology Stack

| **Component**        | **Technology**                                      | **Justification**                                                |
|----------------------|-----------------------------------------------------|------------------------------------------------------------------|
| Frontend             | React + Tailwind + Leaflet + Recharts               | Dashboards and interactive route maps on OpenStreetMap           |
| Backend API          | Django REST Framework (Python)                      | Rapid development; same language as AI services                  |
| Forecasting service  | Python, XGBoost/LightGBM, TensorFlow/Keras, FastAPI | Winning M5-style stack; easy serving                             |
| Routing service      | Google OR-Tools + OSRM (OpenStreetMap)              | State-of-practice VRP solving on real roads, fully open source   |
| Inventory optimizer  | Python (NumPy/SciPy)                                | Classical OR models driven by ML forecasts                       |
| Databases            | PostgreSQL + TimescaleDB                            | Relational core + time-series in one system                      |
| Realtime & messaging | WebSockets; MQTT for machine sensor demo            | Live dashboards; IoT-standard ingestion for the maintenance link |
| Deployment           | Docker + docker-compose (cloud VM)                  | Reproducible multi-service demo environment                      |

### 6.3 Data Model (Core Entities)

Core entities: Product (with units, costs, min/max levels), Warehouse and StockLocation, StockMovement (append-only), Supplier and SupplierPerformanceRecord, PurchaseOrder and PurchaseOrderLine, Customer, SalesOrder and OrderLine, Vehicle, Driver, DeliveryRoute and RouteStop, Forecast and ForecastAccuracyRecord, ReplenishmentSuggestion, Machine and MaintenanceWorkOrder, ComplianceRequirement and ComplianceRecord, InsurancePolicy, Incident, RiskScoreSnapshot, and AuditLog (append-only). StockMovement and AuditLog are immutable by design; every AI recommendation stores its inputs and rationale for explainability.

## 7. Requirements

### 7.1 Functional Requirements

1.  FR1: The system shall manage products, multi-warehouse stock, and fully traceable stock movements.

2.  FR2: The system shall manage suppliers, purchase orders, and goods receiving, recording actual vs. promised performance per receipt.

3.  FR3: The system shall manage customer orders, picking/packing, shipments, vehicles, and drivers.

4.  FR4: The system shall generate per-item demand forecasts with confidence intervals and display forecast accuracy over time.

5.  FR5: The system shall compute reorder points, safety stocks, and order quantities, and raise automatic purchase suggestions.

6.  FR6: The system shall optimize daily delivery routes under vehicle capacity and time-window constraints on real road distances, and support mid-day re-optimization.

7.  FR7: The system shall display optimized routes on an interactive map and provide a driver view with stop-by-stop status and proof of delivery.

8.  FR8: The system shall compute and display supplier reliability scores with transparent breakdowns.

9.  FR9: The system shall link machine health predictions to spare-part stock checks and prioritized purchase suggestions.

10. FR10: The system shall manage recurring compliance obligations with deadlines, owners, evidence, and an append-only audit trail with exportable audit packs.

11. FR11: The system shall store insurance policies and compute a logistics risk score with a transparent breakdown and exportable report.

12. FR12: The system shall provide role-based dashboards with logistics KPIs and notifications (in-app and email).

### 7.2 Non-Functional Requirements

1.  NFR1 (Performance): dashboards load within 2 seconds for 10,000 SKUs; route optimization for 100 stops / 5 vehicles completes within 60 seconds.

2.  NFR2 (Accuracy): the selected forecasting model shall beat the seasonal-naive baseline on MAPE on the benchmark test split; routing shall be within a reported gap of best-known Solomon solutions.

3.  NFR3 (Security): authenticated endpoints, role-based access, immutable stock-movement and audit logs.

4.  NFR4 (Explainability): every forecast, replenishment suggestion, and route shall expose its inputs and rationale in plain language.

5.  NFR5 (Usability): core workflows (approve purchase suggestion, dispatch routes, close delivery) shall each require no more than 3 screens.

6.  NFR6 (Reliability): the simulator and services shall run continuously for a full demo day without manual intervention.

### 7.3 User Roles

| **Role**             | **Main capabilities**                                           |
|----------------------|-----------------------------------------------------------------|
| Logistics Manager    | All dashboards, KPIs, forecasts, risk score, approvals, reports |
| Procurement Officer  | Suppliers, purchase orders, replenishment suggestions           |
| Warehouse Officer    | Stock movements, receiving, picking, counts                     |
| Dispatcher           | Order batching, route optimization, fleet assignment            |
| Driver (mobile view) | Assigned route, stop statuses, proof of delivery                |
| Compliance Officer   | Obligations calendar, documents, audit packs                    |
| Administrator        | Users, roles, master data, system settings                      |

## 8. Methodology

### 8.1 Development Methodology

The project follows Agile Scrum with two-week sprints, GitHub feature-branch workflow with pull-request reviews, a Kanban task board, and a sprint demo to the supervisor. The data science workstream follows CRISP-DM (Business Understanding, Data Understanding, Data Preparation, Modeling, Evaluation, Deployment), applied separately to the forecasting task and the maintenance-link task.

### 8.2 Forecasting Experiments in Detail

The M5 dataset is subsetted to a manageable hierarchy (one store's item series) for iteration speed, then scaled up. Preparation includes lag features (1, 7, 14, 28 days), rolling means and standard deviations, calendar features (weekday, month, events/holidays), and price features. The evaluation protocol is strict time-based splitting (train / validation / final test on the last 28 days), with MAPE and RMSE reported against naive and seasonal-naive baselines for every model. The comparison table (statistical vs. XGBoost vs. LSTM) is a core deliverable of the thesis; the winning model per item segment is exported and served via FastAPI. Intermittent-demand items (many zero days) are handled separately, since standard MAPE misbehaves on them — an honest treatment examiners will value.

### 8.3 Routing Experiments in Detail

The routing service is validated in two stages. Stage 1 (benchmark correctness): the OR-Tools CVRPTW configuration is run on Solomon instances (C1, R1, RC1 classes) and its total distance is compared with published best-known solutions and with the team's own nearest-neighbor and Clarke-Wright implementations, reporting percentage gaps. Stage 2 (realistic scenario): delivery locations in Alexandria/Cairo are geocoded, a travel-time matrix is built via OSRM, and the optimized plans are compared with simulated "manual" plans (per-driver geographic clustering) on distance, time, and vehicle count. Dynamic re-optimization is demonstrated by cancelling stops and disabling a vehicle mid-scenario.

### 8.4 Inventory Policy Evaluation

The inventory optimizer is evaluated by simulation: the business simulator replays months of demand under (a) a naive fixed-reorder policy and (b) the platform's forecast-driven policy, comparing stock-out incidents, average inventory value (working capital), and total cost. This provides the quantified business case for the thesis defense.

### 8.5 Business Simulator

Because a real company's data is not available — companies keep operational data confidential, a documented obstacle in this research field — a configurable simulator generates the full business reality: item catalogs with distinct demand patterns (stable, seasonal, trending, intermittent, promotion-driven), stochastic supplier lead times per supplier profile, daily customer orders, vehicle movements along routes, and machine degradation curves shaped on the IMS dataset. This makes the final demo fully live and end-to-end rather than a slideshow.

## 9. Implementation Plan and Timeline

| **Phase**                                 | **Duration** | **Deliverables**                                                                  |
|-------------------------------------------|--------------|-----------------------------------------------------------------------------------|
| 1\. Analysis & design                     | Weeks 1–3    | Final requirements, data model, architecture, wireframes                          |
| 2\. Logistics core                        | Weeks 3–9    | Products, stock, suppliers, POs, orders, fleet, deliveries                        |
| 3\. Forecasting experiments & service     | Weeks 4–10   | M5 pipeline, model comparison report, serving API                                 |
| 4\. Inventory optimizer                   | Weeks 8–12   | Reorder/safety-stock engine, purchase suggestions, what-if                        |
| 5\. Routing service & map UI              | Weeks 9–14   | OR-Tools + OSRM service, Solomon benchmark report, dispatcher map, driver view    |
| 6\. Supplier scoring + context modules    | Weeks 12–16  | Supplier scores; maintenance link; compliance & audit trail; insurance risk score |
| 7\. Integration, simulator & dashboards   | Weeks 14–18  | End-to-end scenario running live, KPIs, notifications                             |
| 8\. Testing, documentation & defense prep | Weeks 17–20  | Test suite, thesis, user manual, demo script, presentation                        |

The forecasting and routing tracks run in parallel with the core platform, matching a natural team split between data science and full-stack development.

## 10. Expected Outcomes and Evaluation

The project will be judged successful if it delivers: (1) a deployed prototype in which the full logistics cycle — forecast, replenish, receive, store, sell, route, deliver — runs live on simulated data; (2) forecasting models that beat the seasonal-naive baseline on the M5 test protocol, with an honest model comparison table; (3) a routing service whose Solomon-benchmark gap versus best-known solutions is reported and whose realistic-scenario plans beat simulated manual plans on distance and vehicle count; (4) a simulation-based inventory study quantifying stock-out reduction and working-capital savings of the AI policy versus a naive policy; (5) the machinery-to-procurement cross-module flow executing automatically; and (6) audit-pack and insurance risk reports generated from live system data.

The business evaluation chapter will translate these results into money for a hypothetical mid-size distributor, using the published industry ranges (10–20% transport savings, up to 30% inventory reduction, up to 50% forecast error reduction) as external validation of the approach's economic significance.

## 11. Challenges and Risk Mitigation

| **Risk**                                                                | **Mitigation**                                                                                                    |
|-------------------------------------------------------------------------|-------------------------------------------------------------------------------------------------------------------|
| No access to a real company's data (an industry-wide research obstacle) | Public benchmarks (M5, DataCo, Solomon) + configurable business simulator                                         |
| Deep models fail to beat simpler ones                                   | Baselines-first protocol; honest comparison is itself a valid research result                                     |
| VRP solving too slow for large instances                                | OR-Tools time limits + guided local search; report solution-quality/time trade-off                                |
| Scope too large for the timeline                                        | Logistics core + forecasting + routing form the guaranteed minimum; context modules have defined minimum versions |
| Team coordination and uneven contribution                               | Sprint boards with named owners, weekly stand-ups, supervisor check-ins                                           |
| Multi-service integration complexity                                    | Docker-compose from week 4; contract-first APIs; integration tests in CI                                          |

## 12. Future Work

Natural extensions include: agentic orchestration in which forecasting, procurement, and routing agents coordinate autonomously under human approval gates — the direction enterprise platforms are now taking; real GPS/telematics integration for live fleet tracking and ETA prediction; reinforcement-learning routing to compare against OR-Tools; supplier marketplace features connecting multiple factories; an Arabic-language interface for the local market; customs and cross-border documentation workflows; and a pilot with a local distributor or insurer to validate the inventory savings and the risk score against real premiums.

## 13. References

1.  AVIXA Xchange, "AI in Supply Chain Software: What's Changing in 2026," xchange.avixa.org, 2026.

2.  Inbound Logistics, "AI in Supply Chain Management: 2026 Outlook," inboundlogistics.com, 2026.

3.  Crafter.ai, "AI in Logistics: The Complete 2026 Guide," crafter.ai, 2026 (McKinsey cost/inventory/procurement figures).

4.  RTS Labs, "Best AI Agents for Logistics and Supply Chain in 2026," rtslabs.com, 2026 (Gartner and McKinsey figures).

5.  Digital Applied, "AI in Logistics: Route, Ship, and Bill Autonomously," digitalapplied.com, 2026 (agentic architectures, IBM Sterling).

6.  ECOSIRE, "AI for Supply Chain Optimization: Visibility, Prediction & Automation," ecosire.com, 2026.

7.  Teach AI Tools, "Best AI Supply Chain Management Tools & Platforms 2026," teachaitools.blog, 2026 (enterprise platform costs, freight savings).

8.  Landmark Global, "AI in Supply Chain Management: Logistics Trends for 2026," landmarkglobal.com, 2026.

9.  Nuvizz, "The Future of AI in Logistics: Trends to Watch in 2026," nuvizz.com, 2026.

10. M. Makridakis et al., "The M5 Accuracy Competition: Results, Findings and Conclusions," International Journal of Forecasting (M5 dataset, Kaggle).

11. M. M. Solomon, "Algorithms for the Vehicle Routing and Scheduling Problems with Time Window Constraints," Operations Research, 1987 (Solomon benchmark instances).

12. Google OR-Tools documentation, "Vehicle Routing," developers.google.com/optimization.

13. Project OSRM, "Open Source Routing Machine," project-osrm.org; OpenStreetMap contributors.

14. DataCo Smart Supply Chain for Big Data Analysis dataset, Kaggle.

15. J. Lee, H. Qiu, G. Yu, J. Lin, and Rexnord Technical Services, "IMS Bearing Data Set," NASA Ames Prognostics Data Repository, University of Cincinnati, 2007.

16. O. Serradilla et al., "Deep learning models for predictive maintenance: a survey, comparison, challenges and prospects," arXiv:2010.03207.
