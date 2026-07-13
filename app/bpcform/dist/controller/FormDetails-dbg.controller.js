sap.ui.define(["sap/ui/core/mvc/Controller", "sap/ui/model/json/JSONModel", "../utils/Caller", "../utils/FnHelper", "sap/m/MessageToast", "../utils/WfHelper"], function (Controller, JSONModel, __Caller, __FnHelper, MessageToast, __WfHelper) {
  "use strict";

  function _interopRequireDefault(obj) {
    return obj && obj.__esModule && typeof obj.default !== "undefined" ? obj.default : obj;
  }
  const Caller = _interopRequireDefault(__Caller);
  const FnHelper = _interopRequireDefault(__FnHelper);
  const WfHelper = _interopRequireDefault(__WfHelper);
  /**
   * @namespace sce.bpcmanager.bpcform.controller
   */
  const FormDetails = Controller.extend("sce.bpcmanager.bpcform.controller.FormDetails", {
    onInit: function _onInit() {
      this.initModels();
      var oRoute = $.sap.router.getRoute("FormDetails");
      oRoute.attachMatched(this.handleRouteMatched, this);
      var oRouteById = $.sap.router.getRoute("FormDetailsById");
      oRouteById.attachMatched(this.handleRouteMatched, this);
    },
    initModels: function _initModels() {
      var oView = this.getView();
      var viewDefaults = {
        editable: false,
        comments: ""
      };

      //Configuration Data
      $.sap.wizData = new JSONModel();
      if (!$.sap.projectStatusData) {
        $.sap.projectStatusData = new JSONModel();
      }
      $.sap.reqDefaults = new JSONModel(viewDefaults);
      oView?.setModel($.sap.reqDefaults, "viewDefaults");
      $.sap.requestData = new JSONModel();
      oView?.setModel($.sap.requestData, "requestData");
      $.sap.formData = new JSONModel();
      var oModel = $.sap.activeController.getOwnerComponent().getModel("metadataModel");
      $.sap.formData.setData(oModel.getData()); //Initialize formData with metadataModel data to ensure all fields are present
      oView?.setModel($.sap.formData, "formData");
      if (!$.sap.caller) {
        $.sap.caller = new Caller();
      }
    },
    handleRouteMatched: function _handleRouteMatched(event) {
      debugger;
      var oArgs = event.getParameter("arguments");
      $.sap.formId = oArgs.ID ? oArgs.ID : "";
      $.sap.activeController = this;
      $.sap.activeView = this.getView();
      $.sap.formValid = true;
      if (this.helper === undefined) {
        this.helper = new FnHelper(this, this.getView());
      } else {
        $.sap.helper = this.helper;
      }
      if (this.wfHelper === undefined) {
        this.wfHelper = new WfHelper();
      } else {
        $.sap.wfHelper = this.wfHelper;
      }
      if ($.sap.formId !== "") {
        $.sap.dbAction = "GET_DETAILS";
        $.sap.helper.callService();
      } else if ($.sap.formId === "" && $.sap.newForm) {
        this.initFormData();
        $.sap.helper.initFunctionBar();
      } else {
        MessageToast.show("No Form ID provided.  Returning to Dashboard");
        $.sap.router.navTo("Dashboard");
      }
    },
    initFormData: function _initFormData() {
      var fd = $.sap.formData.getData();
      fd.ID = $.sap.formId = globalThis.crypto.randomUUID();
      fd.WorkflowStatus_code = $.sap.wfHelper.getInitialStatus();
      fd.CurrentRole_RoleID = $.sap.wfHelper.getInitialRole();
      fd.ProjectStatus_WorkflowStatus_code = $.sap.activeController.getProjectStatus(fd.WorkflowStatus_code);
      $.sap.formData.setData(fd);
      $.sap.formData.refresh();
      $.sap.helper.validateFormData();
    },
    getProjectStatus: function _getProjectStatus(wfStatusCode) {
      var projectStatusData = $.sap.projectStatusData.getData();
      var statusItem = projectStatusData.find(item => item.WorkflowStatus_code === wfStatusCode);
      if (statusItem) {
        return statusItem.code;
      } else {
        return "";
      }
    },
    //REQUIRED FUNCTION Handle any Form Specific Data Read.  This will be called by Helper		
    doCustomDataRead: function _doCustomDataRead() {
      switch ($.sap.dbAction) {
        case "GET_DETAILS":
          //Add any custom data read logic here
          $.sap.helper.validateFormData();
          break;
        case "GET_DATA":
          //Add any custom data read logic here
          break;
      }
    },
    //REQUIRED FUNCTION Validate Form Specific Data.  This will be called by Helper
    doCustomValidation: function _doCustomValidation() {
      return true;
    },
    //REQUIRED FUNCTION Handle subsequent actions.  This will be called by Helper
    doCustomFormAction: function _doCustomFormAction(event) {},
    //Build Form Wizard
    buildFormWizard: function _buildFormWizard() {}
  });
  return FormDetails;
});
//# sourceMappingURL=FormDetails-dbg.controller.js.map
