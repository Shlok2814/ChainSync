# ChainSync

### Enterprise-Grade Supply Chain & Inventory Management Platform

ChainSync is a high-performance, resilient inventory and supply chain tracking system. It leverages a decentralized Java Spring Boot microservices architecture and a responsive React/TypeScript frontend dashboard to coordinate multi-warehouse logistics in real time.

---

## ✨ Why ChainSync Stands Out

- **High-Concurrency Ready**: Distributed gateway routing, service discovery, and load-balancing ensure seamless uptime and low-latency API interactions.
- **Polyglot Storage & Audit Auditing**: Uses PostgreSQL for strict transactional double-entry accounting, MongoDB for chronological activity tracking, and Redis for rate-limiting and security controls.
- **Automated Workflows**: Smart triggers automatically calculate stock health, verify reorder limits, and track shipments from procurement to delivery.

---

## 🛠️ System Stack & Core Components

- **Backend Framework**: **Spring Boot (Java 21)** & **Spring Cloud** power our microservices ecosystem.
- **Frontend Dashboard**: Built with **React, TypeScript, and Vite** for a smooth, high-fidelity user interface.
- **Databases & Caching**: **PostgreSQL** (transactional data), **MongoDB** (audit log timelines), and **Redis** (session locks and rate limiting).
- **Microservices Architecture**: A 13-service decentralized matrix (Auth, Product, Inventory, Warehouse, Supplier, Purchase, Sales Order, Shipment, Notification, Audit, Analytics, and API Gateway) unified under **Netflix Eureka Discovery**.

---

## 🚀 How to Run Locally

Follow these quick steps to get the environment running on your machine:

### 1. Prerequisites
Make sure you have **JDK 21**, **Node.js (v20+)**, and **Docker Desktop** installed.

### 2. Build the Backend
Open a terminal in your project's root folder and run the automated setup script to build the project:
```powershell
Set-ExecutionPolicy -Scope Process -ExecutionPolicy Bypass
.\setup.ps1
```

### 3. Spin Up the Containers
With **Docker Desktop** running, launch the databases, frontend, and microservices:
```powershell
docker compose up --build -d
```

### 4. Seed the Databases
Run these commands in your terminal to load the sample demo datasets:

* **PostgreSQL Seeding**:
  ```powershell
  cmd /c "docker exec -i postgres-db psql -U postgres -d supplyflow_db < seed_data.sql"
  ```
* **MongoDB Seeding**:
  ```powershell
  cmd /c "docker exec -i mongo-db mongosh supplyflow_db < seed_mongo.js"
  ```

### 5. Access the Platform
* **Web UI URL**: [http://localhost](http://localhost)
* **Default Admin Credentials**:
  - **Email**: `superadmin@supplyflow.com`
  - **Password**: `admin123`
