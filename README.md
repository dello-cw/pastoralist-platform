# Pastoralist Digital Platform (PDP) 🐄

A digital marketplace connecting pastoralists in Kenya's ASAL regions with buyers for livestock and animal feeds.

## Features
- **Marketplace:** Buy and sell Cattle, Goats, Sheep, Camels.
- **Feed Store:** Buy and sell Hay, Supplements, and Fodder.
- **Role-Based Access:** Separate dashboards for Livestock Sellers, Feed Sellers, and Buyers.
- **Real-time Chat:** Direct messaging between buyers and sellers.
- **Order Management:** Track offers, accept/reject bids, and mark sales as complete.

## Tech Stack
- **Frontend:** React + Tailwind CSS (Vite)
- **Backend:** PHP (Native REST API)
- **Database:** MySQL
- **Authentication:** JWT + Role-based Access Control

## Setup Instructions

### 1. Database Setup
Import the SQL file located at `backend/database/migrations/create_tables.sql`.

### 2. Backend Config
Rename `backend/config/database.example.php` to `database.php` and update credentials.

### 3. Run Frontend
```bash
cd frontend
npm install
npm run dev
