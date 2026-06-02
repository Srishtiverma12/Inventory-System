# InventoryPro — Inventory & Order Management System

A production-ready full-stack application for managing products, customers, orders, and inventory tracking.

## Tech Stack

| Layer     | Technology                        |
|-----------|-----------------------------------|
| Backend   | Python 3.11 · FastAPI · SQLAlchemy|
| Database  | PostgreSQL 15                     |
| Frontend  | React 18 · React Router v6        |
| Container | Docker · Docker Compose           |

---

## Prerequisites

- [Docker Desktop](https://www.docker.com/products/docker-desktop/) (includes Docker Compose)
- Git (optional)

---

## Quick Start (Recommended)

### 1. Clone or unzip the project

```bash
cd inventory-system
```

### 2. Copy the environment file

```bash
cp .env.example .env
```

Edit `.env` if you want to change passwords or API URLs (defaults work for local development).

### 3. Start all services

```bash
docker compose up --build
```

This starts:
- **PostgreSQL** on port `5432`
- **Backend API** on port `8000` → http://localhost:8000
- **Frontend** on port `3000` → http://localhost:3000

Wait ~30 seconds for all services to initialise.

### 4. Open the application

- **Frontend UI**: http://localhost:3000
- **API Docs (Swagger)**: http://localhost:8000/docs
- **API Docs (ReDoc)**: http://localhost:8000/redoc

---

## Running Without Docker (Development)

### Backend

```bash
cd backend
python -m venv venv
source venv/bin/activate      # Windows: venv\Scripts\activate
pip install -r requirements.txt

# Set environment variable
export DATABASE_URL=postgresql://inventory_user:inventory_pass@localhost:5432/inventory_db

uvicorn main:app --reload --port 8000
```

### Frontend

```bash
cd frontend
npm install
REACT_APP_API_URL=http://localhost:8000 npm start
```

---

## Business Rules Implemented

| Rule | Implementation |
|------|---------------|
| Unique Product SKUs | DB unique constraint + 400 error on duplicate |
| Unique Customer Emails | DB unique constraint + 400 error on duplicate |
| Stock Validation | Order creation checks each item's available stock |
| Auto Stock Reduction | Stock decremented atomically when order is placed |
| Insufficient Stock Block | Orders with any item exceeding stock are rejected |
| Stock Restoration | Cancelling an order restores product stock |

---

## API Endpoints

### Products
- `GET    /products` — List all products (supports `?search=`)
- `POST   /products` — Create product
- `GET    /products/{id}` — Get product
- `PUT    /products/{id}` — Update product
- `DELETE /products/{id}` — Delete product

### Customers
- `GET    /customers` — List all customers (supports `?search=`)
- `POST   /customers` — Create customer
- `GET    /customers/{id}` — Get customer
- `PUT    /customers/{id}` — Update customer
- `DELETE /customers/{id}` — Delete customer

### Orders
- `GET    /orders` — List all orders (supports `?status=`)
- `POST   /orders` — Create order
- `GET    /orders/{id}` — Get order with items
- `PUT    /orders/{id}` — Update order status
- `DELETE /orders/{id}` — Delete order

### Dashboard
- `GET    /dashboard` — Aggregated metrics

---

## Deployment (Free Hosting)

### Backend → [Railway](https://railway.app) or [Render](https://render.com)

1. Create an account and connect your GitHub repo
2. Add a PostgreSQL plugin
3. Set environment variable: `DATABASE_URL` from the database plugin
4. Deploy the `/backend` directory

### Frontend → [Vercel](https://vercel.com) or [Netlify](https://netlify.com)

1. Connect your GitHub repo
2. Set build command: `npm run build`
3. Set `REACT_APP_API_URL` to your deployed backend URL
4. Deploy the `/frontend` directory

### Docker Image → [Docker Hub](https://hub.docker.com)

```bash
# Build and push backend
docker build -t yourusername/inventorypro-backend ./backend
docker push yourusername/inventorypro-backend

# Build and push frontend
docker build -t yourusername/inventorypro-frontend ./frontend
docker push yourusername/inventorypro-frontend
```

---

## Project Structure

```
inventory-system/
├── docker-compose.yml
├── .env.example
├── README.md
├── backend/
│   ├── Dockerfile
│   ├── requirements.txt
│   ├── main.py          # FastAPI app + all routes
│   ├── models.py        # SQLAlchemy ORM models
│   ├── schemas.py       # Pydantic request/response schemas
│   └── database.py      # DB connection & session
└── frontend/
    ├── Dockerfile
    ├── nginx.conf
    ├── package.json
    └── src/
        ├── App.js
        ├── index.js
        ├── index.css
        ├── services/
        │   └── api.js
        └── pages/
            ├── Dashboard.js
            ├── Products.js
            ├── Customers.js
            └── Orders.js
```

---

## Stopping the Application

```bash
docker compose down          # Stop and remove containers
docker compose down -v       # Also removes the database volume
```
