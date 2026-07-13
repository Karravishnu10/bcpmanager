import Fragment from "sap/ui/core/Fragment";
import Button from "sap/m/Button";
import Container from "sap/ushell/Container";
import Caller from "./Caller";
import Dialog from "sap/m/Dialog";

export default class FnHelper
{
    private _nsp = "sce.bpcmanager.bpcform";
    public get nsp() : string {
        return this._nsp;
    }
    private _mDialogs = {};
    public get mDialogs(): any{
        return this._mDialogs;
    }
    public set mDialogs(value){
        this._mDialogs = value;
    }
    private _activeDialog = {};
    public get activeDialog(): any{
        return this._activeDialog;
    }
    public set activeDialog(value){
        this._activeDialog = value;
    }
    public constructor (controller: any, view: any){
        this.initialize(controller, view);
        $.sap.helper = this;
        this.initCallerEvents();
        return this;
    }
    public initialize(controller:any, view:any):void{
        $.sap.activeController = controller;
        $.sap.activeView = view;
    }
    public initCallerEvents():void{
        if (!$.sap.caller){
            $.sap.caller = new Caller();
        }
        if ($.sap.caller.mEventRegistry.wsComplete === undefined) {
            $.sap.caller.attachEvent("wsComplete", function (evt:any) {
                $.sap.helper.handleWsComplete(evt);
            });
        }
        if ($.sap.caller.mEventRegistry.wsError === undefined) {
            $.sap.caller.attachEvent("wsError", function (evt:any) {
                $.sap.helper.handleWsError(evt);
            });
        }
        if ($.sap.caller.mEventRegistry.formActionComplete === undefined) {
            $.sap.caller.attachEvent("formActionComplete", function (evt:any) {
                $.sap.helper.handleFormActionWs(evt);
            });
        }	               
    }
    public handleWsComplete(event:any){
        if($.sap.activeController.doCustomDataRead){
            $.sap.activeController.doCustomDataRead(event);
        }
        $.sap.helper.removeWaitMessage();
        $.sap.helper.initFunctionBar();
    }
    public handleWsError(event:any){

    }
	public addWaitMessage(event:any){
        this.openDialog("BusyDialog");
	}
    public removeWaitMessage(event:any){
		$.sap.helper.mDialogs["BusyDialog"].close();
	}
    public openDialog(sName:string):void{
        var dialog = $.sap.helper.mDialogs[sName];
        if (dialog === undefined) {
            var oDialog = Fragment.load({
                id: $.sap.activeView.getId(),
                type: "XML",
                name: $.sap.helper.nsp + ".dialogs."  + sName,
                controller: $.sap.activeController
            }).then((oDialog:Dialog) =>{
                $.sap.helper.mDialogs[sName] = oDialog;
                $.sap.activeView.addDependent(oDialog);
                oDialog.open();
            });
        }else{
            dialog.open();
        }
    }
    public closeDialog(sName:string):void{
        $.sap.helper.mDialogs[sName].close();
    }
    public handleFormActionWs(event:any){
        if($.sap.activeController.doCustomFormAction){
            $.sap.activeController.doCustomFormAction(event);
        }
        if ($.sap.currentStep && $.sap.currentStep.LeaveDb){
            //Reset Form Data and Navigate Home
            $.sap.dbAction = "";
            $.sap.formId = "";
            $.sap.formData.setData({});
            $.sap.helper.removeWaitMessage();
            this.navigateHome();
        }else{
            $.sap.helper.removeWaitMessage();
            $.sap.helper.initFunctionBar();
        }
    }
    public initFunctionBar():void{
        debugger;
        if(!$.sap.formData || !$.sap.formData.getData() || !$.sap.formData.getData().CurrentRole_RoleID){
            return;
        }
        if (!$.sap.buttons){
            $.sap.buttons = [];
        }
        var actionData = $.sap.wfHelper.getActionsForRole($.sap.formData.getData().CurrentRole_RoleID);
        var fnBar = $.sap.activeView.byId("functionBar");
        if (!fnBar){
            return;
        }
        fnBar.removeAllItems();
        for(var i=0; i < actionData.length; i++){
            var item = actionData[i];
            //Avoid creation of duplicate buttons
            var btn = $.sap.buttons.find((btn:any) => btn.getId() === item.ActionID);
            if(!btn){
                btn = new Button({
                    text: item.ShortText,
                    width: "100px",
                    type: "Emphasized",
                    tooltip: item.LongText,
                    id: item.ActionID,
                    enabled: {path:"$.sap.formValid"},
                    icon: item.IconName
                });
                btn.addStyleClass("sapUiSizeCompact sapUiTinyMarginEnd sapUiTinyMarginBottom");
                btn.attachEvent("press", function(evt:any){
                    $.sap.helper.handleAction(evt);
                });
                $.sap.buttons.push(btn);
            }
            fnBar.addItem(btn);
        }
        //Add Close Button
        var btnClose = $.sap.buttons.find((btn:any) => btn.getId() === "CLOSE");
        if(!btnClose){
            btnClose = new Button({
                text: "Close",
                type: "Negative",
                icon: "sap-icon://decline",
                id: "CLOSE"
            });
            btnClose.addStyleClass("sapUiSizeCompact sapUiTinyMarginEnd sapUiTinyMarginBottom");
            btnClose.attachEvent("press", function(evt:any){
                $.sap.helper.handleAction(evt);
            });
            $.sap.buttons.push(btnClose);
        }
        fnBar.addItem(btnClose);
    }
    public validateFormData():boolean{
        var bValid = true;
        var formData = $.sap.formData.getData();
        var fieldStatuses = $.sap.fieldStatusData.getData();
        for(var i=0; i<fieldStatuses.length; i++){
            var fieldStatus = fieldStatuses[i];
            var checkStatuses = fieldStatus.WorkflowStatus_code.split("|");
            //Check to see if the current form status is in the list of statuses for this field
            if(checkStatuses.indexOf(formData.WorkflowStatus_code) === -1){
                continue;
            }
            if(fieldStatus.FieldStatus === "Required"){
                var oField = $.sap.activeView.byId(fieldStatus.PropertyName);
                oField.removeStyleClass("required");
                oField.detachEvent("change", $.sap.helper.validateFormData); //Detach any previous event handlers to avoid duplicates
                oField.attachEvent("change", $.sap.helper.validateFormData);
                if (formData[fieldStatus.PropertyName] === undefined || 
                    formData[fieldStatus.PropertyName] === null || 
                    formData[fieldStatus.PropertyName].toString().trim() === ""){
                    oField.addStyleClass("required");
                    bValid = false;
                }
            }
        }
        $.sap.formValid = bValid;
        return bValid;
    }
    public commChange(event:any):void{
        var sText = event.getSource().getValue();
        $.sap.activeView.byId("commOkayButton").setEnabled(sText.trim().length > 0);
    }
    public handleAction(event:any): void{
        var action = event.getSource().getId();
        $.sap.dbAction = action;
        if (action === "CLOSE"){
            this.navigateHome();
        }else{
            $.sap.wfHelper.takeAction(action, $.sap.formData.getData());
        }
    }
    public async navigateHome():Promise<void>{
        var oSrv = await Container.getServiceAsync("CrossApplicationNavigation");
        // Navigate back to FLP home
        oSrv.toExternal({
            target: {
                shellHash: "#"
            }
        });
    }
    //Open attachment for loading
    public onAttOpen(event: any):void{

    }
    //Open Attachment URL in separate window
    public onUrlSelect(event: any): void{

    }
    //Add Attachment
    public onAttAdd(event: any): void{

    }
    //Unique Values
    public getUniqueValues(arr:Array<any>, prop:string): Array<any>{
        return arr.reduce((accumulator:any, current:any) => {
            const isDuplicate = accumulator.some((item:any) => item[prop] === current[prop]);
            if(!isDuplicate){
                accumulator.push(current);
            }
            return accumulator;
        }, [])
    }
    //Filter By Property
    public filterByProperty(arr:Array<any>, prop:string, compValue:any): Array<any>{
        return arr.filter((o:any) => o[prop] === compValue);
    }
    public callService():void{
        $.sap.helper.addWaitMessage();
        if(!$.sap.caller){
            $.sap.caller = new Caller();
        }
        $.sap.caller.CallService();
    }
}