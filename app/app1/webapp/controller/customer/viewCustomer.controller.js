sap.ui.define([
    "sap/ui/core/mvc/Controller",
    "sap/m/MessageToast"
], function (Controller, MessageToast) {
    "use strict";

    return Controller.extend("app1.controller.customer.viewCustomer", {
        onInit: function () {
            var oComponent = this.getOwnerComponent();

            if (!oComponent) {
                console.error("Owner Component not found!");
                return;
            }

            var oRouter = oComponent.getRouter();

            if (!oRouter) {
                console.error("Router not found!");
                return;
            }

            oRouter.getRoute("Customer").attachPatternMatched(this._onObjectMatched, this);

        },


        _onObjectMatched: function (oEvent) {
            var customerId = oEvent.getParameter("arguments").customerId;

            var oModel = this.getOwnerComponent().getModel();
            var sPath = "/Customers(ID=" + customerId + ")/";

            var oViewModel = new sap.ui.model.json.JSONModel();
            this.getView().setModel(oViewModel, "customerModel");

            oModel.read(sPath, {
                success: function (oData) {
                    oViewModel.setData(oData);
                },
                error: function () {
                    sap.m.MessageToast.show("Failed to load customer");
                }
            });
        }
    })
})