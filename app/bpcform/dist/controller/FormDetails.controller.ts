import Controller from "sap/ui/core/mvc/Controller";
import JSONModel from "sap/ui/model/json/JSONModel";
import Caller from "../utils/Caller";
import FnHelper from "../utils/FnHelper";
import Formatter from "../utils/Formatter";
import MessageToast from "sap/m/MessageToast";
import WfHelper from "../utils/WfHelper";

/**
 * @namespace sce.bpcmanager.bpcform.controller
 */
export default class FormDetails extends Controller {
    public helper:FnHelper;
    public wfHelper:WfHelper;
    public formatter:Formatter;
    public onInit(): void {
        this.initModels();
        var oRoute = $.sap.router.getRoute("FormDetails");
        oRoute.attachMatched(this.handleRouteMatched, this);
        var oRouteById = $.sap.router.getRoute("FormDetailsById");
        oRouteById.attachMatched(this.handleRouteMatched, this);              
    }
    public initModels():void{
        var oView = this.getView();
        var viewDefaults = {
            editable: false,
            comments: ""
        }

        //Configuration Data
        $.sap.wizData = new JSONModel();
        if(!$.sap.projectStatusData){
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
        
        if(!$.sap.caller){
            $.sap.caller = new Caller();
        }
    }
    public handleRouteMatched(event:any):void{
        debugger;
        var oArgs = event.getParameter("arguments");
        $.sap.formId = oArgs.ID ? oArgs.ID : "";
        $.sap.activeController = this;
        $.sap.activeView = this.getView();
        $.sap.formValid = true;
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
        if ($.sap.formId !== "") {
            $.sap.dbAction = "GET_DETAILS";
            $.sap.helper.callService();
        }else if($.sap.formId === "" && $.sap.newForm){
            this.initFormData();
            $.sap.helper.initFunctionBar();
        }else 
        {
            MessageToast.show("No Form ID provided.  Returning to Dashboard");
            $.sap.router.navTo("Dashboard");
        }
    }
    public initFormData():void{
        var fd = $.sap.formData.getData();
        fd.ID = $.sap.formId = globalThis.crypto.randomUUID();
        fd.WorkflowStatus_code = $.sap.wfHelper.getInitialStatus();
        fd.CurrentRole_RoleID = $.sap.wfHelper.getInitialRole();
        fd.ProjectStatus_WorkflowStatus_code = $.sap.activeController.getProjectStatus(fd.WorkflowStatus_code);
        $.sap.formData.setData(fd);
        $.sap.formData.refresh();
        $.sap.helper.validateFormData();
    }
    public getProjectStatus(wfStatusCode:string):string{
        var projectStatusData = $.sap.projectStatusData.getData();
        var statusItem = projectStatusData.find((item:any) => item.WorkflowStatus_code === wfStatusCode);
        if(statusItem){
            return statusItem.code;
        }else{
            return "";
        }
    }
	//REQUIRED FUNCTION Handle any Form Specific Data Read.  This will be called by Helper		
    public doCustomDataRead():void{
        switch ($.sap.dbAction) {
            case "GET_DETAILS":
                //Add any custom data read logic here
                $.sap.helper.validateFormData();
                break;
            case "GET_DATA":
                //Add any custom data read logic here
                break;
        }
    }
	//REQUIRED FUNCTION Validate Form Specific Data.  This will be called by Helper
    public doCustomValidation():boolean{
        return true;
    }
	//REQUIRED FUNCTION Handle subsequent actions.  This will be called by Helper
    public doCustomFormAction(event: any):void{

    }    
    //Build Form Wizard
    public buildFormWizard():void{

    }
}