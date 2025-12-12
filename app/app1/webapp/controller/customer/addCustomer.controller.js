sap.ui.define([
    "sap/ui/core/mvc/Controller",
    "sap/m/MessageToast"
], function (Controller, MessageToast) {
    "use strict";

    return Controller.extend("app1.controller.customer.addCustomer", {

        onInit: function () {
            console.log("Add Customer Page Loaded");
        },

        onNavBack: function () {
            var oHistory = sap.ui.core.routing.History.getInstance();
            var sPrevious = oHistory.getPreviousHash();

            if (sPrevious !== undefined) {
                window.history.go(-1);
            } else {
                this.getOwnerComponent().getRouter().navTo("RouteView1", {}, true);
            }
        },

        onSaveCustomer: async function () {
            debugger;

            var oView = this.getView();
            var oModel = this.getOwnerComponent().getModel();

            // 🔹 Get All Field Values
            var name = oView.byId("inputName").getValue();
            var email = oView.byId("inputEmail").getValue();
            var phone = oView.byId("inputPhone").getValue();
            var address = oView.byId("inputAddress").getValue();

            var totalSpent = parseFloat(oView.byId("inputTotalSpent").getValue()) || 0;
            var totalOrders = parseInt(oView.byId("inputTotalOrders").getValue()) || 0;

            var joinedAt = oView.byId("inputJoinedAt").getValue();
            var lastOrderAt = oView.byId("inputLastOrderAt").getValue();

            // 🔹 Simple Validations
            if (!name) {
                MessageToast.show("Customer name is required.");
                return;
            }
            if (!email) {
                MessageToast.show("Customer email is required.");
                return;
            }

            // Format date to ISO
            if (joinedAt) joinedAt = new Date(joinedAt).toISOString();
            if (lastOrderAt) lastOrderAt = new Date(lastOrderAt).toISOString();

            // 🔹 Bind Function Import: /addCustomer(...)
            var oFunction = oModel.bindContext("/addCustomer(...)");

            oFunction
                .setParameter("name", name)
                .setParameter("email", email)
                .setParameter("phone", phone)
                .setParameter("address", address)
                .setParameter("totalSpent", totalSpent)
                .setParameter("totalOrders", totalOrders)
                .setParameter("joinedAt", joinedAt)
                .setParameter("lastOrderAt", lastOrderAt);

            console.log("📤 Sending Customer Data:", JSON.stringify({
                name, email, phone, address,
                totalSpent, totalOrders,
                joinedAt, lastOrderAt
            }, null, 2));

            try {
                // Execute
                await oFunction.execute();

                // Response
                var oCustomerResponse = await oFunction.getBoundContext().requestObject();
                console.log("🎉 New Customer Created:", oCustomerResponse);

                MessageToast.show("Customer added successfully!");
                this.onNavBack();

            } catch (error) {
                console.error("❌ Error saving customer:", error);
                MessageToast.show("Failed to create customer. Please try again.");
            }
        }

    });
});
