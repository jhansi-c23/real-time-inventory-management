
from fastapi import FastAPI

app = FastAPI(title="Mock ERP Inventory API")

inventory = [
    {
        "erpInventoryId": "ERP001",
        "productCode": "P101",
        "warehouseCode": "HYD01",
        "availableQuantity": 50,
        "reservedQuantity": 10
    },
    {
        "erpInventoryId": "ERP002",
        "productCode": "P102",
        "warehouseCode": "HYD01",
        "availableQuantity": 100,
        "reservedQuantity": 15
    },
    {
        "erpInventoryId": "ERP003",
        "productCode": "P103",
        "warehouseCode": "BLR01",
        "availableQuantity": 70,
        "reservedQuantity": 10
    },
    {
        "erpInventoryId": "ERP004",
        "productCode": "P104",
        "warehouseCode": "CHE01",
        "availableQuantity": 30,
        "reservedQuantity": 5
    }
]

@app.get("/")
def home():
    return {"message": "Mock ERP API is running"}

@app.get("/api/inventory")
def get_inventory():
    return inventory
