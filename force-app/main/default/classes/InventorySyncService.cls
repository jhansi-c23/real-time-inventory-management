public class InventorySyncService {

    public static void syncInventory() {

        Sync_Log__c logRecord = new Sync_Log__c();
        logRecord.Sync_Status__c = 'Pending';
        logRecord.Sync_Date__c = System.now();

        try {

            String responseBody =
                ERPIntegrationService.getInventory();

            logRecord.API_Response__c = responseBody;

            List<Object> records =
                (List<Object>) JSON.deserializeUntyped(responseBody);

            Map<String, Product2> productsByCode =
                new Map<String, Product2>();

            for (Product2 p : [
                SELECT Id, ProductCode
                FROM Product2
                WHERE ProductCode != null
            ]) {
                productsByCode.put(p.ProductCode, p);
            }

            Map<String, Warehouse__c> warehousesByCode =
                new Map<String, Warehouse__c>();

            for (Warehouse__c w : [
                SELECT Id, Warehouse_Code__c
                FROM Warehouse__c
            ]) {
                warehousesByCode.put(w.Warehouse_Code__c, w);
            }

            List<Inventory__c> inventoryToUpsert =
                new List<Inventory__c>();

            for (Object item : records) {

                Map<String, Object> data =
                    (Map<String, Object>) item;

                String productCode =
                    (String) data.get('productCode');

                String warehouseCode =
                    (String) data.get('warehouseCode');

                if (!productsByCode.containsKey(productCode) ||
                    !warehousesByCode.containsKey(warehouseCode)) {
                    continue;
                }

                Inventory__c inv = new Inventory__c();

                inv.ERP_Inventory_ID__c =
                    (String) data.get('erpInventoryId');

                inv.Product__c =
                    productsByCode.get(productCode).Id;

                inv.Warehouse__c =
                    warehousesByCode.get(warehouseCode).Id;

                inv.Available_Quantity__c =
                    (Decimal) data.get('availableQuantity');

                inv.Reserved_Quantity__c =
                    (Decimal) data.get('reservedQuantity');

                inv.Last_Synced__c = System.now();

                inventoryToUpsert.add(inv);
            }

            if (!inventoryToUpsert.isEmpty()) {
                upsert inventoryToUpsert ERP_Inventory_ID__c;
            }

            logRecord.Sync_Status__c = 'Success';
            insert logRecord;

        } catch (Exception e) {

            logRecord.Sync_Status__c = 'Failed';
            logRecord.Error_Message__c = e.getMessage();

            insert logRecord;

            throw e;
        }
    }
}