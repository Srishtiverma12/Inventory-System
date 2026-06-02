

# InventoryPro — Inventory & Order Management System

<div align="center">

![Status](https://img.shields.io/badge/Status-Live-brightgreen?style=for-the-badge)
![Backend](https://img.shields.io/badge/Backend-FastAPI-009688?style=for-the-badge&logo=fastapi)
![Frontend](https://img.shields.io/badge/Frontend-React-61DAFB?style=for-the-badge&logo=react)
![Database](https://img.shields.io/badge/Database-PostgreSQL-336791?style=for-the-badge&logo=postgresql)
![Docker](https://img.shields.io/badge/Docker-Containerized-2496ED?style=for-the-badge&logo=docker)

</div>

---

## 🔗 Live Application URLs

| Service | URL |
|---------|-----|
| 🌐 **Live Frontend** | [https://inventory-system-virid-eta.vercel.app](https://inventory-system-virid-eta.vercel.app) |
| ⚙️ **Backend API** | [https://inventory-system-hpzg.onrender.com](https://inventory-system-hpzg.onrender.com) |
| 📄 **API Documentation (Swagger)** | [https://inventory-system-hpzg.onrender.com/docs](https://inventory-system-hpzg.onrender.com/docs) |
| 📦 **Docker Image — Backend** | [https://hub.docker.com/r/srishtiivermaa/inventory-backend](https://hub.docker.com/r/srishtiivermaa/inventory-backend) |
| 📦 **Docker Image — Frontend** | [https://hub.docker.com/r/srishtiivermaa/inventory-frontend](https://hub.docker.com/r/srishtiivermaa/inventory-frontend) |
| 💻 **GitHub Repository** | [https://github.com/Srishtiverma12/Inventory-System](https://github.com/Srishtiverma12/Inventory-System) |

---

## 📋 Project Overview

**InventoryPro** is a full-stack Inventory & Order Management System built to manage products, customers, orders, and inventory tracking with real-time stock validation and automatic stock management.

---

## 🛠️ Tech Stack

| Layer | Technology |
|-------|-----------|
| **Backend** | Python 3.11 · FastAPI · SQLAlchemy ORM |
| **Database** | PostgreSQL 15 |
| **Frontend** | React 18 · React Router v6 · Axios |
| **Containerization** | Docker · Docker Compose |
| **Backend Hosting** | Render |
| **Frontend Hosting** | Vercel |
| **Container Registry** | Docker Hub |

---

## ✅ Business Rules Implemented

| Rule | Implementation |
|------|---------------|
| 🔑 **Unique Product SKUs** | Database unique constraint + HTTP 400 error on duplicate |
| 📧 **Unique Customer Emails** | Database unique constraint + HTTP 400 error on duplicate |
| 📦 **Inventory Validation** | Stock checked before every order creation |
| 📉 **Automatic Stock Reduction** | Stock decremented atomically when order is placed |
| 🚫 **Insufficient Stock Block** | Orders with any item exceeding stock are rejected with clear error |
| ♻️ **Stock Restoration on Cancel** | Cancelling an order automatically restores product stock |

---

## 🚀 Quick Start — Run Locally with Docker

### Prerequisites
- [Docker Desktop](https://www.docker.com/products/docker-desktop/) installed and running

### Steps

```bash
# 1. Clone the repository
git clone https://github.com/Srishtiverma12/Inventory-System.git
cd Inventory-System

# 2. Copy environment file
cp .env.example .env

# 3. Build and start all services
docker compose up --build
```

### Access the Application

| Service | URL |
|---------|-----|
| Frontend UI | http://localhost:3000 |
| Backend API | http://localhost:8000 |
| API Docs | http://localhost:8000/docs |

> **Note:** First run may take 3–5 minutes to build all Docker images.

---

## 🐳 Docker Images

Pull and run the images directly from Docker Hub:

```bash
# Pull images
docker pull srishtiivermaa/inventory-backend
docker pull srishtiivermaa/inventory-frontend

# Run with Docker Compose
docker compose up
```

---

## 📁 Project Structure

```
Inventory-System/
├── docker-compose.yml          # Orchestrates all services
├── .env.example                # Environment variables template
├── README.md
│
├── backend/
│   ├── Dockerfile
│   ├── requirements.txt
│   ├── main.py                 # FastAPI app + all API routes
│   ├── models.py               # SQLAlchemy ORM models
│   ├── schemas.py              # Pydantic request/response schemas
│   └── database.py             # Database connection & session
│
└── frontend/
    ├── Dockerfile
    ├── nginx.conf
    ├── package.json
    └── src/
        ├── App.js              # Main app with routing
        ├── index.css           # Global professional styles
        ├── services/
        │   └── api.js          # Axios API service layer
        └── pages/
            ├── Dashboard.js    # Metrics & overview
            ├── Products.js     # Product CRUD
            ├── Customers.js    # Customer CRUD
            └── Orders.js       # Order management
```

---

## 📡 API Endpoints

### Products
| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/products` | List all products (supports `?search=`) |
| `POST` | `/products` | Create new product |
| `GET` | `/products/{id}` | Get product by ID |
| `PUT` | `/products/{id}` | Update product |
| `DELETE` | `/products/{id}` | Delete product |

### Customers
| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/customers` | List all customers (supports `?search=`) |
| `POST` | `/customers` | Create new customer |
| `GET` | `/customers/{id}` | Get customer by ID |
| `PUT` | `/customers/{id}` | Update customer |
| `DELETE` | `/customers/{id}` | Delete customer |

### Orders
| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/orders` | List all orders (supports `?status=`) |
| `POST` | `/orders` | Create new order |
| `GET` | `/orders/{id}` | Get order with items |
| `PUT` | `/orders/{id}` | Update order status |
| `DELETE` | `/orders/{id}` | Delete order |

### Dashboard
| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/dashboard` | Aggregated metrics & statistics |

---

## ⚙️ Environment Variables

All configuration is managed via environment variables — no hardcoded credentials.

```env
# PostgreSQL Configuration
POSTGRES_USER=inventory_user
POSTGRES_PASSWORD=your_secure_password
POSTGRES_DB=inventory_db

# Backend
DATABASE_URL=postgresql://user:password@host:5432/dbname
SECRET_KEY=your_secret_key

# Frontend
REACT_APP_API_URL=https://your-backend-url.onrender.com
```

---

## 🖥️ Features

- **Dashboard** — Real-time metrics: total products, customers, orders, revenue, low stock alerts, pending orders
- **Product Management** — Full CRUD with SKU uniqueness enforcement, stock tracking, category management
- **Customer Management** — Full CRUD with unique email enforcement
- **Order Management** — Multi-item orders with automatic stock validation, status tracking (Pending → Confirmed → Shipped → Delivered → Cancelled)
- **Professional UI** — Formal design with Playfair Display & Source Sans 3 fonts, navy & gold colour palette

---

## 🛑 Stopping the Application

```bash
# Stop containers
docker compose down

# Stop and remove database volume
docker compose down -v
```

---

<div align="center">
  Built with ❤️ using FastAPI · React · PostgreSQL · Docker
</div>
