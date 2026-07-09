import JSONModel from "sap/ui/model/json/JSONModel";

export default class WfHelper{
    private _currentStep:any;
    public get currentStep(): any{
        return this._currentStep;
    }
    public set currentStep(value:any){
        this._currentStep = value;
    }
    public constructor(){
        $.sap.wfHelper = this;
        this.initModels();
    }
    public getWfStepData(): any{
        return $.sap.wfStepData.getData();
    }
    public setWfStepData(data:any): void{
        $.sap.wfStepData.setData(data);
        $.sap.wfStepData.refresh();
    }
    public initModels(): void{
        if($.sap.wfConfigInitialized){
           return;
        }
        $.sap.wfConfigInitialized = true;
        $.sap.wfActionData = new JSONModel();
        $.sap.wfRoleData = new JSONModel();
        $.sap.wfRoleStatusData = new JSONModel();
        $.sap.wfStatusData = new JSONModel();
        $.sap.wfStepData = new JSONModel();
        $.sap.roleUsersData = new JSONModel();
    }
    public checkUserValid(formData:any, userId:string): boolean{
        if (formData === null || formData === undefined){
            return false;
        }
        var bFound = false;
        var roleUsersData = $.sap.roleUsersData.getData();
        bFound = roleUsersData.some((item:any) => item.RoleID.RoleID === formData.CurrentRole_RoleID 
                                               && item.UserID === userId);
        return bFound;
    }
    public takeAction(actionID:string, formData:any): void{
        var wfActions = this.getActionsForRole(formData.CurrentRole_RoleID);
        $.sap.currentAction = wfActions.find((item:any) => item.ActionID === actionID);
        var stepData = this.getWfStepData();
        $.sap.currentStep = stepData.find((item:any) => item.Action_ActionID === actionID && item.RoleFrom_RoleID === formData.CurrentRole_RoleID);
        formData.CurrentRole_RoleID = $.sap.currentStep.RoleTo_RoleID;
        formData.WorkflowStatus_code = $.sap.currentAction.WorkflowStatus_code;
        //Call Service to Update Form Data and Log Action
        $.sap.helper.callService();
    }
    public writeWfLog(actionID:string, formData:any): void{
        var logData = {
                LogID: globalThis.crypto.randomUUID(),
                FormID: formData.ID,
                StepID: $.sap.currentStep.StepID,
                ActionID:$.sap.currentAction.ActionID,
                ActionBy: $.sap.userId,
                ActionRole: $.sap.currentStep.RoleFrom_RoleID,
                ActionDate: new Date(),
                Comments: formData.Comments
        };
    }
    public getFormEditable(formData:any): boolean{
        var wfRoleStatusData = $.sap.wfRoleStatusData.getData();
        var bEditable = false;
        var roleStatus = wfRoleStatusData.find((item:any) => item.Role.code === formData.CurrentRole && item.WorkflowStatus.code === formData.WorkflowStatus_code);
        if(roleStatus){
            bEditable = roleStatus.Editable;
        }
        return bEditable;
    }
    public getActionsForRole(roleCode:string): any[]{
        var formData = $.sap.formData.getData();
        var wfActions:any[] = [];
        var wfStepData = this.getWfStepData();
        var actionData = $.sap.wfActionData.getData();
        for(var i=0; i<wfStepData.length; i++){
            var step = wfStepData[i];
            if(step.CheckStatus_code && step.CheckStatus_code !== formData.WorkflowStatus_code){
                continue;
            }
            if(wfStepData[i].RoleFrom_RoleID === roleCode){
                var actionItem = actionData.find((action:any) => action.ActionID === wfStepData[i].Action_ActionID);
                wfActions.push(actionItem);
            }
        }
        return wfActions;
    }
    public getInitialRole(): string{
        var wfRoleData = $.sap.wfRoleData.getData();
        var initialRole = wfRoleData.find((item:any) => item.InitialRole === true);
        if(initialRole){
            return initialRole.RoleID;
        }else{
            return "";
        }
    }
    public getInitialStatus(): string{
        var wfStatusData = $.sap.wfStatusData.getData();
        var initialStatus = wfStatusData.find((item:any) => item.InitialStatus === true);
        if(initialStatus){
            return initialStatus.code;
        }else{
            return "";
        }
    }
    public initWorkflowForForm(formData:any): void{
        var wfStepData = this.getWfStepData();
    }
}