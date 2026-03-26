# Mini AWS Managed Fleet System

A self-managing EC2 fleet system that monitors, heals, and scales automatically — no human intervention required.

Built to demonstrate the core concepts behind AWS fleet management at scale.

---

## Screenshots

### Fleet Dashboard
![Fleet Dashboard](docs/screenshots/dashboard.png)

### API Documentation
![API Docs](docs/screenshots/api-docs.png)

---

## What It Does

- Launches and manages EC2 instances via a REST API
- Monitors fleet health in real time via a React dashboard
- Auto-heals unhealthy instances using Lambda + CloudWatch
- Sends alerts via SNS when instances go down
- Logs all fleet events to DynamoDB
- Entire infrastructure provisioned with a single CloudFormation command

---

## Architecture

```
[React Dashboard] ←→ [FastAPI Backend] ←→ [AWS Services]
                                              ├── EC2 (fleet instances)
                                              ├── CloudWatch (monitoring)
                                              ├── Lambda (auto-healing)
                                              ├── SNS (alerts)
                                              ├── DynamoDB (state + events)
                                              └── CloudFormation (IaC)
```

---

## Tech Stack

| Layer | Technology | Why |
|---|---|---|
| Frontend | React + TypeScript | Component-based, real-time UI updates |
| Backend | Python + FastAPI | Fast, auto-generates API docs |
| Database | DynamoDB | Flexible schema, serverless, free tier |
| Monitoring | CloudWatch | Native AWS, zero extra setup |
| Auto-healing | Lambda | Event-driven, only runs when needed |
| Alerts | SNS | Native AWS, integrates with CloudWatch |
| Infrastructure | CloudFormation | Version-controlled, reproducible |

---

## Getting Started

### Prerequisites
- AWS account (free tier)
- Python 3.11+
- Node.js 18+
- AWS CLI configured

### 1. Deploy Infrastructure

```bash
aws cloudformation create-stack \
  --stack-name fleet-manager-stack \
  --template-body file://infrastructure/fleet-stack.yaml \
  --parameters ParameterKey=AlertEmail,ParameterValue=your@email.com \
  --capabilities CAPABILITY_NAMED_IAM \
  --region us-east-1
```

### 2. Start Backend

```bash
cd backend
python3 -m venv venv
source venv/bin/activate
pip install -r requirements.txt
uvicorn main:app --reload --port 8000
```

### 3. Start Frontend

```bash
cd frontend
npm install
npm start
```

### 4. Open Dashboard

- Dashboard: http://localhost:3000
- API Docs: http://localhost:8000/docs

---

## API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | /fleet/instances | List all fleet instances |
| POST | /fleet/launch | Launch new instance(s) |
| POST | /fleet/stop/{id} | Stop an instance |
| POST | /fleet/terminate/{id} | Terminate an instance |
| GET | /fleet/metrics/{id} | Get CPU metrics |
| GET | /health/ | Fleet health summary |
| GET | /events/ | Event history |

---

## Teardown

To stop all instances and avoid charges:

```bash
aws cloudformation delete-stack --stack-name fleet-manager-stack --region us-east-1
```

---

## Design Decisions

- **FastAPI over Flask** — auto-generates `/docs` page, faster, more modern
- **DynamoDB over RDS** — no fixed schema needed, generous free tier
- **CloudFormation over Terraform** — native AWS, no extra tooling required
- **Lambda for auto-healing** — event-driven, zero cost when idle
- **t3.micro instances** — free tier eligible in us-east-1

---

## Author

Built by **Alphiosjunior** as a portfolio project demonstrating AWS fleet management concepts.
