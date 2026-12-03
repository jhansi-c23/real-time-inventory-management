public class InventorySyncQueueable
    implements Queueable, Database.AllowsCallouts {

    public void execute(QueueableContext context) {

        try {

            InventorySyncService.syncInventory();

            System.debug('ERP INVENTORY SYNC SUCCESS');

        } catch (Exception e) {

            System.debug(
                'ERP INVENTORY SYNC FAILED: ' + e.getMessage()
            );

            // Start automatic retry
            System.enqueueJob(
                new InventoryRetryQueueable(1)
            );
        }
    }
}