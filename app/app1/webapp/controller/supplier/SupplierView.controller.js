sap.ui.define([
    "sap/ui/core/mvc/Controller",
    "sap/ui/model/Filter",
    "sap/ui/model/FilterOperator"
], function (Controller, Filter, FilterOperator) {
    "use strict";

    return Controller.extend("app1.controller.Supplier", {

        onInit: function () {
            console.log("Suppliers Page Loaded");
            var oRouter = sap.ui.core.UIComponent.getRouterFor(this);
             oRouter.getRoute("Supplier").attachPatternMatched(this._onPatternMatched, this);
        },

        _onPatternMatched: function () {
            var oModel = this.getOwnerComponent().getModel();
            if (oModel.requestRefresh) {
                oModel.requestRefresh(); // OData V4
            } else {
                oModel.refresh(); // JSON / OData V2
            }
            console.log("Suppliers Model refreshed");
        },

        // ➕ Add Supplier
        onAddSupplier: function () {
            var oRouter = sap.ui.core.UIComponent.getRouterFor(this);
            oRouter.navTo("AddSupplier", {}, true);
        },

        // ✏ Edit Supplier
        onEditSupplier: function (oEvent) {
            var oRouter = sap.ui.core.UIComponent.getRouterFor(this);

            var oItem = oEvent.getSource().getParent().getParent();
            var oContext = oItem.getBindingContext();
            var sSupplierID = oContext.getProperty("ID");

            oRouter.navTo("EditSupplier", {
                supplierId: sSupplierID
            });
        },

        // 🗑 Delete Supplier
        onDeleteSupplier: async function (oEvent) {
            debugger;
            var oModel = this.getOwnerComponent().getModel();
            var oItem = oEvent.getSource().getParent().getParent();
            var oContext = oItem.getBindingContext();
            var sSupplierID = oContext.getProperty("ID");
            debugger;

            try {
                // OData V4 Action: deleteSupplier(...)
                var oFunction = oModel.bindContext("/deleteSupplier(...)");

                oFunction.setParameter("suppliersId", sSupplierID);

                await oFunction.execute();

                // Refresh model
                if (oModel.requestRefresh) {
                    await oModel.requestRefresh();
                } else {
                    oModel.refresh();
                }

                console.log("Supplier deleted successfully");
            } catch (error) {
                console.error("Error deleting supplier:", error);
            }
        },

        // 🔎 Search Suppliers
        onSearch: function (oEvent) {
            debugger;
            var sQuery = oEvent.getParameter("newValue");
            var oTable = this.getView().byId("supplierTable");

            if (!oTable) {
                console.error("Table with ID 'supplierTable' not found.");
                return;
            }

            var oBinding = oTable.getBinding("items");
            if (!oBinding) {
                console.error("Table binding undefined. Check model.");
                return;
            }

            var aFilters = [];

            if (sQuery) {
                aFilters = [
                    new Filter("name", FilterOperator.Contains, sQuery),
                    new Filter("contactPerson", FilterOperator.Contains, sQuery),
                    new Filter("contactEmail", FilterOperator.Contains, sQuery),
                    new Filter("contactPhone", FilterOperator.Contains, sQuery),
                    new Filter("address", FilterOperator.Contains, sQuery)
                ];
            }

            var oFinalFilter = aFilters.length > 0
                ? new Filter({ filters: aFilters, and: false })
                : null;

            oBinding.filter(oFinalFilter ? [oFinalFilter] : []);
        },

    });
});
