# Real-Time Inventory Management System

A Salesforce-based inventory management solution integrated with a Python FastAPI ERP service to synchronize inventory data and monitor stock levels across multiple warehouses.

## Project Overview

This project connects an external ERP inventory API with Salesforce using REST API integration. It provides an interactive Lightning Web Component dashboard to monitor inventory, product availability, warehouse performance and low-stock alerts.

## Technologies Used

- Salesforce CRM
- Apex
- Lightning Web Components (LWC)
- Python
- FastAPI
- REST API
- Salesforce Named Credentials
- Queueable Apex
- Git and GitHub

## Architecture

ERP System → FastAPI → ngrok HTTPS → Salesforce Named Credential → Apex Integration → Salesforce Objects → LWC Dashboard

## Features

- Real-time ERP inventory synchronization
- Interactive inventory dashboard
- Product-wise stock analysis
- Warehouse-wise inventory analysis
- Low-stock alerts
- Inventory search and warehouse filtering
- CSV inventory export
- Synchronization logs
- Asynchronous processing using Queueable Apex
- Retry handling in synchronization workflow

## Dashboard Screenshots

### Inventory Analytics Dashboard

![Inventory Dashboard](screenshots/inventory-dashboard.png)

### ERP API Documentation

![ERP API Documentation](screenshots/erp-api.png)

## Inventory Data

| Product | Warehouse | Available | Reserved |
|---|---|---:|---:|
| Laptop | Hyderabad | 50 | 10 |
| Mouse | Hyderabad | 100 | 15 |
| Keyboard | Bengaluru | 70 | 10 |
| Monitor | Chennai | 30 | 5 |

## Salesforce Data Model

- `Inventory__c` – Inventory records and quantities
- `Warehouse__c` – Warehouse information
- `Sync_Log__c` – ERP synchronization history
- `Product2` – Product information

## Backend Setup

Navigate to the `erp-mock-api` directory.

```powershell
python -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install -r requirements.txt
python -m uvicorn main:app --reload
```

## API Endpoints

| Endpoint | Description |
|---|---|
| `/` | Backend health check |
| `/api/inventory` | Retrieve ERP inventory records |
| `/docs` | Interactive Swagger documentation |

## Salesforce Configuration

1. Configure the `Mock_ERP_API` Named Credential.
2. Set its endpoint to the active HTTPS ngrok URL.
3. Ensure the FastAPI backend and ngrok tunnel are running.
4. Trigger ERP synchronization from the Salesforce dashboard.
5. Verify inventory records and synchronization logs.

## Testing

Apex test class: `InventorySyncTest`

Verified test scenarios:
- Successful ERP synchronization
- Failed ERP synchronization

Latest verified result: 2 tests passed.

## Project Repository

[GitHub Repository](https://github.com/jhansi-c23/real-time-inventory-management)

## Author

Developed as a Salesforce and Python ERP integration project.
