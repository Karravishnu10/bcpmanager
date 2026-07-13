sap.ui.define(["sap/ui/model/json/JSONModel"], function (JSONModel) {
  "use strict";

  class WfHelper {
    get currentStep() {
      return this._currentStep;
    }
    set currentStep(value) {
      this._currentStep = value;
    }
    constructor() {
      $.sap.wfHelper = this;
      this.initModels();
    }
    getWfStepData() {
      return $.sap.wfStepData.getData();
    }
    setWfStepData(data) {
      $.sap.wfStepData.setData(data);
      $.sap.wfStepData.refresh();
    }
    initModels() {
      if ($.sap.wfConfigInitialized) {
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
    checkUserValid(formData, userId) {
      if (formData === null || formData === undefined) {
        return false;
      }
      var bFound = false;
      var roleUsersData = $.sap.roleUsersData.getData();
      bFound = roleUsersData.some(item => item.RoleID.RoleID === formData.CurrentRole_RoleID && item.UserID === userId);
      return bFound;
    }
    takeAction(actionID, formData) {
      var wfActions = this.getActionsForRole(formData.CurrentRole_RoleID);
      $.sap.currentAction = wfActions.find(item => item.ActionID === actionID);
      var stepData = this.getWfStepData();
      $.sap.currentStep = stepData.find(item => item.Action_ActionID === actionID && item.RoleFrom_RoleID === formData.CurrentRole_RoleID);
      formData.CurrentRole_RoleID = $.sap.currentStep.RoleTo_RoleID;
      formData.WorkflowStatus_code = $.sap.currentAction.WorkflowStatus_code;
      //Call Service to Update Form Data and Log Action
      $.sap.helper.callService();
    }
    writeWfLog(actionID, formData) {
      var logData = {
        LogID: globalThis.crypto.randomUUID(),
        FormID: formData.ID,
        StepID: $.sap.currentStep.StepID,
        ActionID: $.sap.currentAction.ActionID,
        ActionBy: $.sap.userId,
        ActionRole: $.sap.currentStep.RoleFrom_RoleID,
        ActionDate: new Date(),
        Comments: formData.Comments
      };
    }
    getFormEditable(formData) {
      var wfRoleStatusData = $.sap.wfRoleStatusData.getData();
      var bEditable = false;
      var roleStatus = wfRoleStatusData.find(item => item.Role.code === formData.CurrentRole && item.WorkflowStatus.code === formData.WorkflowStatus_code);
      if (roleStatus) {
        bEditable = roleStatus.Editable;
      }
      return bEditable;
    }
    getActionsForRole(roleCode) {
      var formData = $.sap.formData.getData();
      var wfActions = [];
      var wfStepData = this.getWfStepData();
      var actionData = $.sap.wfActionData.getData();
      for (var i = 0; i < wfStepData.length; i++) {
        var step = wfStepData[i];
        if (step.CheckStatus_code && step.CheckStatus_code !== formData.WorkflowStatus_code) {
          continue;
        }
        if (wfStepData[i].RoleFrom_RoleID === roleCode) {
          var actionItem = actionData.find(action => action.ActionID === wfStepData[i].Action_ActionID);
          wfActions.push(actionItem);
        }
      }
      return wfActions;
    }
    getInitialRole() {
      var wfRoleData = $.sap.wfRoleData.getData();
      var initialRole = wfRoleData.find(item => item.InitialRole === true);
      if (initialRole) {
        return initialRole.RoleID;
      } else {
        return "";
      }
    }
    getInitialStatus() {
      var wfStatusData = $.sap.wfStatusData.getData();
      var initialStatus = wfStatusData.find(item => item.InitialStatus === true);
      if (initialStatus) {
        return initialStatus.code;
      } else {
        return "";
      }
    }
    initWorkflowForForm(formData) {
      var wfStepData = this.getWfStepData();
    }
  }
  return WfHelper;
});
//# sourceMappingURL=WfHelper-dbg.js.map
