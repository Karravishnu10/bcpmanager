sap.ui.define(["sap/ui/core/mvc/Controller", "sap/ui/model/json/JSONModel", "../utils/FnHelper", "../utils/WfHelper"], function (Controller, JSONModel, __FnHelper, __WfHelper) {
  "use strict";

  function _interopRequireDefault(obj) {
    return obj && obj.__esModule && typeof obj.default !== "undefined" ? obj.default : obj;
  }
  const FnHelper = _interopRequireDefault(__FnHelper);
  const WfHelper = _interopRequireDefault(__WfHelper);
  /**
   * @namespace sce.bpcmanager.bpcform.controller
   */
  const Dashboard = Controller.extend("sce.bpcmanager.bpcform.controller.Dashboard", {
    onInit: function _onInit() {
      this.initModels();
      var oRoute = $.sap.router.getRoute("Dashboard");
      oRoute.attachMatched(this.handleRouteMatched, this);
    },
    initModels: function _initModels() {
      //Navigation back to dashboard
      $.sap.navToDashboard = true;
      var oView = this.getView();
      var viewDefaults = {};
      $.sap.dbDefaults = new JSONModel(viewDefaults);
      oView?.setModel($.sap.dbDefaults, "dbDefaults");

      //Configuration Data
      $.sap.formWizardData = new JSONModel();
      $.sap.fieldStatusData = new JSONModel();
      $.sap.projectStatusData = new JSONModel();
      $.sap.wizData = new JSONModel([]); //Local Data for Form Wizard
      oView?.setModel($.sap.wizData, "wizData");
      const today = new Date();

      //Search Forms
      var formSearch = {
        dateFrom: new Date(today.getFullYear(), today.getMonth(), today.getDate() - 30),
        dateTo: today,
        maxHits: 50
      };
      $.sap.formSearch = new JSONModel(formSearch);
      oView?.setModel($.sap.formSearch, "formSearch");
      $.sap.formList = new JSONModel();
      oView?.setModel($.sap.formList, "formList");
    },
    handleRouteMatched: function _handleRouteMatched(oEvent) {
      $.sap.newForm = false; //Prevent direct navigation to FormDetails without wizard
      $.sap.activeController = this;
      $.sap.activeView = this.getView();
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
      $.sap.dbAction = "GET_DATA";
      $.sap.helper.callService();
    },
    //REQUIRED FUNCTION Handle subsequent actions.  This will be called by Helper
    doCustomFormAction: function _doCustomFormAction(event) {},
    onSelectForm: function _onSelectForm(oEvent) {
      debugger;
      var oItem = oEvent.getSource();
      var oCtx = oItem.getBindingContext("formList");
      var formId = oCtx?.getProperty("ID");
      if (formId) {
        $.sap.formId = formId;
        $.sap.router.navTo("FormDetailsById", {
          ID: $.sap.formId
        });
      }
    },
    onCreateNew: function _onCreateNew(oEvent) {
      $.sap.wizHelper.initWizDefaults();
      $.sap.helper.openDialog("FormWizDialog");
    },
    onCancelWizard: function _onCancelWizard(oEvent) {
      $.sap.helper.closeDialog("FormWizDialog");
    },
    onCreateForm: function _onCreateForm(oEvent) {
      $.sap.newForm = true;
      $.sap.helper.closeDialog("FormWizDialog");
      $.sap.router.navTo("FormDetails"); //Create New Form
    }
  });
  return Dashboard;
});
//# sourceMappingURL=Dashboard-dbg.controller.js.map
