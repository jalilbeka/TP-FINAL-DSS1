<div align="center">

<!-- Custom SVG Hero Crest -->
<img src="assets/images/crest.svg" alt="DSS University WSM Decision Compass" width="72" height="72" />

# DSS University — Specialization Decision Support System

**Multi-Criteria Academic Orientation & Track Selection Platform (`P1`–`P4`)**  
*University 8 Mai 1945 Guelma · Department of Computer Science · 3rd Year ISIL (2025/2026)*

[![PHP 8.x](https://img.shields.io/badge/PHP-8.x%20PDO-777BB4?style=for-the-badge&logo=php&logoColor=white)](https://www.php.net/)
[![MySQL](https://img.shields.io/badge/MySQL-MariaDB-4479A1?style=for-the-badge&logo=mysql&logoColor=white)](https://www.mysql.com/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind-CSS%20v3-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![Chart.js](https://img.shields.io/badge/Chart.js-4.4.0-FF6384?style=for-the-badge&logo=chartdotjs&logoColor=white)](https://www.chartjs.org/)
[![WSM Engine](https://img.shields.io/badge/Model-Weighted%20Sum%20(WSM)-6366F1?style=for-the-badge)](./models/WSMModel.php)
[![Gemini AI](https://img.shields.io/badge/AI%20Assistant-Gemini%20API-E5A93B?style=for-the-badge&logo=googlegemini&logoColor=white)](./api/chat.php)
[![Bilingual](https://img.shields.io/badge/i18n-EN%20%7C%20FR-22C55E?style=for-the-badge)](./assets/js/i18n.js)

[Features](#-key-features) • [Screenshots](#-live-interface-screenshots) • [DSS Architecture](#-3-component-dss-architecture) • [WSM Math](#-mathematical-formulation-wsm) • [API](#-restful-api-reference) • [Quick Start](#-installation--quick-start)

</div>

---

## 📌 Project Overview

Choosing a computer science specialization is a multi-criteria decision problem involving competing personal aptitudes, academic difficulty, and career goals. **DSS University** is a full-stack **Decision Support System (DSS)** built around **Simon's (1960) 4-Phase Decision-Making Process** (*Intelligence → Design → Choice → Review*) and the **Weighted Sum Model (WSM)**.

Rather than acting as an opaque "black box", the platform exposes every computational step—from raw `1–10` evaluation inputs to min/max column normalization, weight normalization, weighted criterion contributions, tie detection, interactive *What-If* weight simulation, printable orientation dossiers, and an optional context-aware Gemini AI assistant.

---

## ✨ Key Features

| Module | Highlights |
|---|---|
| **Scenic Pathway Gateway** | Full-bleed campus hero with interactive modal login/registration, bilingual `EN \| FR` switcher, and Dark/Light theme toggle. |
| **Simon's 4-Phase Workflow** | Guided *Intelligence → Design → Choice → Review* dashboard framing the DSS as an objective decision aid, never a black box. |
| **4×6 Evaluation Matrix** | Color-coded (`1–10`) interactive scoring grid across 4 CS specializations (`P1`–`P4`) and 6 criteria with live validation and reset. |
| **Transparent WSM Engine** | Decoupled server-side [`WSMModel`](models/WSMModel.php) + client preview [`wsm.js`](assets/js/wsm.js) with full *Raw → Normalized → Weighted* step inspection. |
| **What-If Sensitivity Simulation** | Live weight override simulation (`POST api/calculate.php`) to test how changing criterion priorities impacts specialization rankings. |
| **Visual Analytics (Chart.js)** | Synchronized `0–10` Score Bar Chart and 6-axis Raw Criteria Profile Radar Chart with theme-aware palettes. |
| **Official Orientation Dossier** | Printable standalone HTML/JSON academic orientation report generated via [`api/report.php`](api/report.php). |
| **Gemini AI Orientation Assistant** | Rate-limited, server-side Gemini chatbot ([`api/chat.php`](api/chat.php)) aware of the active language and tab context. |
| **Role-Based Governance** | **Student** workspace (self-evaluation, results, dossier) and **Admin** workspace (CRUD for students, specializations, criteria weights, and cohort review). |

---

## 📸 Live Interface Screenshots

> *Captured directly from the running application (`Dark` & `Light` themes).*

### 1. Scenic Pathway Landing & Authentication Gateway
<div align="center">
  <img src="assets/images/screenshots/landing.png" alt="DSS University Scenic Pathway Landing Page" width="92%" />
  <br/>
  <sub><b>Scenic Pathway Hero</b> — Full-bleed campus backdrop, flowing track-waypoint ribbon, bilingual toggle, and modal Sign In / Register gateway.</sub>
</div>

### 2. Dashboard, Evaluation Matrix, Transparent WSM & Analytics
<table>
  <tr>
    <td width="50%" align="center">
      <img src="assets/images/screenshots/dashboard.png" alt="Dashboard Overview with Simon's Decision-Making Process" />
      <br/>
      <b>Dashboard Overview (Dark Mode)</b><br/>
      <sub>Custom WSM Decision Compass emblem, Simon's 4-phase workflow, and live completion metrics.</sub>
    </td>
    <td width="50%" align="center">
      <img src="assets/images/screenshots/evaluation-matrix.png" alt="4x6 Evaluation Matrix" />
      <br/>
      <b>4×6 Evaluation Matrix</b><br/>
      <sub>Color-coded <code>1–10</code> score inputs with optimization direction (<code>↑ MAX</code> / <code>↓ MIN</code>) and criterion weights.</sub>
    </td>
  </tr>
  <tr>
    <td width="50%" align="center">
      <img src="assets/images/screenshots/results-ranking.png" alt="Results & Transparent WSM Breakdown" />
      <br/>
      <b>Results & Transparent WSM Breakdown</b><br/>
      <sub>Official server WSM calculation, <code>Raw → Norm → Weighted</code> tabs, and Orientation Dossier export.</sub>
    </td>
    <td width="50%" align="center">
      <img src="assets/images/screenshots/results-charts.png" alt="Score Bar Chart and Criteria Radar Chart" />
      <br/>
      <b>Visual Analytics (Chart.js)</b><br/>
      <sub><code>0–10</code> Score Bar Chart aligned with the ranking table and Criteria Profile Radar comparison.</sub>
    </td>
  </tr>
</table>

### 3. Dual-Theme Support (Light Mode Showcase)
<div align="center">
  <img src="assets/images/screenshots/light-mode.png" alt="DSS University Light Mode Results View" width="92%" />
  <br/>
  <sub><b>Light Mode Interface</b> — High-contrast daylight palette with instant Dark/Light switching and zero page reloads.</sub>
</div>

---

## 🏗️ 3-Component DSS Architecture

The codebase follows the classic **3-Component DSS Architecture** separating data persistence, mathematical modeling, and user interaction:

```mermaid
flowchart LR
    subgraph HMI["🖥️ Human-Machine Interface (Frontend)"]
        UI["index.php & style.css<br/>Scenic Gateway · Matrix · Dashboard"]
        JS["app.js · auth.js · i18n.js<br/>charts.js · wsm.js · chatbot.js"]
    end

    subgraph MB["⚙️ Model Base & Services (PHP 8)"]
        WSM["models/WSMModel.php<br/>Min/Max Normalization · Tie Detection"]
        API["RESTful JSON APIs<br/>calculate.php · report.php · chat.php"]
        AI["includes/gemini.php<br/>Rate-Limited AI Advisor"]
    end

    subgraph IB["🗄️ Information Base (MySQL / MariaDB)"]
        DB[("dss_university<br/>users · students · specializations<br/>criteria · evaluations")]
    end

    UI <--> JS
    JS <-->|Fetch JSON| API
    API <--> WSM
    API <--> AI
    API <-->|PDO Prepared Statements| DB

    classDef hmiNode fill:#12121a,stroke:#6366f1,stroke-width:1.5px,color:#f0f0f5;
    classDef mbNode fill:#16162a,stroke:#E5A93B,stroke-width:1.5px,color:#f0f0f5;
    classDef ibNode fill:#0f172a,stroke:#22c55e,stroke-width:1.5px,color:#f0f0f5;
    class UI,JS hmiNode;
    class WSM,API,AI mbNode;
    class DB ibNode;
```

### 🎯 UML Use Case Diagram

```mermaid
flowchart LR
    subgraph Actors["👥 System Actors"]
        Student["🎓 Student<br/>(Orientation Candidate)"]
        Admin["👨‍💼 Administrator<br/>(Academic Department)"]
    end

    subgraph DSS["🏫 DSS University System Boundary"]
        direction TB
        subgraph Mod_Auth["Authentication & Preferences"]
            UC_Register(["Register Account"])
            UC_Login(["Log In / Authenticate"])
            UC_Prefs(["Toggle Dark/Light & EN/FR"])
        end

        subgraph Mod_WSM["WSM Decision Engine & Analytics"]
            UC_Browse(["Browse Tracks P1–P4 & Criteria"])
            UC_Matrix(["Score 4×6 Evaluation Matrix"])
            UC_RunWSM(["Execute Transparent WSM"])
            UC_WhatIf(["Run What-If Weight Simulation"])
            UC_Charts(["Explore Bar & Radar Charts"])
            UC_Dossier(["Print / Export Orientation Dossier"])
            UC_Chat(["Ask Gemini Orientation Chatbot"])
        end

        subgraph Mod_Admin["Administrative Governance"]
            UC_ManageStudents(["Manage Students (CRUD)"])
            UC_ManageSpec(["Manage Specializations (CRUD)"])
            UC_ManageCrit(["Manage Criteria & Weights (CRUD)"])
            UC_ReviewAll(["Review Any Student Matrix & WSM"])
        end
    end

    Student --> UC_Register
    Student --> UC_Login
    Student --> UC_Prefs
    Student --> UC_Browse
    Student --> UC_Matrix
    Student --> UC_RunWSM
    Student --> UC_WhatIf
    Student --> UC_Dossier
    Student --> UC_Chat

    Admin --> UC_Login
    Admin --> UC_Prefs
    Admin --> UC_ManageStudents
    Admin --> UC_ManageSpec
    Admin --> UC_ManageCrit
    Admin --> UC_ReviewAll

    UC_RunWSM -.->|«extend»| UC_Charts
    UC_ReviewAll -.->|«include»| UC_RunWSM

    classDef actorNode fill:#1e293b,stroke:#3b82f6,stroke-width:2px,color:#f8fafc;
    classDef ucNode fill:#0f172a,stroke:#64748b,stroke-width:1.5px,color:#f1f5f9;
    classDef highlightNode fill:#1e1b4b,stroke:#818cf8,stroke-width:2px,color:#ffffff;

    class Student,Admin actorNode;
    class UC_Register,UC_Login,UC_Prefs,UC_Browse,UC_Matrix,UC_WhatIf,UC_Dossier,UC_Chat,UC_ManageStudents,UC_ManageSpec,UC_ManageCrit,UC_ReviewAll ucNode;
    class UC_RunWSM,UC_Charts highlightNode;
```

---

## 📐 Mathematical Formulation (WSM)

Implemented in [`models/WSMModel.php`](models/WSMModel.php) (server source of truth) and mirrored in [`assets/js/wsm.js`](assets/js/wsm.js) (instant client preview):

Given $m$ specializations $A_i$ ($i = 1, \dots, m$), $n$ criteria $C_j$ ($j = 1, \dots, n$), raw score matrix $X = [x_{ij}]$ with $x_{ij} \in [1, 10]$, and weights $w_j$:

1. **Weight Normalization** (ensures $\sum w'_j = 1.00$ even during *What-If* simulations):
   $$w'_j = \frac{w_j}{\sum_{k=1}^{n} w_k}$$

2. **Column-Wise Min/Max Normalization**:
   - **Maximize (Benefit criteria, e.g., Programming, Career Opportunities):**
     $$r_{ij} = \frac{x_{ij}}{\max_k x_{kj}}$$
   - **Minimize (Cost criteria, e.g., Difficulty):**
     $$r_{ij} = \frac{\min_k x_{kj}}{x_{ij}}$$

3. **Weighted Aggregation & `0–10` Score**:
   $$v_{ij} = w'_j \cdot r_{ij}, \qquad S_i = \sum_{j=1}^{n} v_{ij} \in [0, 1], \qquad \text{Score}_{10} = 10 \cdot S_i$$

4. **Ranking & Tie Detection**:
   - Specializations are ranked in descending order of $S_i$.
   - Scores within $\epsilon = 0.0001$ (`WSMModel::TIE_EPSILON`) are explicitly flagged as **Tied** (including first-place ties).

---

## 📂 Project Structure

```text
dss-university/
├── api/
│   ├── auth.php                 # Session login, registration, logout, status check
│   ├── calculate.php            # Server WSM calculation & What-If weight simulation
│   ├── chat.php                 # Rate-limited Gemini AI chatbot endpoint
│   ├── criteria.php             # Criteria CRUD (weights & maximize/minimize type)
│   ├── evaluations.php          # Student evaluation matrix GET / bulk upsert / delete
│   ├── report.php               # JSON & printable HTML orientation dossier generator
│   ├── specializations.php      # Specializations CRUD (P1–P4)
│   └── students.php             # Student profile management (CRUD)
├── assets/
│   ├── css/style.css            # Design tokens, dark/light themes, matrix & print styles
│   ├── images/screenshots/      # README showcase screenshots
│   ├── img/                     # Scenic pathway campus & library photography
│   └── js/
│       ├── app.js               # Main SPA controller, matrix, transparent WSM & What-If UI
│       ├── auth.js              # Auth modal, password visibility toggle, validation
│       ├── charts.js            # Chart.js bar (0–10) & radar comparison visualizations
│       ├── chatbot.js           # Floating AI orientation assistant widget
│       ├── i18n.js              # Bilingual EN / FR translation dictionary
│       └── wsm.js               # Client-side WSM preview calculator
├── config/database.php          # Singleton PDO MySQL connection
├── database/
│   ├── schema.sql               # 5-table relational schema (users, students, specializations, criteria, evaluations)
│   └── seed.php                 # Automated DB creator, schema loader & bcrypt seeder
├── includes/
│   ├── env.php                  # Lightweight .env loader
│   ├── gemini.php               # Google Gemini REST API client
│   └── helpers.php              # CORS, session auth guards, JSON response helpers
├── models/WSMModel.php          # Decoupled WSM calculation & tie-detection engine
├── .env.example                 # Template for optional Gemini AI configuration
└── index.php                    # Scenic pathway landing page & SPA dashboard shell
```

---

## 🔌 RESTful API Reference

| Endpoint | Methods | Purpose |
|---|---|---|
| `api/auth.php` | `POST`, `GET` | Authenticate (`login`, `register`, `logout`, `check`) |
| `api/students.php` | `GET`, `POST` | List own/all students; Admin `create`, `update`, `delete` |
| `api/specializations.php` | `GET`, `POST` | List specializations (`P1`–`P4`); Admin CRUD |
| `api/criteria.php` | `GET`, `POST` | List criteria with `type` & `weight`; Admin CRUD |
| `api/evaluations.php` | `GET`, `POST` | Retrieve student matrix; bulk `save` / `delete` scores |
| `api/calculate.php` | `GET`, `POST` | Run official server WSM ranking or *What-If* custom weight simulation |
| `api/report.php` | `GET` | Generate orientation dossier (`format=json` or printable `format=html`) |
| `api/chat.php` | `POST` | Send message + session history to Gemini AI assistant |

---

## 🚀 Installation & Quick Start

### Prerequisites
- [XAMPP](https://www.apachefriends.org/) (Apache + PHP 8.x + MySQL / MariaDB)

### 1. Clone into `htdocs`
```bash
cd C:/xampp/htdocs
git clone https://github.com/jalilbeka/TP-FINAL-DSS1.git dss-university
cd dss-university
```

### 2. Configure Optional Gemini AI Chatbot
```bash
cp .env.example .env
# Edit .env and set GEMINI_API_KEY=your_api_key_here
```

### 3. Initialize & Seed the Database
Start **MySQL** in XAMPP, then run:
```bash
php database/seed.php
```
*(Creates `dss_university`, applies `database/schema.sql`, and inserts sample users, specializations `P1`–`P4`, 6 criteria, and evaluation scores.)*

### 4. Launch the Application
Start **Apache** in XAMPP (or run `php -S localhost:8099`) and open:
```text
http://localhost/dss-university/
```

### Default Credentials

| Role | Username | Password | Capabilities |
|---|---|---|---|
| **Admin** | `admin` | `admin123` | Manage students, specializations, criteria & weights; inspect any student's WSM results. |
| **Student** | `student` | `student123` | Fill/edit the 4×6 evaluation matrix, run WSM & *What-If* simulations, export dossier. |

---

<div align="center">
  <sub>University 8 Mai 1945 Guelma · Department of Computer Science · Module Decision Support Systems (3rd Year ISIL) · 2025/2026</sub>
</div>
