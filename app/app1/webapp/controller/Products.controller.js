sap.ui.define([
    "sap/ui/core/mvc/Controller",
    "sap/ui/model/Filter",
    "sap/ui/model/FilterOperator"
], function (Controller, Filter, FilterOperator) {
    "use strict";

    return Controller.extend("app1.controller.Products", {
        onInit: function () {
            console.log("Products Page Loaded");
            var oRouter = sap.ui.core.UIComponent.getRouterFor(this);
            oRouter.getRoute("Products").attachPatternMatched(this._onPatternMatched, this);

            // Attach binding events for table to update KPI dynamically
            var oTable = this.getView().byId("productTable");
            if (oTable) {
                var oBinding = oTable.getBinding("items");
                if (oBinding) {
                    oBinding.attachDataReceived(this._updateTotalProducts.bind(this));
                    oBinding.attachChange(this._updateTotalProducts.bind(this));
                }
            }
        },

        _onPatternMatched: function () {
            var oModel = this.getOwnerComponent().getModel();
            if (oModel.requestRefresh) {
                oModel.requestRefresh();
            } else {
                oModel.refresh();
            }
            // Also update KPI immediately
            this._updateTotalProducts();
        },


        _updateTotalProducts: function () {
            var oView = this.getView();
            var oTable = oView.byId("productTable");
            var oKpiModel = this.getOwnerComponent().getModel("totalProductModel"); // Model for KPI

            if (!oTable || !oTable.getBinding("items")) {
                console.warn("Table or binding not found, cannot compute total products");
                return;
            }

            var oBinding = oTable.getBinding("items");
            var aItems = oBinding.getCurrentContexts ? oBinding.getCurrentContexts() : oBinding.getContexts();
            var iCount = aItems ? aItems.length : 0;

            // Update the KPI model
            oKpiModel.setProperty("/totalProducts", iCount);
        },

        onAddProduct: function () {
            var oModel = this.getOwnerComponent().getModel("productModel");
            if (oModel) {
                oModel.setData({});  // clear all input fields
            }

            var oRouter = sap.ui.core.UIComponent.getRouterFor(this);
            oRouter.navTo("AddProduct", {}, true);
        },

        onEditProduct: function (oEvent) {
            var oRouter = sap.ui.core.UIComponent.getRouterFor(this);

            var oItem = oEvent.getSource().getParent().getParent();
            var oContext = oItem.getBindingContext();
            var sProductID = oContext.getProperty("ID"); // Adjust according to your model

            oRouter.navTo("EditProduct", {
                productId: sProductID
            });
        },

        onDeleteProduct: async function (oEvent) {
            var oModel = this.getOwnerComponent().getModel();
            var oItem = oEvent.getSource().getParent().getParent();
            var oContext = oItem.getBindingContext();
            var sProductID = oContext.getProperty("ID");

            try {
                var oFunction = oModel.bindContext("/deleteProduct(...)");
                oFunction.setParameter("productsId", sProductID);
                await oFunction.execute();

                // Refresh the table
                if (oModel.requestRefresh) {
                    await oModel.requestRefresh();
                } else if (oModel.refresh) {
                    oModel.refresh();
                }

                // ✅ Update KPI after deletion
                this._updateTotalProducts();

                console.log("Product deleted successfully");
            } catch (error) {
                console.error("Error deleting product:", error);
            }
        },

        onSearch: function (oEvent) {
            var sQuery = oEvent.getParameter("newValue");
            var oTable = this.getView().byId("productTable");

            if (!oTable) {
                console.error("Table with ID 'productTable' not found.");
                return;
            }

            var oBinding = oTable.getBinding("items");
            if (!oBinding) {
                console.error("Table binding is undefined. Ensure the model is loaded.");
                return;
            }

            var aFilters = [];
            if (sQuery) {
                aFilters = [
                    new Filter("name", FilterOperator.Contains, sQuery),
                    new Filter("category", FilterOperator.Contains, sQuery)
                ];
            }

            var oFinalFilter = aFilters.length > 0 ? new Filter({ filters: aFilters, and: false }) : null;
            oBinding.filter(oFinalFilter ? [oFinalFilter] : []);

            // ✅ Update KPI for filtered results
            this._updateTotalProducts();
        }
    });
});
