
# Real-Time Inventory Management System

A Salesforce-based inventory management application that integrates an external ERP REST API to synchronize inventory records, monitor stock levels, analyze warehouse performance, and identify low-stock products.

## Project Overview

The application connects Salesforce with an external Mock ERP API and provides an interactive inventory dashboard using Lightning Web Components.

It helps inventory managers monitor product availability, reserved stock, warehouse performance, and synchronization status.

## Features

- External ERP REST API integration.
- Salesforce Apex callouts using Named Credentials.
- Asynchronous inventory synchronization using Queueable Apex.
- Automatic retry functionality for synchronization failures.
- Real-time inventory dashboard.
- Dynamic KPI cards.
- Product-wise inventory analytics.
- Warehouse-wise inventory analytics.
- Warehouse filtering.
- Inventory search by ID, product, or warehouse.
- Low-stock alerts.
- CSV inventory export.
- Synchronization logs and error tracking.

## Technology Stack

### Salesforce
- Apex
- Queueable Apex
- Lightning Web Components (LWC)
- Named Credentials
- External Credentials
- Salesforce Custom Objects
- SOQL

### Backend and Integration
- Python
- FastAPI
- REST API
- Uvicorn
- ngrok (development tunnel)

### Development Tools
- Visual Studio Code
- Salesforce CLI
- Git
- GitHub
- Salesforce Developer Org

## Project Structure

```text
RealTimeInventoryManagement/
│
├── config/
│
├── force-app/
│   └── main/
│       └── default/
│           ├── classes/
│           │   └── InventoryController.cls
│           │
│           └── lwc/
│               └── inventoryDashboard/
│                   ├── inventoryDashboard.html
│                   ├── inventoryDashboard.js
│                   ├── inventoryDashboard.css
│                   ├── inventoryDashboard.js-meta.xml
│                   └── __tests__/
│
├── scripts/
│   ├── apex/
│   └── soql/
│
├── .gitignore
├── package.json
├── sfdx-project.json
└── README.md
```

## System Architecture

1. The external ERP API provides inventory information through a REST endpoint.
2. Salesforce Apex connects to the ERP API using a Named Credential.
3. Queueable Apex processes synchronization asynchronously.
4. Inventory records are stored in Salesforce.
5. Lightning Web Components retrieve inventory information.
6. The dashboard calculates inventory metrics and visualizes stock performance.
7. Users can search, filter, and export inventory data.

## Dashboard Analytics

The sample inventory dataset contains:

| Product | Warehouse | Available | Reserved |
|---|---|---:|---:|
| Laptop | Hyderabad | 50 | 10 |
| Mouse | Hyderabad | 100 | 15 |
| Keyboard | Bengaluru | 70 | 10 |
| Monitor | Chennai | 30 | 5 |

### Dashboard Summary

- Total inventory records: 4
- Total available stock: 250
- Total reserved stock: 40
- Low-stock items: 1

## Setup Instructions

### Prerequisites

- Salesforce Developer Org
- Salesforce CLI
- Visual Studio Code
- Salesforce Extension Pack
- Python and FastAPI for the separate Mock ERP service

### Salesforce Setup

1. Clone the GitHub repository.
2. Open the project in VS Code.
3. Authenticate your Salesforce Developer Org.
4. Configure the Mock ERP API Named Credential.
5. Configure the required External Credential and permissions.
6. Deploy the available Salesforce metadata.
7. Activate the Inventory Dashboard Lightning Home Page.

### ERP API Setup

1. Start the Mock ERP FastAPI service separately.
2. Run the FastAPI application using Uvicorn.
3. Start the ngrok tunnel.
4. Verify the `/api/inventory` endpoint.
5. Configure the current API base URL in Salesforce Named Credentials.

Note: The ngrok URL can change between sessions. Update the Named Credential when the tunnel URL changes.

## Security

- Salesforce authentication folders are excluded through `.gitignore`.
- API credentials and access tokens should never be committed.
- Environment variables and private keys must remain outside the repository.
- Use secure credentials for external API authentication.

## Future Enhancements

- Email notifications for low-stock products.
- Advanced inventory forecasting.
- Historical warehouse performance analysis.
- Role-based inventory access.
- Production ERP deployment.

## Project Outcome

Developed an integrated Salesforce inventory management application connecting an external ERP REST API with Salesforce. The solution provides automated synchronization, inventory analytics, warehouse filtering, low-stock monitoring, and CSV reporting through a custom Lightning Web Components dashboard.
