
public with sharing class InventoryController {

    // Get only inventory records synchronized from the ERP
    @AuraEnabled(cacheable=true)
    public static List<Inventory__c> getInventoryRecords() {

        return [
            SELECT Id,
                   Name,
                   Product__r.Name,
                   Warehouse__r.Name,
                   Available_Quantity__c,
                   Reserved_Quantity__c,
                   Last_Synced__c,
                   ERP_Inventory_ID__c
            FROM Inventory__c
            WHERE ERP_Inventory_ID__c != null
            ORDER BY LastModifiedDate DESC
        ];
    }

    // Start asynchronous inventory synchronization
    @AuraEnabled
    public static void syncInventoryFromERP() {

        System.enqueueJob(
            new InventorySyncQueueable()
        );
    }
}
