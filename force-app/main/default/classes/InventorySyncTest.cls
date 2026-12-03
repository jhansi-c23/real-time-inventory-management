@isTest
private class InventorySyncTest {

    private class ERPMock implements HttpCalloutMock {

        public HttpResponse respond(HttpRequest request) {

            HttpResponse response = new HttpResponse();
            response.setStatusCode(200);
            response.setHeader('Content-Type', 'application/json');

            response.setBody(
                '[{"erpInventoryId":"TEST001",' +
                '"productCode":"TEST101",' +
                '"warehouseCode":"TESTHYD",' +
                '"availableQuantity":50,' +
                '"reservedQuantity":10}]'
            );

            return response;
        }
    }

    @isTest
    static void testSuccessfulSync() {

        Product2 product = new Product2(
            Name = 'Test Laptop',
            ProductCode = 'TEST101',
            IsActive = true
        );
        insert product;

        Warehouse__c warehouse = new Warehouse__c(
            Name = 'Test Warehouse',
            Warehouse_Code__c = 'TESTHYD',
            Location__c = 'Hyderabad',
            Active__c = true
        );
        insert warehouse;

        Test.setMock(
            HttpCalloutMock.class,
            new ERPMock()
        );

        Test.startTest();

        InventorySyncService.syncInventory();

        Test.stopTest();

        Inventory__c result = [
            SELECT ERP_Inventory_ID__c,
                   Available_Quantity__c,
                   Reserved_Quantity__c
            FROM Inventory__c
            WHERE ERP_Inventory_ID__c = 'TEST001'
            LIMIT 1
        ];

        System.assertEquals('TEST001', result.ERP_Inventory_ID__c);
        System.assertEquals(50, result.Available_Quantity__c);
        System.assertEquals(10, result.Reserved_Quantity__c);
    }
}