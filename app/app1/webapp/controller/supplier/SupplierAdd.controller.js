sap.ui.define([
    "sap/ui/core/mvc/Controller",
    "sap/m/MessageToast"
], function (Controller, MessageToast) {
    "use strict";

    return Controller.extend("app1.controller.SupplierAdd", {

        onNavBack: function () {
            var oHistory = sap.ui.core.routing.History.getInstance();
            var sPrevious = oHistory.getPreviousHash();

            if (sPrevious !== undefined) {
                window.history.go(-1);
            } else {
                this.getOwnerComponent().getRouter().navTo("RouteView1", {}, true);
            }
        },


        onSaveSupplier: async function () {
            debugger;
            var oView = this.getView();
            var oModel = this.getOwnerComponent().getModel();

            // Use $auto to handle batching automatically
            var sGroupId = "$auto";

            // Bind Function Import for Add Supplier
            var oFunction = oModel.bindContext("/addSupplier(...)");

            // Set parameters
            oFunction
                .setParameter("name", oView.byId("inputSupplierName").getValue() || "Unnamed Supplier")
                .setParameter("contactPerson", oView.byId("inputContactPerson").getValue() || "")
                .setParameter("contactEmail", oView.byId("inputContactEmail").getValue() || "")
                .setParameter("contactPhone", oView.byId("inputContactPhone").getValue() || "")
                .setParameter("address", oView.byId("inputAddress").getValue() || "");

            // Log data
            console.log("Sending Supplier Data:", JSON.stringify({
                name: oView.byId("inputSupplierName").getValue(),
                contactPerson: oView.byId("inputContactPerson").getValue(),
                contactEmail: oView.byId("inputContactEmail").getValue(),
                contactPhone: oView.byId("inputContactPhone").getValue(),
                address: oView.byId("inputAddress").getValue()
            }, null, 2));

            try {
                // Execute function import
                await oFunction.execute();

                // Get response
                var oSupplierResponse = await oFunction.getBoundContext().requestObject();
                console.log("New Supplier Created:", oSupplierResponse);

                MessageToast.show("Supplier saved successfully!");
                this.onNavBack();

            } catch (error) {
                console.error("Error while saving supplier:", error);
                MessageToast.show("Failed to save supplier. Please try again.");
            }
        }
    });
});
