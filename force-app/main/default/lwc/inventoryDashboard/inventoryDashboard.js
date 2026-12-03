
import { LightningElement, wire } from 'lwc';
import { refreshApex } from '@salesforce/apex';
import { ShowToastEvent } from 'lightning/platformShowToastEvent';

import getInventoryRecords from '@salesforce/apex/InventoryController.getInventoryRecords';
import syncInventoryFromERP from '@salesforce/apex/InventoryController.syncInventoryFromERP';

const LOW_STOCK_THRESHOLD = 40;

const COLUMNS = [
    { label: 'Inventory ID', fieldName: 'Name' },
    { label: 'Product', fieldName: 'productName' },
    { label: 'Warehouse', fieldName: 'warehouseName' },
    {
        label: 'Available Quantity',
        fieldName: 'Available_Quantity__c',
        type: 'number'
    },
    {
        label: 'Reserved Quantity',
        fieldName: 'Reserved_Quantity__c',
        type: 'number'
    },
    {
        label: 'Last Synced',
        fieldName: 'Last_Synced__c',
        type: 'date'
    },
    { label: 'Stock Status', fieldName: 'inventoryStatus' }
];

export default class InventoryDashboard extends LightningElement {

    columns = COLUMNS;
    inventoryRecords = [];
    error;
    wiredResult;
    isSyncing = false;

    selectedWarehouse = 'All';
    searchTerm = '';

    downloadUrl;
    downloadFileName = 'Inventory-All-Warehouses.csv';

    // Retrieve inventory records
    @wire(getInventoryRecords)
    wiredInventory(result) {

        this.wiredResult = result;

        const { data, error } = result;

        if (data) {

            this.inventoryRecords = data.map(record => {

                const available = Number(
                    record.Available_Quantity__c || 0
                );

                let inventoryStatus = 'In Stock';
                let alertClass = '';
                let statusDotClass = '';

                if (available <= 0) {
                    inventoryStatus = 'Out of Stock';
                    alertClass = 'alert-item critical-alert';
                    statusDotClass = 'status-dot critical-dot';
                } else if (available <= LOW_STOCK_THRESHOLD) {
                    inventoryStatus = 'Low Stock';
                    alertClass = 'alert-item low-alert';
                    statusDotClass = 'status-dot warning-dot';
                }

                return {
                    ...record,
                    productName: record.Product__r?.Name || '',
                    warehouseName: record.Warehouse__r?.Name || '',
                    inventoryStatus,
                    alertClass,
                    statusDotClass,
                    availableQuantity: available
                };
            });

            this.error = undefined;
            this.clearDownloadUrl();

        } else if (error) {

            this.inventoryRecords = [];
            this.error = error;
            this.clearDownloadUrl();
        }
    }

    // Warehouse dropdown options
    get warehouseOptions() {

        const warehouses = [
            ...new Set(
                this.inventoryRecords
                    .map(record => record.warehouseName)
                    .filter(name => name)
            )
        ];

        return [
            { label: 'All Warehouses', value: 'All' },
            ...warehouses.sort().map(name => ({
                label: name,
                value: name
            }))
        ];
    }

    // Filter by warehouse and search text
    get filteredInventoryRecords() {

        let records = this.inventoryRecords;

        if (this.selectedWarehouse !== 'All') {
            records = records.filter(
                record =>
                    record.warehouseName === this.selectedWarehouse
            );
        }

        const search = this.searchTerm.trim().toLowerCase();

        if (!search) {
            return records;
        }

        return records.filter(record => {

            return [
                record.Name,
                record.productName,
                record.warehouseName
            ].some(value =>
                String(value || '').toLowerCase().includes(search)
            );
        });
    }

    // Warehouse filter handler
    handleWarehouseChange(event) {
        this.selectedWarehouse = event.detail.value;
        this.clearDownloadUrl();
    }

    // Search handler
    handleSearchChange(event) {
        this.searchTerm = event.target.value || '';
        this.clearDownloadUrl();
    }

    // Clear search
    handleClearSearch() {
        this.searchTerm = '';
        this.clearDownloadUrl();
    }

    // Dashboard properties
    get hasRecords() {
        return this.filteredInventoryRecords.length > 0;
    }

    get hasError() {
        return !!this.error;
    }

    get errorMessage() {
        return this.error?.body?.message ||
            'Unable to load inventory records.';
    }

    get totalInventoryRecords() {
        return this.filteredInventoryRecords.length;
    }

    get totalAvailableQuantity() {
        return this.filteredInventoryRecords.reduce(
            (total, record) =>
                total + Number(record.Available_Quantity__c || 0),
            0
        );
    }

    get totalReservedQuantity() {
        return this.filteredInventoryRecords.reduce(
            (total, record) =>
                total + Number(record.Reserved_Quantity__c || 0),
            0
        );
    }

    // Total items needing attention, including out-of-stock items
    get lowStockCount() {
        return this.filteredInventoryRecords.filter(
            record =>
                Number(record.Available_Quantity__c || 0)
                <= LOW_STOCK_THRESHOLD
        ).length;
    }

    // Completely out-of-stock items
    get criticalStockCount() {
        return this.filteredInventoryRecords.filter(
            record =>
                Number(record.Available_Quantity__c || 0) <= 0
        ).length;
    }

    // Low stock items with at least one available unit
    get lowStockOnlyCount() {
        return this.filteredInventoryRecords.filter(record => {

            const quantity = Number(
                record.Available_Quantity__c || 0
            );

            return quantity > 0 && quantity <= LOW_STOCK_THRESHOLD;
        }).length;
    }

    get inStockCount() {
        return this.totalInventoryRecords - this.lowStockCount;
    }

    get hasLowStock() {
        return this.lowStockCount > 0;
    }

    // Products displayed in the alert list
    get stockAlertRecords() {

        return this.filteredInventoryRecords
            .filter(record =>
                Number(record.Available_Quantity__c || 0)
                <= LOW_STOCK_THRESHOLD
            )
            .sort((a, b) =>
                a.availableQuantity - b.availableQuantity
            );
    }

    get inStockPercentage() {

        if (!this.totalInventoryRecords) {
            return 0;
        }

        return Math.round(
            this.inStockCount / this.totalInventoryRecords * 100
        );
    }

    // Donut chart
    get stockDashOffset() {

        const circumference = 2 * Math.PI * 48;

        return Number(
            (
                circumference *
                (1 - this.inStockPercentage / 100)
            ).toFixed(2)
        );
    }

    // Product-wise stock chart
    get productBars() {

        const records = this.filteredInventoryRecords.map(record => ({
            id: record.Id,
            productName: record.productName,
            quantity: Number(record.Available_Quantity__c || 0)
        }));

        const maximum = Math.max(
            1,
            ...records.map(item => item.quantity)
        );

        return records
            .sort((a, b) => b.quantity - a.quantity)
            .map(item => {

                const percentage = Math.round(
                    item.quantity / maximum * 100
                );

                return {
                    ...item,
                    percentage,
                    barValue: percentage
                };
            });
    }

    // Warehouse chart always displays all warehouses
    get warehouseBars() {

        const totals = {};

        this.inventoryRecords.forEach(record => {

            const warehouse =
                record.warehouseName || 'Unassigned';

            if (!totals[warehouse]) {
                totals[warehouse] = {
                    quantity: 0,
                    recordCount: 0
                };
            }

            totals[warehouse].quantity +=
                Number(record.Available_Quantity__c || 0);

            totals[warehouse].recordCount += 1;
        });

        const records = Object.keys(totals).map(name => ({
            id: name,
            warehouseName: name,
            quantity: totals[name].quantity,
            recordCount: totals[name].recordCount
        }));

        const maximum = Math.max(
            1,
            ...records.map(item => item.quantity)
        );

        return records
            .sort((a, b) => b.quantity - a.quantity)
            .map(item => {

                const percentage = Math.round(
                    item.quantity / maximum * 100
                );

                return {
                    ...item,
                    percentage,
                    barValue: percentage
                };
            });
    }

    // Clear previous CSV URL
    clearDownloadUrl() {

        if (this.downloadUrl) {
            URL.revokeObjectURL(this.downloadUrl);
            this.downloadUrl = undefined;
        }
    }

    // Prepare CSV download
    handlePrepareExport() {

        const records = this.filteredInventoryRecords;

        if (!records.length) {

            this.dispatchEvent(
                new ShowToastEvent({
                    title: 'No Inventory Data',
                    message: 'No records available to export.',
                    variant: 'warning'
                })
            );

            return;
        }

        try {

            const headers = [
                'Inventory ID',
                'Product',
                'Warehouse',
                'Available Quantity',
                'Reserved Quantity',
                'Last Synced',
                'Stock Status'
            ];

            const formatCell = value => {

                let text = String(value ?? '');

                if (/^[\s]*[=+\-@]/.test(text)) {
                    text = "'" + text;
                }

                return '"' + text.replace(/"/g, '""') + '"';
            };

            const rows = records.map(record => [
                record.Name,
                record.productName,
                record.warehouseName,
                record.Available_Quantity__c,
                record.Reserved_Quantity__c,
                record.Last_Synced__c,
                record.inventoryStatus
            ]);

            const csvContent = [
                headers,
                ...rows
            ]
                .map(row => row.map(formatCell).join(','))
                .join('\r\n');

            const blob = new Blob(
                ['\uFEFF' + csvContent],
                { type: 'application/octet-stream' }
            );

            this.clearDownloadUrl();

            this.downloadUrl = URL.createObjectURL(blob);

            const warehouse =
                this.selectedWarehouse === 'All'
                    ? 'All-Warehouses'
                    : this.selectedWarehouse.replace(
                        /[^a-z0-9]+/gi, '-'
                    );

            this.downloadFileName =
                `Inventory-${warehouse}.csv`;

            this.dispatchEvent(
                new ShowToastEvent({
                    title: 'CSV Ready',
                    message: records.length +
                        ' inventory records prepared.',
                    variant: 'success'
                })
            );

        } catch (error) {

            this.dispatchEvent(
                new ShowToastEvent({
                    title: 'Export Preparation Failed',
                    message: error.message ||
                        'Unable to prepare CSV.',
                    variant: 'error'
                })
            );
        }
    }

    // ERP synchronization
    handleSync() {

        if (this.isSyncing) {
            return;
        }

        this.isSyncing = true;

        syncInventoryFromERP()
            .then(() => {

                this.dispatchEvent(
                    new ShowToastEvent({
                        title: 'Sync Started',
                        message: 'ERP synchronization has been queued.',
                        variant: 'success'
                    })
                );
            })
            .catch(error => {

                this.dispatchEvent(
                    new ShowToastEvent({
                        title: 'Sync Failed',
                        message: error?.body?.message ||
                            'Unable to synchronize inventory.',
                        variant: 'error'
                    })
                );
            })
            .finally(() => {
                this.isSyncing = false;
            });
    }

    // Refresh dashboard
    handleRefresh() {

        if (this.wiredResult) {
            return refreshApex(this.wiredResult);
        }

        return Promise.resolve();
    }

    // Cleanup Blob URL
    disconnectedCallback() {
        this.clearDownloadUrl();
    }
}
