# 🛡️ FINGUARD Sentinel (LineageGuard)

Real-time data lineage risk intelligence platform for detecting and assessing the impact of schema changes across data systems.

---

## 🚀 Why this matters

Schema changes break pipelines silently.

This system:
- Detects changes in real-time
- Understands downstream impact via lineage
- Quantifies financial risk
- Generates AI-driven decisions
- Automates incident response

---

## ⚙️ Features

### 🔍 Detection
- Webhook-based schema change ingestion

### 🔗 Lineage Intelligence
- OpenMetadata integration
- Downstream dependency mapping

### ⚠️ Risk Engine
- LOW / MEDIUM / HIGH classification
- Financial exposure estimation ($1K → $100K+)

### 🧠 AI Insight
- Business impact explanation
- Reasoning + confidence score
- Recommended action

### 🚨 Automation Layer
- Incident ID generation
- Alert dispatch simulation
- SLA escalation timer (15 min)
- System decision engine

### 📊 Dashboard
- Real-time updates (SSE)
- Risk scoring (0–10)
- Downstream impact view
- Alert banners

---

## 🧠 Architecture
Webhook → FastAPI → Lineage → Risk Engine → AI → SSE → Dashboard

---

## ▶️ Run Locally

```bash
pip install -r requirements.txt
uvicorn app.main:app --reload

open http://localhost:8000

---

## ⚡ Simulate Events

Use UI:
Trigger Raw Transactions
Trigger Fraud Alert

| Metric           | Value                                          |
| ---------------- | ---------------------------------------------- |
| Risk Score       | 7/10                                           |
| Financial Impact | $10K – $100K                                   |
| Impacted Systems | processed_transactions, reconciliation_reports |
| Decision         | Immediate review required                      |
