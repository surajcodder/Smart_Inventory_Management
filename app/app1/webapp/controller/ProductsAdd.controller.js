sap.ui.define([
    "sap/ui/core/mvc/Controller",
    "sap/m/MessageToast"
], function (Controller, MessageToast) {
    "use strict";

    return Controller.extend("app1.controller.ProductsAdd", {

        onInit: function () {
            // Reset model data when this view loads
            this._resetProductModel();
        },

        onNavBack: function () {
            var oRouter = sap.ui.core.UIComponent.getRouterFor(this);
            oRouter.navTo("RouteView1");
        },

        // 🔄 RESET productAddModel
        _resetProductModel: function () {
            var oModel = this.getOwnerComponent().getModel("productAddModel");

            // Set empty fields
            oModel.setData({
                name: "",
                description: "",
                category: "",
                price: "",
                stockLevel: "",
                reorderThreshold: "",
                supplier: ""
            });
        },

        onSaveProduct: async function () {
            debugger;

            var oView = this.getView();
            var oModel = this.getOwnerComponent().getModel();

            // 🟡 supplier ID from dropdown
            var supplierID = oView.byId("inputSupplier").getSelectedKey();
            if (!supplierID) {
                MessageToast.show("Please select a Supplier.");
                return;
            }

            // 🟢 Get data from productAddModel
            var oProduct = this.getOwnerComponent().getModel("productAddModel").getData();

            var oFunction = oModel.bindContext("/addProduct(...)");

            // Set parameters
            oFunction
                .setParameter("name", oProduct.name || "Default Product")
                .setParameter("description", oProduct.description || "No description")
                .setParameter("category", oProduct.category || "General")
                .setParameter("price", parseFloat(oProduct.price) || 0)
                .setParameter("stockLevel", parseInt(oProduct.stockLevel) || 0)
                .setParameter("reorderThreshold", parseInt(oProduct.reorderThreshold) || 0)
                .setParameter("supplier", supplierID);

            console.log("Sending Product Data:", JSON.stringify(oProduct, null, 2));

            try {
                await oFunction.execute();

                var oProductResponse = await oFunction.getBoundContext().requestObject();
                console.log("New Product Created:", oProductResponse);

                MessageToast.show("Product saved successfully!");

                // Reset fields after save
                this._resetProductModel();

                this.onNavBack();

            } catch (error) {
                console.error("Error while saving product:", error);
                MessageToast.show("Failed to save product. Please try again.");
            }
        }
    });
});
