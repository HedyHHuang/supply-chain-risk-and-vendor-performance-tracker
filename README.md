# Supply Chain Risk and Vendor Performance Tracker

## Author

Han Huang

## Course

**Course:** CS5610 Web Development  
**Class Link:**
https://johnguerra.co/classes/webDevelopment_online_summer_2026/

## Live Website

[Open the deployed application](https://supply-chain-risk-backend.onrender.com)

## Project Objective

The Supply Chain Risk and Vendor Performance Tracker is a full-stack web application designed to help supply chain users track purchase order risks and evaluate vendor performance in one system.

Users can record purchase order information, monitor late deliveries, quantity shortages, quality issues, corrective actions, and unresolved order problems. Purchase order data is also connected to vendor scorecards so that delivery and quality performance can be calculated automatically.

The goal of the project is to make supplier evaluation more consistent, traceable, and useful by connecting operational purchase order data with vendor performance reviews.

---

## Features

### User Authentication

- Register a new account
- Log in and log out securely
- Maintain authenticated sessions using Passport.js

### Order Risk Tracking

- Create purchase orders
- Update existing orders
- Delete order records
- Filter orders by vendor, risk level, and status
- Automatically calculate order risk levels
- View paginated order records
- Bulk upload purchase orders from CSV files
- Validate uploaded order data
- Detect duplicate PO numbers

### Vendor Performance Scorecards

- Create vendor scorecards
- Update scorecards
- Delete scorecards
- Filter scorecards by vendor or performance rating
- Prevent duplicate vendor scorecards
- Automatically calculate Delivery Score from purchase order delivery and quantity performance
- Automatically calculate Quality Score from purchase order quality performance
- Enter Cost & Commercial, Service & Responsiveness, and Compliance & Reliability scores manually
- Automatically calculate the weighted Overall Score
- Automatically assign a performance rating
- Select evaluation periods of 30, 90, or 180 days, or use a custom date range
- Review purchase orders that contribute to vendor performance scores through PO Performance Evidence
- View paginated scorecard records

---

## Vendor Scoring Model

Vendor scorecards combine automatically calculated purchase order performance with manually entered supplier evaluation criteria.

### Automatically Calculated

- **Delivery — 30%**
    - Based on on-time delivery performance
    - Includes quantity fulfillment performance
- **Quality — 30%**
    - Based on purchase orders with or without quality issues

### Manually Evaluated

- **Cost & Commercial — 20%**
- **Service & Responsiveness — 10%**
- **Compliance & Reliability — 10%**

The application calculates the weighted overall score automatically.

Performance ratings are:

- **Excellent:** 90–100
- **Good:** 80–89.9
- **Fair:** 70–79.9
- **Needs Improvement:** Below 70

If there is not enough purchase order data for the selected evaluation period, the automatic scores display as **N/A** and the rating displays as **Not Enough Data**.

---

## User Personas

### Cindy — Supply Chain Planner

Cindy manages purchase orders from multiple vendors and products. She needs one place to monitor delivery issues, quantity shortages, quality problems, corrective actions, and order status.

### Hedy — Sourcing Manager

Hedy evaluates supplier performance. She wants to combine operational purchase order data with commercial and service evaluations so that she can identify strong suppliers and vendors that may require corrective action.

---

## User Stories

### Order Risk Tracking

As a supply chain planner, I want to record, review, update, delete, filter, and bulk upload purchase order information so that I can identify unresolved supply risks and follow up with vendors efficiently.

### Vendor Performance Scorecards

As a sourcing manager, I want to create, review, update, delete, and filter vendor scorecards so that I can evaluate supplier performance using both purchase order data and manual supplier evaluation criteria.

### Authentication

As a user, I want to register, log in, stay logged in during my session, and log out securely so that only authorized users can access the application.

---

## Application Pages

### Login and Registration

Users can:

- Register a new account
- Log in
- Log out
- Maintain an authenticated session

### Orders

Users can:

- Record purchase order information
- Update and delete order records
- Bulk upload purchase orders using CSV files
- Filter orders by vendor, risk level, and status
- Review automatically calculated risk levels
- Browse orders with pagination

### Vendor Scorecards

Users can:

- Create, update, and delete vendor scorecards
- Enter Cost & Commercial scores
- Enter Service & Responsiveness scores
- Enter Compliance & Reliability scores
- Review automatically calculated Delivery and Quality scores
- Review automatically calculated Overall Scores
- Review automatically generated performance ratings
- Change the vendor evaluation period
- Review PO Performance Evidence supporting the calculated scores
- Filter vendor scorecards
- Browse scorecards with pagination

---

## Screenshots

### Login Page

![Login Page](design/login-page.png)

### Orders Page

![Orders Page](design/orders-page.png)

### Vendor Scorecards

![Vendor Scorecards](design/scorecards-page.png)

---

## Technology Stack

### Frontend

- React
- JavaScript (ES6)
- HTML5
- CSS3
- Inter typeface
- PropTypes
- Fetch API
- Vite

### Backend

- Node.js
- Express

### Database

- MongoDB Atlas
- MongoDB Node.js Driver

### Authentication

- Passport Local Authentication
- Express Session

### Development and Quality Tools

- ESLint
- Prettier
- Git
- GitHub

---

## Project Structure

### Backend

- `backend/server.js` — Starts the Express server and serves the React application.
- `backend/auth/passportConfig.js` — Configures Passport Local authentication.
- `backend/db/mongoConnection.js` — Connects to MongoDB Atlas.
- `backend/routes/auth.js` — Authentication APIs.
- `backend/routes/orders.js` — Order management APIs.
- `backend/routes/scorecards.js` — Vendor scorecard APIs.
- `backend/scripts/seedDatabase.js` — Generates synthetic MongoDB data for the project.

### Frontend

- `frontend/src/App.jsx` — Main React application.
- `frontend/src/components/` — Reusable React components.
- `frontend/src/services/` — API request functions.
- `frontend/src/utils/calculateRisk.js` — Calculates purchase order risk levels.
- `frontend/src/utils/calculateVendorPerformance.js` — Calculates vendor delivery, quality, overall score, rating, and PO performance evidence.
- `frontend/src/assets/` — Static frontend assets.

### Design

- `design/design.md` — Project design document.
- `design/P3-mockup.png` — Project mockup.
- `design/login-page.png` — Login page screenshot.
- `design/orders-page.png` — Orders page screenshot.
- `design/scorecards-page.png` — Vendor scorecards screenshot.

---

## Installation

## Installation

### Prerequisites

- Node.js v18 or higher
- npm
- MongoDB Atlas account

### Setup

```bash
git clone https://github.com/HedyHHuang/supply-chain-risk-and-vendor-performance-tracker.git
cd supply-chain-risk-and-vendor-performance-tracker
npm install
cd frontend && npm install && cd ..
```

### Environment Setup

Create a `.env` file in the project root:

```bash
PORT=3000
MONGO_URI=your_mongodb_connection_string
SESSION_SECRET=your_secret_here
```

### Seed the Database

```bash
node backend/scripts/seedDatabase.js
```

### Running Locally

```bash
npm start
```

In a second terminal:

```bash
cd frontend && npm run dev
```

## AI Usage Disclosure

I used ChatGPT as a learning and debugging tool during this project. It helped me understand some React, Express, MongoDB, authentication, and deployment issues, and it also gave me suggestions when I was stuck.

I reviewed and tested the code before using it in the project. The project idea, supply chain logic, vendor scorecard criteria, and final decisions were based on my own experience and understanding.
