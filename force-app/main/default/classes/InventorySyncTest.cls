

@isTest
private class InventorySyncTest {

    private class ERPSuccessMock implements HttpCalloutMock {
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

    private class ERPFailureMock implements HttpCalloutMock {
        public HttpResponse respond(HttpRequest request) {
            HttpResponse response = new HttpResponse();
            response.setStatusCode(500);
            response.setHeader('Content-Type', 'application/json');
            response.setBody('{"error":"Internal Server Error"}');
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

        Test.setMock(HttpCalloutMock.class, new ERPSuccessMock());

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

        Sync_Log__c syncLog = [
            SELECT Sync_Status__c
            FROM Sync_Log__c
            WHERE Sync_Status__c = 'Success'
            LIMIT 1
        ];

        System.assertEquals('Success', syncLog.Sync_Status__c);
    }

    @isTest
    static void testFailedSync() {
        Test.setMock(HttpCalloutMock.class, new ERPFailureMock());

        Boolean exceptionThrown = false;

        Test.startTest();
        try {
            InventorySyncService.syncInventory();
        } catch (Exception e) {
            exceptionThrown = true;
        }
        Test.stopTest();

        System.assertEquals(true, exceptionThrown);

        Sync_Log__c failedLog = [
            SELECT Sync_Status__c, Error_Message__c
            FROM Sync_Log__c
            WHERE Sync_Status__c = 'Failed'
            LIMIT 1
        ];

        System.assertEquals('Failed', failedLog.Sync_Status__c);
        System.assert(failedLog.Error_Message__c.contains('500'));
    }
}

