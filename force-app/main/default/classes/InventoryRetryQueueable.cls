public class InventoryRetryQueueable
    implements Queueable, Database.AllowsCallouts {

    private Integer attemptNumber;

    public InventoryRetryQueueable(Integer attemptNumber) {
        this.attemptNumber = attemptNumber;
    }

    public void execute(QueueableContext context) {

        try {
            InventorySyncService.syncInventory();

            System.debug('ERP RETRY COMPLETED SUCCESSFULLY');

        } catch (Exception e) {

            System.debug(
                'RETRY ATTEMPT ' + attemptNumber +
                ' FAILED: ' + e.getMessage()
            );

            if (attemptNumber < 2) {
                System.enqueueJob(
                    new InventoryRetryQueueable(attemptNumber + 1)
                );
            } else {
                System.debug('MAXIMUM RETRY ATTEMPTS REACHED');
            }
        }
    }
}