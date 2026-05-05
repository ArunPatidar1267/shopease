# ⚡ ShopEase — Full-Stack E-Commerce Platform with DevOps

> A production-ready e-commerce application built with **React + Node.js + MongoDB**, fully containerized and deployed using a modern **DevOps pipeline** — Docker, Kubernetes, Jenkins CI/CD, SonarQube, Trivy, and ELK Stack monitoring.

---

## 🎯 Project Overview

ShopEase is a real, user-facing e-commerce platform where customers can:
- 🛍️ Browse 20+ products across 6 categories
- 🔍 Search and filter products by category, price, rating
- 🛒 Add to cart, adjust quantities, view totals
- 🔐 Register / Login with JWT authentication
- 💳 Place orders with address + payment selection
- 📦 View order history and status

**All backed by a complete DevOps stack** making it a perfect portfolio project.

---

## 🏗️ Architecture

```
                        ┌─────────────────────────────────────────────┐
                        │           Developer pushes code              │
                        └───────────────────┬─────────────────────────┘
                                            │ git push
                        ┌───────────────────▼─────────────────────────┐
                        │              Jenkins CI/CD                    │
                        │  ┌─────────────────────────────────────┐    │
                        │  │ Checkout → Install → SonarQube       │    │
                        │  │   → Quality Gate → Build Docker       │    │
                        │  │     → Trivy Scan → Push → Deploy K8s │    │
                        │  └─────────────────────────────────────┘    │
                        └───────────────────┬─────────────────────────┘
                                            │
              ┌─────────────────────────────▼──────────────────────────────┐
              │                    Kubernetes Cluster                        │
              │                                                              │
              │  ┌──────────────┐   ┌──────────────┐   ┌───────────────┐  │
              │  │   Frontend   │   │   Backend    │   │    MongoDB    │  │
              │  │ React/Nginx  │──▶│  Node.js x2  │──▶│   Database   │  │
              │  │  (2 pods)    │   │  + HPA(6max) │   │  (PVC 5Gi)  │  │
              │  └──────────────┘   └──────┬───────┘   └───────────────┘  │
              │                            │ logs                           │
              │          ┌─────────────────▼──────────────────────┐        │
              │          │          ELK Stack                       │        │
              │          │  Filebeat → Logstash → Elasticsearch    │        │
              │          │              └──────────► Kibana UI      │        │
              │          └─────────────────────────────────────────┘        │
              └────────────────────────────────────────────────────────────┘
```

---

## 🛠️ Full Tech Stack

| Layer         | Technology                                           |
|---------------|------------------------------------------------------|
| Frontend      | React 18, React Router v6, CSS3, Axios               |
| Backend       | Node.js, Express.js, JWT Auth, Winston Logger        |
| Database      | MongoDB, Mongoose ODM                                |
| CI/CD         | Jenkins (9-stage pipeline)                           |
| Containers    | Docker (multi-stage builds), Docker Compose          |
| Orchestration | Kubernetes (Deployments, HPA, PVC, Services)         |
| Code Quality  | SonarQube                                            |
| Security Scan | Trivy (image vulnerability scanning)                 |
| Monitoring    | ELK Stack (Elasticsearch + Logstash + Kibana)        |
| Log Shipping  | Filebeat                                             |
| Registry      | Docker Hub                                           |

---

## 📁 Project Structure

```
shopease/
├── backend/
│   ├── models/          # Mongoose models (User, Product, Order)
│   ├── routes/          # Express routes (auth, products, cart, orders)
│   ├── middleware/       # JWT auth middleware
│   ├── seed/            # Database seeder (20 products, 2 users)
│   ├── server.js        # Main Express app + Winston JSON logger
│   └── Dockerfile       # Multi-stage, non-root user
│
├── frontend/
│   ├── src/
│   │   ├── components/  # Navbar, ProductCard
│   │   ├── context/     # AppContext (Cart + Auth + Toast)
│   │   └── pages/       # Home, Shop, ProductDetail, Cart, Checkout, Orders
│   ├── public/
│   ├── nginx.conf       # Nginx config with React Router support
│   └── Dockerfile       # Multi-stage React build + Nginx
│
├── k8s/
│   └── deployment.yaml  # Full K8s manifests (all services + HPA + PVC)
│
├── elk/
│   ├── logstash/
│   │   ├── pipeline/    # Logstash pipeline (parse JSON logs → ES)
│   │   └── config/
│   └── filebeat/        # Filebeat config (ship logs to Logstash)
│
├── docker-compose.yml   # Full stack: app + MongoDB + ELK (7 services)
├── Jenkinsfile          # 9-stage CI/CD pipeline
├── sonar-project.properties
└── README.md
```

---

## 🚀 Quick Start

### Option 1 — Docker Compose (Easiest)

```bash
# Clone
git clone https://github.com/your-username/shopease.git
cd shopease

# Start all 7 services
docker-compose up --build -d

# Seed the database (run once after backend is healthy)
docker exec shopease-backend node seed/seed.js

# Access
# 🛒 App:           http://localhost:3000
# 🔌 API:           http://localhost:5000/api/health
# 📊 Kibana:        http://localhost:5601
# 🔍 Elasticsearch: http://localhost:9200
```

### Option 2 — Local Development (No Docker)

```bash
# Start MongoDB locally first, then:

# Backend
cd backend
cp ../.env.example .env    # edit as needed
npm install
npm run seed               # seed products & users
npm start                  # http://localhost:5000

# Frontend (new terminal)
cd frontend
echo "REACT_APP_API_URL=http://localhost:5000/api" > .env
npm install
npm start                  # http://localhost:3000
```

### Option 3 — Kubernetes

```bash
# Replace 'your-dockerhub' in k8s/deployment.yaml first, then:

kubectl apply -f k8s/deployment.yaml

# Check all pods are running
kubectl get pods -n shopease

# Get frontend URL
kubectl get svc shopease-frontend-svc -n shopease

# Get Kibana URL
kubectl get svc shopease-kibana-svc -n shopease
```

---

## 🔐 Demo Login

| Role  | Email                  | Password  |
|-------|------------------------|-----------|
| User  | demo@shopease.com      | demo1234  |
| Admin | admin@shopease.com     | admin1234 |

---

## 📡 API Endpoints

| Method | Endpoint            | Auth | Description                  |
|--------|---------------------|------|------------------------------|
| GET    | /api/health         | ❌   | Health check + DB status     |
| POST   | /api/auth/register  | ❌   | Register new user            |
| POST   | /api/auth/login     | ❌   | Login, returns JWT           |
| GET    | /api/auth/me        | ✅   | Get current user             |
| GET    | /api/products       | ❌   | List products (filter/sort)  |
| GET    | /api/products/featured | ❌ | Featured products           |
| GET    | /api/products/:id   | ❌   | Single product               |
| POST   | /api/cart/validate  | ❌   | Validate cart items + stock  |
| POST   | /api/orders         | ✅   | Place an order               |
| GET    | /api/orders/my      | ✅   | User's order history         |

---

## 🔁 CI/CD Pipeline (9 Stages)

```
1. Checkout          → Pull latest code from GitHub
2. Install Deps      → npm install (backend + frontend in parallel)
3. SonarQube         → Static code analysis for bugs & code smells
4. Quality Gate      → Fail pipeline if SonarQube gate not passed
5. Build Docker      → Multi-stage builds (backend + frontend in parallel)
6. Trivy Scan        → Scan images for HIGH/CRITICAL CVEs
7. Push to Hub       → Push versioned images to Docker Hub
8. Deploy K8s        → Rolling update on Kubernetes cluster
9. Smoke Test        → Health check to verify deployment
```

---

## 📊 ELK Stack Monitoring

| Service       | URL                   | Purpose                        |
|---------------|-----------------------|--------------------------------|
| Kibana        | http://localhost:5601 | Log dashboards & visualization |
| Elasticsearch | http://localhost:9200 | Log storage & search           |
| Logstash      | Port 5044             | Log processing pipeline        |
| Filebeat      | —                     | Ships logs from containers     |

**Logs collected:**
- HTTP request/response logs (Morgan)
- Application events (user login, order placed)
- Error logs with stack traces
- Docker container stdout/stderr

**Kibana Index:** `shopease-logs-*`

---

## 📝 Resume Bullet Points

> Copy-paste ready for your resume under **Projects**:

**ShopEase — Full-Stack E-Commerce Platform** *(React, Node.js, MongoDB, Docker, Kubernetes, Jenkins)*

- Built a fully functional e-commerce platform with React frontend, Node.js/Express REST API, and MongoDB — supporting user auth, product browsing, cart management, and order placement.
- Containerized the full stack (7 services) using multi-stage Docker builds and Docker Compose including MongoDB, ELK Stack monitoring, and the application.
- Deployed on Kubernetes with 2-replica backend Deployment, Horizontal Pod Autoscaler (2–6 replicas), Persistent Volumes for MongoDB and Elasticsearch, and a LoadBalancer Service.
- Built a 9-stage Jenkins CI/CD pipeline integrating SonarQube code quality gates and Trivy vulnerability scanning, automating the complete build-scan-push-deploy workflow.
- Implemented centralized monitoring using ELK Stack (Elasticsearch, Logstash, Kibana) with Filebeat to ship and analyze 1,000+ daily structured JSON log events from all services.

---

## 👤 Author

**Arun Patidar**
[LinkedIn](https://linkedin.com/in/arunpatidar6103) · [GitHub](https://github.com/arunpatidar1267) · arunpatidar6103@gmail.com
