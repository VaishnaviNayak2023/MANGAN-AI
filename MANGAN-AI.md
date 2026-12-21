# MANGAN-AI

## AI-Powered Manganese Reserve Intelligence & Smart Production Optimization Platform

**Hackathon Challenge:** Using AI/ML and Space Technology to Identify Manganese Reserves and Overcome Production Shortfalls

**Ministry:** Ministry of Steel, Government of India  
**Industry Partner:** MOIL Limited  
**Domain:** Software – Smart Automation  
**Development Team:** 3–4 Members  
**Technology:** Python, React, Machine Learning, GIS, Satellite Remote Sensing

**Documentation status:** Proposed technical design for a hackathon prototype. All illustrative results must be validated against actual datasets before being used for operational decisions. Numerical examples in this document are synthetic demonstration values, not MOIL operational records.

---

## Table of Contents

1. Executive Summary
2. Problem Statement
3. Background and Industry Context
4. Existing System and Its Limitations
5. Proposed Solution
6. Project Objectives
7. Project Scope
8. Functional Requirements
9. Non-Functional Requirements
10. System Architecture
11. Detailed Module Description
12. AI/ML Methodology
13. Satellite and Space Technology Integration
14. Geological Reserve Identification
15. Production Shortfall Prediction
16. Equipment Predictive Maintenance
17. AI Recommendation and Optimization Engine
18. Dataset Collection and Preparation
19. Database Design
20. Backend Architecture
21. Frontend Architecture
22. API Specifications
23. Dashboard Design
24. Technology Stack
25. Implementation Methodology
26. 36-Hour Development Plan
27. Team Responsibilities
28. Testing and Validation
29. Performance Evaluation Metrics
30. Security and Data Governance
31. Expected Outcomes
32. Innovation and Competitive Advantage
33. Risks and Mitigation
34. Future Enhancements
35. Deployment Architecture
36. Demonstration Workflow
37. Hackathon Presentation Structure
38. Conclusion
39. References and Data Sources

---

## 1. Executive Summary

MANGAN-AI is an intelligent mining decision-support platform designed to improve manganese reserve identification, production forecasting, and operational efficiency at MOIL Limited.

The proposed platform combines Artificial Intelligence, Machine Learning, Geographic Information Systems (GIS), satellite imagery, geological information, historical production records, and equipment performance data.

The system addresses two major operational challenges:

1. Accurate identification and estimation of manganese-bearing geological zones.
2. Prevention of production shortfalls through predictive analytics and intelligent operational recommendations.

The platform integrates multiple data sources into a unified intelligence system.

Its major capabilities include:

- AI-assisted manganese mineral prospectivity mapping.
- Geological and drilling data analysis.
- Satellite-based environmental monitoring.
- Production forecasting.
- Production shortfall risk prediction.
- Equipment downtime analysis.
- AI-powered corrective action recommendations.
- Interactive mining intelligence dashboard.
- Scenario-based production optimization.

The system will provide mining managers with actionable insights to improve resource planning, reduce operational disruptions, and maintain consistent manganese ore production.

---

## 2. Problem Statement

MOIL Limited is India's largest producer of manganese ore.

Current reserve estimation and production planning processes depend significantly on manual geological surveys, drilling information, production records, and operational assessments.

These processes can be time-consuming and may result in differences between estimated and actual ore availability or production.

Production can also be affected by:

- Equipment breakdowns.
- Unplanned maintenance.
- Adverse weather.
- Rainfall and soil moisture.
- Blasting delays.
- Transportation constraints.
- Variations in ore availability.
- Inefficient equipment allocation.

The absence of a unified predictive decision-support system makes it difficult to identify production risks early and take corrective action.

**Problem to solve:**

Develop an integrated AI/ML platform that uses geological, operational, historical, and satellite-derived information to identify promising manganese-bearing zones, forecast production shortfalls, and recommend corrective measures.

---

## 3. Background and Industry Context

Manganese is an important industrial mineral used in steel manufacturing and other industrial applications.

Reliable manganese production is essential for meeting industrial demand.

Mining operations require coordination between:

- Geological exploration.
- Resource estimation.
- Mine planning.
- Drilling and blasting.
- Excavation.
- Material transportation.
- Equipment maintenance.
- Production monitoring.

A delay or failure in one stage can affect the entire production chain.

MANGAN-AI aims to connect these stages through a common data-driven intelligence platform.

---

## 4. Existing System and Its Limitations

### 4.1 Existing approach

Traditional mining workflows generally involve:

1. Geological field surveys.
2. Collection of drilling samples.
3. Geological interpretation.
4. Manual or specialized reserve estimation.
5. Mine production planning.
6. Daily production reporting.
7. Equipment maintenance monitoring.

### 4.2 Identified limitations

| Existing limitation | Impact |
|---|---|
| Manual geological interpretation | Time-consuming exploration |
| Disconnected datasets | Limited integrated analysis |
| Reactive production planning | Delayed decisions |
| Manual equipment monitoring | Unexpected downtime |
| Limited environmental forecasting | Weather-related disruptions |
| Lack of predictive analytics | Late identification of production shortfalls |
| Limited scenario analysis | Inefficient resource allocation |

### 4.3 Proposed improvement

MANGAN-AI will provide centralized information, predictive models, geospatial visualization, and recommendation capabilities.

---

## 5. Proposed Solution

MANGAN-AI will consist of six integrated modules.

### Module 1: Geological Intelligence

Analyses geological maps, drilling records, mineral occurrence information, and geological characteristics to identify potential manganese-bearing zones.

### Module 2: Satellite Intelligence

Uses satellite-derived environmental indicators to monitor vegetation, surface conditions, land temperature, rainfall-related conditions, and terrain.

### Module 3: Reserve Intelligence

Combines geological and drilling information to support mineral prospectivity analysis and evidence-based resource estimation workflows.

### Module 4: Production Intelligence

Uses historical production data and operational variables to forecast future production and identify possible shortfalls.

### Module 5: Equipment Intelligence

Analyses equipment utilization, operating hours, maintenance history, and downtime to identify equipment-related production risks.

### Module 6: Smart Recommendation Engine

Combines predictions from the different models to recommend corrective actions and evaluate alternative production scenarios.

---

## 6. Project Objectives

The primary objectives are:

1. Improve the identification of potential manganese-bearing geological zones.
2. Integrate surface and subsurface geological indicators.
3. Utilize satellite technology for environmental intelligence.
4. Predict daily and monthly production trends.
5. Identify potential production shortfalls in advance.
6. Detect equipment-related operational risks.
7. Recommend corrective operational actions.
8. Improve mine scheduling and equipment utilization.
9. Provide a centralized and interactive dashboard.
10. Support data-driven mining decisions.

---

## 7. Project Scope

### Included in the prototype

- Geological dataset processing.
- Satellite-derived feature integration.
- Mineral prospectivity classification.
- Production forecasting.
- Shortfall risk classification.
- Equipment downtime risk analysis.
- Rule-based and optimization-assisted recommendations.
- Interactive GIS map.
- Dashboard and reporting.
- Simulated operational scenario testing.

### Outside the initial prototype scope

- Automatic certification of mineral reserves.
- Direct control of mining machinery.
- Autonomous blasting operations.
- Replacement of qualified geological assessments.
- Integration with confidential MOIL operational systems without authorization.
- Guaranteed discovery of underground deposits from satellite imagery alone.

The prototype will use simulated datasets wherever real operational data is unavailable.

---

## 8. Functional Requirements

| ID | Requirement |
|---|---|
| FR-01 | User can access the mining dashboard |
| FR-02 | System can upload geological datasets |
| FR-03 | System can process drilling information |
| FR-04 | System can generate mineral prospectivity maps |
| FR-05 | System can display satellite-derived indicators |
| FR-06 | System can forecast production |
| FR-07 | System can identify shortfall risks |
| FR-08 | System can analyse equipment performance |
| FR-09 | System can generate corrective recommendations |
| FR-10 | System can compare production scenarios |
| FR-11 | System can generate reports |
| FR-12 | System can display historical trends |

---

## 9. Non-Functional Requirements

- Usability: Simple interface for mining managers.
- Performance: Efficient processing of uploaded datasets.
- Scalability: Support multiple mines and operational areas.
- Reliability: Handle missing or incomplete data appropriately.
- Security: Protect operational and geological information.
- Maintainability: Modular codebase.
- Explainability: Provide reasons behind model predictions.
- Availability: Support deployment on an accessible web platform.

---

## 10. System Architecture

The system will use a modular three-layer architecture.

### 10.1 Data Layer

Collects and stores:

- Geological information.
- Drilling data.
- Historical production.
- Equipment records.
- Satellite-derived indicators.
- Weather information.

### 10.2 Intelligence Layer

Processes data through:

- Data cleaning.
- Feature engineering.
- Geospatial processing.
- Machine learning models.
- Forecasting algorithms.
- Optimization algorithms.

### 10.3 Application Layer

Provides:

- Interactive dashboard.
- Reserve prospectivity maps.
- Production forecasting.
- Risk alerts.
- Recommendation engine.
- Reports and visualizations.

### Architecture flow

```text
GEOLOGICAL DATA     SATELLITE DATA
      |                  |
DRILLING DATA       WEATHER DATA
      |                  |
PRODUCTION DATA     EQUIPMENT DATA
      |                  |
      +--------+---------+
               |
         DATA INGESTION
               |
         DATA PROCESSING
               |
         FEATURE ENGINEERING
           +-----------+
           |           |
        RESERVE     PRODUCTION   EQUIPMENT
        MODEL       MODEL        MODEL
           |           |           |
           +-----------+-----------+
                   |
           DECISION ENGINE
                   |
           OPTIMIZATION ENGINE
                   |
           RECOMMENDATION ENGINE
                   |
             REACT DASHBOARD
```

---

## 11. Detailed Module Description

### 11.1 Geological Intelligence Module

**Purpose:**

Identify geological areas that may contain manganese mineralization.

**Inputs:**

- Geological maps.
- Lithological information.
- Structural information.
- Historical mineral occurrence locations.
- Drilling coordinates.
- Borehole logs.
- Sample assay results.

**Processing:**

1. Import geological datasets.
2. Validate coordinate systems.
3. Clean missing values.
4. Extract relevant geological features.
5. Combine spatial and drilling information.
6. Apply a mineral prospectivity model.
7. Generate a geospatial prediction layer.

**Outputs:**

- Potential mineralization zones.
- Prospectivity scores.
- Geological feature importance.
- Suggested exploration locations.
- Areas requiring additional investigation.

### 11.2 Satellite Intelligence Module

**Purpose:**

Monitor environmental conditions that may influence mining operations.

**Satellite and environmental indicators:**

| Indicator | Application |
|---|---|
| NDVI | Vegetation and land-cover monitoring |
| NDMI | Vegetation moisture monitoring |
| Soil moisture | Ground wetness assessment |
| Rainfall | Weather-related operational risk |
| Land surface temperature | Surface thermal conditions |
| DEM | Elevation and terrain analysis |
| Slope | Terrain accessibility assessment |

The satellite module will generate spatial and temporal environmental features. These features can be supplied to the production risk model.

Important distinction: NDVI and other spectral indices are environmental indicators, not direct proof of underground manganese mineralization.

### 11.3 Reserve Intelligence Module

**Purpose:**

Support more consistent and evidence-based mineral resource analysis.

**Inputs:**

- Borehole coordinates.
- Sample depths.
- Assay values.
- Geological formations.
- Ore thickness.
- Density measurements.
- Existing resource models.

**Processing:**

1. Validate borehole records.
2. Organize geological intervals.
3. Analyze manganese assay values.
4. Identify spatial patterns.
5. Generate 2D and 3D visualizations.
6. Estimate uncertainty where sufficient information exists.

**Potential algorithms:**

- Random Forest.
- XGBoost.
- Spatial interpolation.
- Ordinary kriging, where assumptions and sampling support it.
- 3D geological block modelling.

The prototype will distinguish prospectivity predictions from resource and reserve estimates. Formal resource estimation requires appropriate sampling, QA/QC, geological interpretation, estimation methodology, and qualified professional review under applicable reporting standards.

### 11.4 Production Forecasting Module

**Purpose:**

Predict future ore production and identify possible deviations from targets.

**Inputs:**

- Planned production.
- Actual production.
- Historical production.
- Equipment availability.
- Ore availability.
- Weather conditions.
- Blasting schedule.
- Maintenance records.

**Outputs:**

- Daily production forecast.
- Weekly production forecast.
- Monthly production forecast.
- Expected production gap.
- Shortfall probability.
- Important contributing factors.

### 11.5 Equipment Intelligence Module

**Purpose:**

Identify equipment-related risks before they create significant production disruptions.

**Inputs:**

- Equipment ID.
- Equipment category.
- Operating hours.
- Downtime.
- Maintenance history.
- Fuel consumption, if available.
- Sensor readings, if available.

**Outputs:**

- Equipment availability.
- Downtime trends.
- Abnormal performance alerts.
- Maintenance risk indicators.
- Equipment allocation recommendations.

### 11.6 Recommendation Engine

**Purpose:**

Convert model predictions into practical operational recommendations.

**Example:**

| Condition | Suggested action |
|---|---|
| High excavator downtime risk | Consider backup equipment |
| Heavy rainfall forecast | Review mining sequence |
| Delayed blasting | Evaluate schedule adjustments |
| Ore block inaccessible | Evaluate another validated accessible block |
| Truck availability low | Optimize fleet allocation |

Recommendations must respect safety requirements, mine plans, equipment capabilities, geological confidence, and regulatory constraints.

---

## 12. AI/ML Methodology

The project will use multiple machine learning models rather than relying on a single algorithm.

### 12.1 Mineral Prospectivity Model

**Recommended algorithm:** Random Forest Classifier.

**Inputs:**

- Geological features.
- Lithology.
- Structural indicators.
- Historical mineral occurrence.
- Validated drilling information.

**Output:**

A prospectivity score for each evaluated spatial unit.

**Model evaluation:**

- Precision.
- Recall.
- F1-score.
- ROC-AUC.
- Spatial cross-validation.

### 12.2 Production Forecasting Model

**Recommended algorithm:** XGBoost Regressor.

**Inputs:**

- Historical production.
- Production targets.
- Equipment utilization.
- Downtime.
- Rainfall.
- Ore availability.
- Blasting delays.

**Output:**

Predicted production quantity.

**Evaluation:**

- MAE.
- RMSE.
- MAPE, where actual values are nonzero and suitable.

An LSTM model may be explored if sufficient sequential data is available.

### 12.3 Shortfall Classification Model

**Recommended algorithm:** XGBoost Classifier.

Define a shortfall label based on the difference between planned and actual production.

For example:

```text
Shortfall = Planned Production − Actual Production
Shortfall % = (Planned − Actual) / Planned × 100
```

The classification model can identify whether the forecasted production is likely to miss a defined target threshold.

**Output:**

- Low risk.
- Medium risk.
- High risk.

### 12.4 Equipment Risk Model

**Recommended algorithm:** Random Forest or XGBoost Classifier.

**Features:**

- Operating hours.
- Previous failures.
- Maintenance interval.
- Downtime history.
- Equipment utilization.

**Output:**

Equipment-related operational risk.

### 12.5 Model Explainability

Use SHAP to explain important factors contributing to individual predictions.

Example: Production shortfall risk may be influenced by equipment downtime, rainfall, ore availability, and blasting delay. These are illustrative factors; actual importance must be calculated from trained models.

---

## 13. Satellite and Space Technology Integration

Satellite intelligence will be a major differentiating feature.

### 13.1 Data Sources

1. Sentinel-2: Multispectral satellite imagery.
2. Sentinel-1: Synthetic aperture radar observations.
3. NASA POWER: Meteorological and environmental data.
4. SRTM: Digital elevation data.
5. ISRO Bhuvan: Indian geospatial resources.
6. Google Earth Engine: Satellite data processing platform.

### 13.2 Satellite Processing Workflow

1. Select the mine area.
2. Retrieve satellite imagery.
3. Apply cloud masking and quality filtering.
4. Calculate environmental indices.
5. Extract mine-area statistics.
6. Generate spatial layers.
7. Store derived features.
8. Supply relevant features to the production risk model.

### 13.3 Important Satellite Indices

```text
NDVI = (NIR − Red) / (NIR + Red)
NDMI = (NIR − SWIR) / (NIR + SWIR)
```

These indices support vegetation and moisture monitoring.

Other indicators:

- Land surface temperature.
- Precipitation.
- Soil moisture.
- Terrain elevation.
- Slope.
- Drainage characteristics.

Satellite-derived information should be used as supporting evidence. It cannot independently establish subsurface manganese grades or reserve tonnage.

---

## 14. Geological Reserve Identification

The system will distinguish three levels of geological intelligence.

**Level 1: Mineral Prospectivity**

Identifies locations with geological characteristics associated with known manganese occurrences.

**Level 2: Exploration Targeting**

Combines prospectivity with drilling and sampling information to prioritize areas for further exploration.

**Level 3: Resource Estimation Support**

Uses validated geological and drilling data to support geological modelling and estimation of mineral resources.

The system should not automatically classify high-prospectivity areas as proven reserves.

### Reserve-related calculations

A simplified conceptual in-situ tonnage calculation is:

```text
Tonnage = Volume × Bulk Density
Contained Mn = Ore Tonnage × Mn Grade Fraction
```

These calculations require defensible geological geometry, sampling, density information, and appropriate estimation methodology.

---

## 15. Production Shortfall Prediction

The production model will use historical operating information.

**Example input:**

| Parameter | Example |
|---|---:|
| Monthly target | 100,000 tonnes |
| Previous production | 95,000 tonnes |
| Equipment availability | 87% |
| Rainfall indicator | Elevated |
| Blasting delay | 2 days |
| Ore availability | Medium |

**Illustrative prediction:**

- Forecast production: 82,000 tonnes.
- Expected shortfall: 18,000 tonnes.
- Shortfall percentage: 18%.
- Risk classification: High.

The dashboard will display the predicted production gap and contributing factors.

These figures are sample demonstration values, not MOIL operational data.

---

## 16. Equipment Predictive Maintenance

The equipment model will identify unusual operating patterns and potential downtime risks.

**Example:**

Equipment: Excavator EX-001

- Operating hours: 210.
- Previous downtime: 18 hours.
- Maintenance overdue: Yes.
- Predicted downtime risk: High.

**Recommendation:**

Review the maintenance schedule and assess whether backup equipment should be allocated.

For a hackathon prototype, this can be implemented using synthetic equipment records and anomaly detection.

---

## 17. AI Recommendation and Optimization Engine

This module is the central decision-support component. It combines outputs from the other modules.

### 17.1 Recommendation workflow

1. Receive production forecast.
2. Identify production shortfall risk.
3. Retrieve contributing factors.
4. Identify available operational alternatives.
5. Check constraints.
6. Generate recommendations.
7. Compare scenarios.
8. Display expected production outcomes.

### 17.2 Optimization approach

Use Google OR-Tools or a linear programming model.

**Objective:** Maximize expected production while respecting operational constraints.

**Conceptual objective:**

Maximize the sum of expected ore production from selected activities, subject to:

- Equipment capacity constraints.
- Available operating hours.
- Ore availability.
- Mine sequencing constraints.
- Transportation capacity.
- Environmental and safety restrictions.
- Blasting and maintenance schedules.

### 17.3 Before-and-after simulation

| Metric | Before | After proposed changes |
|---|---:|---:|
| Production | 82,000 | 93,000 tonnes |
| Equipment utilization | 75% | 86% |
| Target achievement | 82% | 93% |

This is a hypothetical simulation demonstrating the value of the recommendation engine, not a guaranteed operational improvement.

---

## 18. Dataset Collection and Preparation

### 18.1 Geological Dataset

Suggested columns:

- `borehole_id`
- `latitude`
- `longitude`
- `depth_from`
- `depth_to`
- `lithology`
- `manganese_grade`
- `ore_thickness`
- `bulk_density`
- `sample_quality`

### 18.2 Production Dataset

Suggested columns:

- `date`
- `mine_id`
- `planned_production`
- `actual_production`
- `ore_grade`
- `equipment_availability`
- `downtime_hours`
- `rainfall`
- `blasting_delay_hours`

### 18.3 Equipment Dataset

Suggested columns:

- `equipment_id`
- `equipment_type`
- `operating_hours`
- `downtime_hours`
- `maintenance_date`
- `failure_history`
- `utilization_rate`

### 18.4 Satellite Dataset

Suggested columns:

- `date`
- `latitude`
- `longitude`
- `ndvi`
- `ndmi`
- `rainfall`
- `soil_moisture`
- `land_surface_temperature`
- `elevation`
- `slope`

### 18.5 Data Preparation

Steps:

1. Remove duplicate records.
2. Handle missing values.
3. Validate coordinates.
4. Standardize units.
5. Convert dates.
6. Detect outliers.
7. Normalize selected features.
8. Join datasets using appropriate spatial and temporal relationships.
9. Split training, validation, and testing datasets.
10. Validate that no future information leaks into training features.

For geological data, use spatially separated validation to avoid overly optimistic results from nearby samples appearing in both training and testing data.

---

## 19. Database Design

Recommended database: PostgreSQL with PostGIS.

### Main tables

**users**

- `user_id`
- `username`
- `email`
- `password_hash`
- `role`

**mines**

- `mine_id`
- `mine_name`
- `location`
- `latitude`
- `longitude`
- `area`

**geological_samples**

- `sample_id`
- `mine_id`
- `latitude`
- `longitude`
- `depth`
- `lithology`
- `manganese_grade`
- `density`

**production_records**

- `record_id`
- `mine_id`
- `date`
- `planned_production`
- `actual_production`
- `downtime`
- `ore_grade`

**equipment_records**

- `equipment_id`
- `mine_id`
- `equipment_type`
- `operating_hours`
- `downtime_hours`
- `maintenance_status`

**satellite_observations**

- `observation_id`
- `mine_id`
- `observation_date`
- `ndvi`
- `ndmi`
- `rainfall`
- `soil_moisture`
- `temperature`

**model_predictions**

- `prediction_id`
- `mine_id`
- `prediction_date`
- `model_name`
- `predicted_value`
- `risk_level`

**recommendations**

- `recommendation_id`
- `mine_id`
- `recommendation_text`
- `priority`
- `status`
- `created_at`

---

## 20. Backend Architecture

Technology: Python + FastAPI.

Suggested project structure:

```text
backend/
|
|-- app/
|   |-- main.py
|   |-- config.py
|
|-- api/
|   |-- routes/
|       |-- geological.py
|       |-- production.py
|       |-- satellite.py
|       |-- equipment.py
|       |-- recommendations.py
|
|-- models/
|   |-- reserve_model.py
|   |-- production_model.py
|   |-- equipment_model.py
|
|-- services/
|   |-- geological_service.py
|   |-- satellite_service.py
|   |-- production_service.py
|   |-- optimization_service.py
|
|-- schemas/
|-- database/
|-- datasets/
|-- tests/
|-- requirements.txt
```

The backend will handle data ingestion, preprocessing, prediction, storage, and API responses.

---

## 21. Frontend Architecture

Technology: React + Tailwind CSS.

Suggested folder structure:

```text
frontend/
|
|-- src/
|   |-- components/
|   |   |-- Navbar.jsx
|   |   |-- Sidebar.jsx
|   |   |-- StatCard.jsx
|   |   |-- ProductionChart.jsx
|   |   |-- RiskAlert.jsx
|   |
|   |-- pages/
|   |   |-- Dashboard.jsx
|   |   |-- ReserveMap.jsx
|   |   |-- Production.jsx
|   |   |-- Satellite.jsx
|   |   |-- Equipment.jsx
|   |   |-- Recommendations.jsx
|   |
|   |-- services/
|   |   |-- api.js
|   |
|   |-- App.jsx
|   |-- main.jsx
```

---

## 22. API Specifications

Suggested REST API endpoints:

| Method | Endpoint | Purpose |
|---|---|---|
| GET | /api/dashboard | Dashboard data |
| POST | /api/geology/upload | Upload geological dataset |
| GET | /api/geology/zones | Get prospectivity zones |
| POST | /api/geology/predict | Run prospectivity model |
| GET | /api/production/history | Retrieve production records |
| POST | /api/production/forecast | Generate forecast |
| POST | /api/production/shortfall | Predict shortfall risk |
| GET | /api/equipment | Retrieve equipment status |
| POST | /api/equipment/predict | Predict equipment risk |
| GET | /api/satellite/indicators | Retrieve satellite indicators |
| POST | /api/recommendations/generate | Generate recommendations |
| POST | /api/optimization/simulate | Simulate alternative plans |

---

## 23. Dashboard Design

The main dashboard will have the following sections.

### 23.1 Overview Dashboard

Displays:

- Total monitored mining areas.
- Potential mineral prospectivity zones.
- Production target achievement.
- Predicted production.
- Equipment availability.
- Active operational alerts.

### 23.2 Reserve Intelligence

Displays:

- Geological map.
- Borehole locations.
- Prospectivity heatmap.
- Sample grades.
- Exploration priority zones.
- Geological model confidence.

### 23.3 Satellite Intelligence

Displays:

- NDVI map.
- Moisture indicators.
- Rainfall observations.
- Temperature layers.
- Terrain and slope.
- Historical changes.

### 23.4 Production Analytics

Displays:

- Planned versus actual production.
- Production forecast.
- Shortfall percentage.
- Risk classification.
- Contributing factors.

### 23.5 Equipment Analytics

Displays:

- Equipment status.
- Utilization.
- Downtime.
- Maintenance alerts.
- Equipment risk ranking.

### 23.6 Recommendations

Displays:

- Identified problem.
- Predicted impact.
- Recommended action.
- Expected scenario outcome.
- Priority.
- Approval status.

---

## 24. Technology Stack

### 24.1 Technology architecture

Recommended implementation stack for the 36-hour prototype.

**Frontend – React + TypeScript**

Dashboard, GIS maps, charts, alerts.

**Backend – Python + FastAPI**

REST APIs, authentication, business logic.

**AI/ML Engine**

Scikit-learn, XGBoost, SHAP.

**GIS Engine**

Earth Engine, GeoPandas, Rasterio.

**Database**

PostgreSQL + PostGIS.

**Optimization**

Google OR-Tools.

**Deployment – Vercel + Render**

Web hosting, API hosting, environment configuration.

### 24.2 Complete technology selection

| Layer | Technology | Exact purpose |
|---|---|---|
| Frontend | React + TypeScript | Main web application |
| Build tool | Vite | Frontend development and build |
| UI styling | Tailwind CSS | Responsive dashboard |
| UI components | shadcn/ui | Reusable interface components |
| Icons | Lucide React | Dashboard icons |
| Charts | Recharts | Production and equipment analytics |
| Interactive maps | React Leaflet | Mining area maps |
| GIS visualization | Leaflet + GeoJSON | Prospectivity heatmaps and mine boundaries |
| Backend | Python + FastAPI | Application backend |
| API validation | Pydantic | Request and response validation |
| Data processing | Pandas + NumPy | Data cleaning and transformation |
| Geospatial processing | GeoPandas + Shapely | Spatial vector analysis |
| Satellite raster processing | Rasterio + rioxarray | Satellite imagery processing |
| Satellite data | Google Earth Engine | Remote-sensing data extraction |
| Machine learning | Scikit-learn | Classification and regression |
| Advanced ML | XGBoost | Production forecasting and shortfall prediction |
| Deep learning | PyTorch | Optional satellite image classification |
| Time-series forecasting | XGBoost / statsmodels | Production trend prediction |
| Explainable AI | SHAP | Explain model predictions |
| Optimization | Google OR-Tools | Equipment and production allocation |
| Database | PostgreSQL | Application data storage |
| Spatial database | PostGIS | Geographic data storage and querying |
| Model storage | Joblib | Saving trained ML models |
| API testing | Postman | Backend API testing |
| Code management | Git + GitHub | Version control and collaboration |
| Frontend deployment | Vercel | Hosting React application |
| Backend deployment | Render | Hosting FastAPI |
| Database hosting | Managed PostgreSQL | Persistent database hosting |

### 24.3 Frontend technology

**React + TypeScript + Vite**

This will be the main interface used by mining managers.

Features:

- Overview dashboard.
- Mine selection.
- Geological reserve intelligence.
- Satellite monitoring.
- Production forecasting.
- Equipment performance.
- AI recommendations.

Supporting libraries:

- Tailwind CSS – styling.
- shadcn/ui – cards, dialogs, tables and forms.
- Recharts – graphs.
- React Leaflet – interactive mining maps.
- Axios – backend API communication.
- React Router – navigation.
- TanStack Query – API data fetching and caching.

### 24.4 Backend technology

**Python + FastAPI**

FastAPI will connect the frontend, database, machine learning models, and geospatial services.

Its responsibilities:

1. Receive uploaded datasets.
2. Validate incoming information.
3. Process geological and operational data.
4. Execute ML prediction models.
5. Retrieve satellite-derived indicators.
6. Run optimization algorithms.
7. Generate recommendations.
8. Return results to React.

Supporting libraries:

- Pydantic – validation.
- SQLAlchemy – database operations.
- Alembic – database migrations.
- Pandas – tabular processing.
- NumPy – numerical computation.
- Uvicorn – API server.

### 24.5 AI/ML technology

| Model / library | Project application |
|---|---|
| Random Forest | Mineral prospectivity classification |
| XGBoost Regressor | Production forecasting |
| XGBoost Classifier | Shortfall risk prediction |
| Isolation Forest | Equipment anomaly detection |
| Scikit-learn | Data preprocessing and evaluation |
| SHAP | Explainable predictions |
| PyTorch | Optional satellite image deep learning |

**Why XGBoost?**

For a hackathon prototype, XGBoost is a practical choice for structured operational datasets. It can analyse relationships between production, equipment downtime, rainfall, and other operating variables.

A deep learning model should only be added if enough appropriately labelled imagery is available.

### 24.6 Satellite and geospatial technology

This is one of the most important technical components of MANGAN-AI.

| Technology | Purpose |
|---|---|
| Google Earth Engine | Access and process satellite collections |
| Sentinel-2 | Multispectral imagery |
| Sentinel-1 | Radar observations |
| NASA POWER | Weather and environmental information |
| SRTM | Elevation information |
| GeoPandas | Vector geospatial processing |
| Rasterio | Raster imagery processing |
| Shapely | Geometric operations |
| PostGIS | Spatial database operations |
| Leaflet | Display spatial results |

**Example workflow:**

1. Define the mine boundary.
2. Retrieve Sentinel imagery.
3. Remove cloud-affected observations.
4. Calculate NDVI and NDMI.
5. Retrieve rainfall and other environmental variables.
6. Calculate area-level statistics.
7. Store the results.
8. Display the results on the dashboard.
9. Pass relevant features to the production risk model.

### 24.7 Database technology

**PostgreSQL + PostGIS**

PostgreSQL will store the main application records. PostGIS will support geographic queries and spatial data.

Examples:

- Mine boundaries.
- Borehole coordinates.
- Geological samples.
- Prospectivity zones.
- Satellite observation locations.
- Equipment records.
- Production records.

For the 36-hour prototype, SQLite can be used temporarily if database setup becomes a bottleneck, but PostgreSQL + PostGIS is the recommended target architecture.

### 24.8 Optimization technology

**Google OR-Tools**

This library will support the recommendation engine.

Example: If one excavator becomes unavailable, the system can evaluate whether other available equipment can be reassigned without violating operating constraints.

**Inputs:**

- Equipment availability.
- Production capacity.
- Mine schedule.
- Ore availability.
- Transportation capacity.
- Operational restrictions.

**Outputs:**

- Suggested equipment allocation.
- Alternative production schedule.
- Estimated production under each scenario.

This should be presented as decision support, with final operational approval remaining with authorized mine personnel.

### 24.9 Recommended project folder structure

Use a monorepo so all four team members can work on one GitHub repository.

```text
MANGAN-AI/
|
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   │   ├── Dashboard.tsx
│   │   │   ├── ReserveMap.tsx
│   │   │   ├── Satellite.tsx
│   │   │   ├── Production.tsx
│   │   │   ├── Equipment.tsx
│   │   │   └── Recommendations.tsx
│   │   ├── hooks/
│   │   ├── services/
│   │   ├── types/
│   │   ├── App.tsx
│   │   └── main.tsx
│   ├── package.json
│   └── vite.config.ts
|
├── backend/
│   ├── app/
│   │   ├── main.py
│   │   ├── api/
│   │   ├── core/
│   │   ├── database/
│   │   ├── schemas/
│   │   ├── services/
│   │   └── utils/
│   ├── requirements.txt
│   └── Dockerfile
|
├── ml/
│   ├── datasets/
│   ├── notebooks/
│   ├── preprocessing/
│   ├── geological/
│   ├── production/
│   ├── equipment/
│   ├── satellite/
│   ├── optimization/
│   ├── evaluation/
│   └── saved_models/
|
├── docs/
│   ├── SRS.md
│   ├── SYSTEM_DESIGN.md
│   ├── API_DOCUMENTATION.md
│   └── USER_MANUAL.md
|
├── .gitignore
├── README.md
└── docker-compose.yml
```

### 24.10 Required packages and installation

**Frontend setup**

```bash
npm create vite@latest frontend -- --template react-ts

cd frontend

npm install

npm install react-router-dom axios

npm install recharts

npm install leaflet react-leaflet

npm install lucide-react

npm install @tanstack/react-query

npm install tailwindcss @tailwindcss/vite

npx shadcn@latest init
```

**Backend setup**

```bash
mkdir backend
cd backend

python -m venv venv

# Windows
venv\Scripts\activate

# Linux / macOS
source venv/bin/activate

pip install fastapi uvicorn[standard]

pip install pandas numpy scikit-learn xgboost

pip install geopandas shapely rasterio rioxarray

pip install sqlalchemy psycopg[binary] geoalchemy2

pip install pydantic pydantic-settings

pip install joblib shap ortools

pip install python-multipart httpx
```

**Example requirements.txt**

```text
fastapi
uvicorn[standard]
pandas
numpy
scikit-learn
xgboost
geopandas
shapely
rasterio
rioxarray
sqlalchemy
psycopg[binary]
geoalchemy2
pydantic
pydantic-settings
joblib
shap
ortools
python-multipart
httpx
```

For reproducible development, pin the tested package versions in the final requirements lockfile.

### 24.11 How all technologies communicate

| From | To | Communication |
|---|---|---|
| React | FastAPI | REST API / JSON |
| FastAPI | PostgreSQL | SQLAlchemy |
| FastAPI | ML models | Python function calls |
| FastAPI | Google Earth Engine | Python API |
| ML models | Database | Prediction storage |
| GeoPandas | PostGIS | Spatial data queries |
| FastAPI | OR-Tools | Python optimization calls |
| React | Leaflet | GeoJSON layers |

**Example flow:** When a user clicks **Predict Production**:

1. React sends a request to FastAPI.
2. FastAPI retrieves historical production information.
3. Python preprocesses the data.
4. XGBoost generates the production forecast.
5. SHAP identifies important contributing factors.
6. The recommendation engine evaluates possible interventions.
7. Results are returned as JSON.
8. React updates the dashboard and charts.

### 24.12 Recommended development priorities

Not every technology needs to be implemented during the hackathon.

| Priority | Technology | Implementation |
|---|---|---|
| Must have | React + FastAPI | Complete |
| Must have | Pandas + Scikit-learn | Complete |
| Must have | XGBoost | Complete |
| Must have | Recharts | Complete |
| Must have | Leaflet | Basic map |
| Must have | Synthetic datasets | Complete |
| Should have | Google Earth Engine | One satellite workflow |
| Should have | PostgreSQL + PostGIS | Core database |
| Should have | SHAP | Prediction explanation |
| Should have | OR-Tools | One optimization scenario |
| Future | PyTorch | Advanced imagery model |
| Future | Live equipment IoT | Sensor integration |
| Future | Digital twin | Mine simulation |

### 24.13 Final technology stack specification

**Frontend**

React, TypeScript, Vite, Tailwind CSS.

**Backend**

Python, FastAPI, SQLAlchemy.

**AI/ML**

Scikit-learn, XGBoost, SHAP.

**Space technology**

Earth Engine, Sentinel-1/2, NASA POWER.

**Database**

PostgreSQL, PostGIS.

**Optimization**

Google OR-Tools.

**Development and deployment**

- GitHub – source code management.
- Postman – API testing.
- Docker – containerization.
- Vercel – frontend deployment.
- Render – backend deployment.

### 24.14 Official technical documentation

Use these references while implementing:

- React documentation: https://react.dev/
- FastAPI documentation: https://fastapi.tiangolo.com/
- Scikit-learn documentation: https://scikit-learn.org/stable/
- XGBoost documentation: https://xgboost.readthedocs.io/
- Google Earth Engine documentation: https://developers.google.com/earth-engine/
- GeoPandas documentation: https://geopandas.org/
- PostGIS documentation: https://postgis.net/documentation/
- Google OR-Tools documentation: https://developers.google.com/optimization
- Tailwind CSS documentation: https://tailwindcss.com/docs

### 24.15 Final recommendation

Build the first working version with React + FastAPI + XGBoost + Leaflet + synthetic datasets. Then integrate one genuine satellite data workflow and one optimization scenario. This gives evaluators a functioning end-to-end solution rather than a collection of unfinished advanced technologies.

---

## 25. Implementation Methodology

The development process will follow these phases.

**Phase 1: Data preparation** — Collect or generate sample datasets.

**Phase 2: Data processing** — Clean and combine geological, satellite, equipment, and production records.

**Phase 3: ML development** — Develop the prospectivity, production, and equipment models.

**Phase 4: Backend development** — Create FastAPI endpoints and connect the prediction models.

**Phase 5: Frontend development** — Build the dashboard and map visualizations.

**Phase 6: Integration** — Connect React with the backend.

**Phase 7: Testing** — Validate model predictions and application functionality.

**Phase 8: Demonstration** — Present a complete simulated mining scenario.

---

## 26. 36-Hour Development Plan

| Time | Development task |
|---|---|
| 0–4 hours | Research, architecture, dataset preparation |
| 4–10 hours | Develop ML models |
| 10–15 hours | Satellite and GIS processing |
| 15–21 hours | Backend and API development |
| 21–26 hours | Frontend dashboard |
| 26–30 hours | Recommendation and optimization engine |
| 30–33 hours | Integration and testing |
| 33–36 hours | Final demo and presentation |

---

## 27. Team Responsibilities

For a four-member team:

**Member 1 – AI/ML Developer**

- Geological prospectivity model.
- Production forecasting.
- Equipment risk model.
- Model evaluation.

**Member 2 – Satellite/GIS Developer**

- Satellite data collection.
- Environmental index calculation.
- Spatial analysis.
- Interactive map layers.

**Member 3 – Backend Developer**

- FastAPI.
- Database.
- Data processing.
- Model integration.
- REST APIs.

**Member 4 – Frontend and Integration Developer**

- React dashboard.
- Data visualizations.
- Map integration.
- API integration.
- Final demonstration.

If the team has three members, combine GIS and ML responsibilities.

---

## 28. Testing and Validation

Testing will be conducted at multiple levels.

### 28.1 Functional Testing

- Dataset uploads.
- Dashboard loading.
- API functionality.
- Model prediction requests.
- Map visualization.
- Recommendation generation.

### 28.2 ML Testing

**Prospectivity model:** precision, recall, F1-score, ROC-AUC.

**Production model:** MAE, RMSE, forecast error.

**Equipment model:** precision, recall, false alarm rate.

### 28.3 Integration Testing

Verify that:

- Frontend communicates with backend.
- Backend accesses datasets.
- Models return valid predictions.
- Dashboard displays updated results.
- Recommendation engine uses the correct prediction inputs.

### 28.4 User Acceptance Testing

Demonstrate that a mining manager can:

1. View mining information.
2. Identify potential ore zones.
3. Understand production risks.
4. Review equipment issues.
5. Evaluate recommendations.
6. Compare alternative production scenarios.

---

## 29. Performance Evaluation Metrics

| Area | Metric |
|---|---|
| Prospectivity | F1-score and spatial validation |
| Production | MAE and RMSE |
| Equipment | Failure-risk classification metrics |
| Dashboard | Page response time |
| Recommendation | Constraint compliance |
| Data processing | Processing time |
| Usability | Task completion and user feedback |

Actual targets should be established after baseline testing and dataset assessment rather than assumed in advance.

---

## 30. Security and Data Governance

The platform should implement:

- Role-based access control.
- Secure authentication.
- Password hashing.
- HTTPS.
- Input validation.
- Dataset access restrictions.
- Audit logging.
- Secure database credentials.
- Model version tracking.

Geological and operational datasets may be commercially sensitive. Access should be restricted to authorized personnel.

---

## 31. Expected Outcomes

The proposed solution is expected to:

1. Improve the organization of geological information.
2. Support more efficient exploration targeting.
3. Improve visibility into production trends.
4. Identify potential shortfalls earlier.
5. Highlight equipment-related operational risks.
6. Improve environmental risk awareness.
7. Support more informed operational planning.
8. Provide a unified mining intelligence dashboard.
9. Enable comparison of alternative production scenarios.

---

## 32. Innovation and Competitive Advantage

The innovation of MANGAN-AI lies in integrating several technologies into one decision-support platform.

**Innovation 1: Multi-source Intelligence** — Combines geological, drilling, satellite, weather, and operational datasets.

**Innovation 2: Geospatial AI** — Uses geological and spatial features to identify areas with higher mineral prospectivity.

**Innovation 3: Predictive Production Intelligence** — Forecasts possible production shortfalls before they occur.

**Innovation 4: Environmental Intelligence** — Uses satellite-derived environmental indicators to assess potential mining disruptions.

**Innovation 5: Action-Oriented AI** — Provides operational recommendations rather than only presenting charts.

**Innovation 6: Scenario Simulation** — Allows decision-makers to compare alternative equipment and mining schedules.

---

## 33. Risks and Mitigation

| Risk | Mitigation |
|---|---|
| Lack of actual MOIL data | Use clearly labelled synthetic datasets |
| Insufficient geological samples | Demonstrate prospectivity, not certified reserves |
| Satellite cloud cover | Use quality filtering and radar data where appropriate |
| Missing operational records | Apply data validation and missing-value handling |
| Poor ML accuracy | Establish baselines and validate models |
| Limited development time | Prioritize core modules |
| API failures | Maintain local sample datasets |
| Unrealistic recommendations | Enforce operational and safety constraints |

---

## 34. Future Enhancements

Future development can include:

1. Integration with live mining equipment sensors.
2. Advanced 3D geological modelling.
3. Digital twin of mining operations.
4. Drone-based geological inspection.
5. Automated satellite image monitoring.
6. Advanced ore-grade estimation.
7. Reinforcement learning for mine scheduling research.
8. Real-time equipment telemetry.
9. Integration with enterprise resource planning systems.
10. Multi-mine production optimization.
11. Natural-language conversational mining assistant.
12. Automated operational reports.

---

## 35. Deployment Architecture

Recommended prototype deployment:

**Frontend:** React application hosted on Vercel.

**Backend:** FastAPI hosted on Render or another suitable cloud service.

**Database:** PostgreSQL with PostGIS.

**ML models:** Saved Python model artifacts loaded by the backend.

**Satellite processing:** Google Earth Engine for satellite feature generation.

**Deployment flow:**

```text
USER
  |
REACT APPLICATION
  |
FASTAPI BACKEND
  |
--------------------------
|          |           |
DATABASE   ML MODELS   GIS SERVICES
|          |           |
--------------------------
              |
       PREDICTION RESULTS
              |
        DASHBOARD OUTPUT
```

---

## 36. Demonstration Workflow

The final hackathon demonstration will follow this scenario.

**Scenario: A mining operation is expected to miss its monthly production target.**

1. Open the MANGAN-AI dashboard.
2. View the geological prospectivity map.
3. Identify a promising alternate mining zone supported by geological evidence.
4. Open the satellite intelligence screen and examine environmental conditions.
5. View the production forecast.
6. Identify a possible production shortfall.
7. Examine the equipment downtime risk.
8. Generate corrective action recommendations.
9. Run a production optimization scenario.
10. Compare the baseline and proposed production outcomes.

The demonstration should show how different data sources work together to support one operational decision.

---

## 37. Hackathon Presentation Structure

Recommended 10-slide presentation:

1. Title – MANGAN-AI.
2. Problem Statement.
3. Existing Challenges in Manganese Mining.
4. Proposed Solution.
5. System Architecture.
6. AI/ML and Satellite Technology.
7. Dashboard and Prototype Demonstration.
8. Innovation and Competitive Advantage.
9. Expected Impact and Scalability.
10. Conclusion and Future Scope.

**Suggested opening statement:**

"Mining decisions are only as effective as the information behind them. Today, geological exploration, production monitoring, environmental information, and equipment performance often exist in separate workflows. MANGAN-AI brings these intelligence sources together to help identify promising manganese zones, predict production shortfalls, and recommend corrective actions before operational losses occur."

---

## 38. Conclusion

MANGAN-AI proposes an integrated AI/ML and space-technology-based mining intelligence platform for MOIL Limited.

By combining geological information, satellite-derived environmental indicators, historical production, and equipment performance, the system will support mineral prospectivity analysis, production forecasting, operational risk detection, and intelligent decision-making.

The platform moves beyond traditional descriptive reporting by introducing predictive analytics and scenario-based recommendations.

Its modular design allows future integration with actual mining datasets, geological systems, equipment sensors, and enterprise applications.

MANGAN-AI aims to support smarter resource planning, improved operational efficiency, and more reliable manganese ore production.

---

## 39. References and Data Sources

1. ISRO – Indian Space Research Organisation: https://www.isro.gov.in/
2. Bhuvan – Indian Geo-platform: https://bhuvan.nrsc.gov.in/
3. Geological Survey of India: https://www.gsi.gov.in/
4. Indian Bureau of Mines: https://ibm.gov.in/
5. Copernicus Data Space: https://dataspace.copernicus.eu/
6. Google Earth Engine: https://earthengine.google.com/
7. NASA POWER: https://power.larc.nasa.gov/
8. USGS EarthExplorer: https://earthexplorer.usgs.gov/
9. Scikit-learn: https://scikit-learn.org/
10. XGBoost: https://xgboost.readthedocs.io/
11. FastAPI: https://fastapi.tiangolo.com/
12. PostgreSQL: https://www.postgresql.org/
13. PostGIS: https://postgis.net/
14. Google OR-Tools: https://developers.google.com/optimization
15. SHAP: https://shap.readthedocs.io/

---

**Documentation status:** Proposed technical design for a hackathon prototype. All illustrative results must be validated against actual datasets before being used for operational decisions. Section 24 has been expanded into an implementation-level technology stack, replacing the earlier summary table.

