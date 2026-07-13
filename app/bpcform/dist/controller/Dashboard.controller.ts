import Controller from "sap/ui/core/mvc/Controller";
import JSONModel from "sap/ui/model/json/JSONModel";
import Formatter from "../utils/Formatter";
import FnHelper from "../utils/FnHelper";
import WfHelper from "../utils/WfHelper";

/**
 * @namespace sce.bpcmanager.bpcform.controller
 */
export default class Dashboard extends Controller {
    public helper:FnHelper
    public wfHelper:WfHelper
    public formatter:Formatter

    public onInit(): void {
        this.initModels();
        var oRoute = $.sap.router.getRoute("Dashboard");
        oRoute.attachMatched(this.handleRouteMatched, this);        
    }
    public initModels(): void {
        //Navigation back to dashboard
        $.sap.navToDashboard = true;
        var oView = this.getView();
        var viewDefaults = {
        }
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
    }
    public handleRouteMatched(oEvent: any): void {
        $.sap.newForm = false;  //Prevent direct navigation to FormDetails without wizard
        $.sap.activeController = this;
        $.sap.activeView = this.getView();
        if (this.helper === undefined) {
            this.helper = new FnHelper(this, this.getView());
        }else{
            $.sap.helper = this.helper;
        }
        if (this.wfHelper === undefined) {
            this.wfHelper = new WfHelper();
        }else{
            $.sap.wfHelper = this.wfHelper;
        }
        $.sap.dbAction = "GET_DATA";
        $.sap.helper.callService();
    }
	//REQUIRED FUNCTION Handle subsequent actions.  This will be called by Helper
    public doCustomFormAction(event: any):void{

    }    
    public onSelectForm(oEvent: any): void {
        debugger;
        var oItem = oEvent.getSource();
        var oCtx = oItem.getBindingContext("formList");
        var formId = oCtx?.getProperty("ID");
        if (formId) {
            $.sap.formId = formId;
            $.sap.router.navTo("FormDetailsById", { ID: $.sap.formId });
        }
    }
    public onCreateNew(oEvent: any): void {
        $.sap.wizHelper.initWizDefaults();
        $.sap.helper.openDialog("FormWizDialog");
    }
    public onCancelWizard(oEvent: any): void {
        $.sap.helper.closeDialog("FormWizDialog");
    }
    public onCreateForm(oEvent: any): void {
        $.sap.newForm = true;
        $.sap.helper.closeDialog("FormWizDialog");
        $.sap.router.navTo("FormDetails"); //Create New Form
    }
}