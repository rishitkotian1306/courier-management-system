# Courier Management System (`courier_db`)

An interactive web portal and operational command center built from the **Courier Management System** MySQL DBMS project documentation.

## Features
- **Overview & Live KPIs**: 14 normalized tables, 72 baseline records, ₹3,050 baseline revenue, 3,750 kg fleet capacity, and 4.2/5 customer rating.
- **360° Live Courier Tracker**: Relational dossier joining `Couriers`, `Customers`, `Shipments`, `Routes`, `Tracking`, `Delivery`, `Delivery_Staff`, `Payments`, `Insurance`, `Feedback`, and `Complaints`, with interactive stage progression.
- **Maharashtra Corridor Network**: Interactive SVG hub map linking **Mumbai (400001)**, **Pune (411001)**, **Nashik (422001)**, **Thane (400601)**, and **Panvel (410206)** (`636.0 km` total route span).
- **14-Table Interactive Database Explorer**: Real-time filtering, column sorting, schema inspection, and `CREATE TABLE` / `INSERT INTO` SQL code views.
- **SQL Constraints & Query Lab**: Interactive query runner plus live courier booking simulator.
- **MySQL Script**: Ready-to-import [`courier_db.sql`](./courier_db.sql).

## Project Structure
```text
Courier-Management-System/
├── index.html          # Main application entry point (works directly via file:// or HTTP)
├── courier_db.sql      # Complete MySQL schema, seed data, constraints, and SELECT queries
├── css/
│   └── styles.css      # Subtle alabaster & sage-teal UI with smooth scroll animations
└── js/
    ├── data.js         # Exact 14-table dataset (72 records) & schema definitions
    └── app.js          # Interactive tracker, SVG map, SQL lab & animation choreography
```

## Quick Start
Open `index.html` directly in any modern browser, or serve the folder locally with any static HTTP server.

## Project Members
1. Atharva Kadam
2. Aaryan Kochale
3. Rishit Kotian
4. Aryan Lad
5. Naveen Yadav
6. Mohit Yeole
