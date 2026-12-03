# Mock ERP Inventory API

A lightweight REST API built using FastAPI to simulate an external ERP inventory system for the Real-Time Inventory Management project.

## Features

- Provides mock ERP inventory records.
- Exposes REST API endpoints.
- Supports integration with Salesforce Apex through HTTP callouts.
- Uses JSON responses.

## Tech Stack

- Python
- FastAPI
- Uvicorn

## API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | `/` | API health check |
| GET | `/api/inventory` | Returns inventory records |

## Setup

1. Install Python.
2. Navigate to the erp-mock-api folder.
3. Create a virtual environment:

   `python -m venv .venv`

4. Activate it on Windows:

   `.venv\Scripts\Activate.ps1`

5. Install dependencies:

   `pip install -r requirements.txt`

6. Start the API:

   `python -m uvicorn main:app --reload`

## Local URLs

- API: http://127.0.0.1:8000
- Swagger documentation: http://127.0.0.1:8000/docs

## Salesforce Integration

Salesforce connects to this API through an Apex HTTP callout using a Named Credential.

The inventory endpoint returns ERP inventory IDs, product codes, warehouse codes, available quantities, and reserved quantities.

## Note

This is a demonstration ERP API with static sample inventory data. It is intended for development and integration testing.
