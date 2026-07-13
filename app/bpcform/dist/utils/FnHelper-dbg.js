sap.ui.define(["sap/ui/core/Fragment", "sap/m/Button", "sap/ushell/Container", "./Caller"], function (Fragment, Button, Container, __Caller) {
  "use strict";

  function _interopRequireDefault(obj) {
    return obj && obj.__esModule && typeof obj.default !== "undefined" ? obj.default : obj;
  }
  const Caller = _interopRequireDefault(__Caller);
  class FnHelper {
    _nsp = "sce.bpcmanager.bpcform";
    get nsp() {
      return this._nsp;
    }
    _mDialogs = {};
    get mDialogs() {
      return this._mDialogs;
    }
    set mDialogs(value) {
      this._mDialogs = value;
    }
    _activeDialog = {};
    get activeDialog() {
      return this._activeDialog;
    }
    set activeDialog(value) {
      this._activeDialog = value;
    }
    constructor(controller, view) {
      this.initialize(controller, view);
      $.sap.helper = this;
      this.initCallerEvents();
      return this;
    }
    initialize(controller, view) {
      $.sap.activeController = controller;
      $.sap.activeView = view;
    }
    initCallerEvents() {
      if (!$.sap.caller) {
        $.sap.caller = new Caller();
      }
      if ($.sap.caller.mEventRegistry.wsComplete === undefined) {
        $.sap.caller.attachEvent("wsComplete", function (evt) {
          $.sap.helper.handleWsComplete(evt);
        });
      }
      if ($.sap.caller.mEventRegistry.wsError === undefined) {
        $.sap.caller.attachEvent("wsError", function (evt) {
          $.sap.helper.handleWsError(evt);
        });
      }
      if ($.sap.caller.mEventRegistry.formActionComplete === undefined) {
        $.sap.caller.attachEvent("formActionComplete", function (evt) {
          $.sap.helper.handleFormActionWs(evt);
        });
      }
    }
    handleWsComplete(event) {
      if ($.sap.activeController.doCustomDataRead) {
        $.sap.activeController.doCustomDataRead(event);
      }
      $.sap.helper.removeWaitMessage();
      $.sap.helper.initFunctionBar();
    }
    handleWsError(event) {}
    addWaitMessage(event) {
      this.openDialog("BusyDialog");
    }
    removeWaitMessage(event) {
      $.sap.helper.mDialogs["BusyDialog"].close();
    }
    openDialog(sName) {
      var dialog = $.sap.helper.mDialogs[sName];
      if (dialog === undefined) {
        var oDialog = Fragment.load({
          id: $.sap.activeView.getId(),
          type: "XML",
          name: $.sap.helper.nsp + ".dialogs." + sName,
          controller: $.sap.activeController
        }).then(oDialog => {
          $.sap.helper.mDialogs[sName] = oDialog;
          $.sap.activeView.addDependent(oDialog);
          oDialog.open();
        });
      } else {
        dialog.open();
      }
    }
    closeDialog(sName) {
      $.sap.helper.mDialogs[sName].close();
    }
    handleFormActionWs(event) {
      if ($.sap.activeController.doCustomFormAction) {
        $.sap.activeController.doCustomFormAction(event);
      }
      if ($.sap.currentStep && $.sap.currentStep.LeaveDb) {
        //Reset Form Data and Navigate Home
        $.sap.dbAction = "";
        $.sap.formId = "";
        $.sap.formData.setData({});
        $.sap.helper.removeWaitMessage();
        this.navigateHome();
      } else {
        $.sap.helper.removeWaitMessage();
        $.sap.helper.initFunctionBar();
      }
    }
    initFunctionBar() {
      debugger;
      if (!$.sap.formData || !$.sap.formData.getData() || !$.sap.formData.getData().CurrentRole_RoleID) {
        return;
      }
      if (!$.sap.buttons) {
        $.sap.buttons = [];
      }
      var actionData = $.sap.wfHelper.getActionsForRole($.sap.formData.getData().CurrentRole_RoleID);
      var fnBar = $.sap.activeView.byId("functionBar");
      if (!fnBar) {
        return;
      }
      fnBar.removeAllItems();
      for (var i = 0; i < actionData.length; i++) {
        var item = actionData[i];
        //Avoid creation of duplicate buttons
        var btn = $.sap.buttons.find(btn => btn.getId() === item.ActionID);
        if (!btn) {
          btn = new Button({
            text: item.ShortText,
            width: "100px",
            type: "Emphasized",
            tooltip: item.LongText,
            id: item.ActionID,
            enabled: {
              path: "$.sap.formValid"
            },
            icon: item.IconName
          });
          btn.addStyleClass("sapUiSizeCompact sapUiTinyMarginEnd sapUiTinyMarginBottom");
          btn.attachEvent("press", function (evt) {
            $.sap.helper.handleAction(evt);
          });
          $.sap.buttons.push(btn);
        }
        fnBar.addItem(btn);
      }
      //Add Close Button
      var btnClose = $.sap.buttons.find(btn => btn.getId() === "CLOSE");
      if (!btnClose) {
        btnClose = new Button({
          text: "Close",
          type: "Negative",
          icon: "sap-icon://decline",
          id: "CLOSE"
        });
        btnClose.addStyleClass("sapUiSizeCompact sapUiTinyMarginEnd sapUiTinyMarginBottom");
        btnClose.attachEvent("press", function (evt) {
          $.sap.helper.handleAction(evt);
        });
        $.sap.buttons.push(btnClose);
      }
      fnBar.addItem(btnClose);
    }
    validateFormData() {
      var bValid = true;
      var formData = $.sap.formData.getData();
      var fieldStatuses = $.sap.fieldStatusData.getData();
      for (var i = 0; i < fieldStatuses.length; i++) {
        var fieldStatus = fieldStatuses[i];
        var checkStatuses = fieldStatus.WorkflowStatus_code.split("|");
        //Check to see if the current form status is in the list of statuses for this field
        if (checkStatuses.indexOf(formData.WorkflowStatus_code) === -1) {
          continue;
        }
        if (fieldStatus.FieldStatus === "Required") {
          var oField = $.sap.activeView.byId(fieldStatus.PropertyName);
          oField.removeStyleClass("required");
          oField.detachEvent("change", $.sap.helper.validateFormData); //Detach any previous event handlers to avoid duplicates
          oField.attachEvent("change", $.sap.helper.validateFormData);
          if (formData[fieldStatus.PropertyName] === undefined || formData[fieldStatus.PropertyName] === null || formData[fieldStatus.PropertyName].toString().trim() === "") {
            oField.addStyleClass("required");
            bValid = false;
          }
        }
      }
      $.sap.formValid = bValid;
      return bValid;
    }
    commChange(event) {
      var sText = event.getSource().getValue();
      $.sap.activeView.byId("commOkayButton").setEnabled(sText.trim().length > 0);
    }
    handleAction(event) {
      var action = event.getSource().getId();
      $.sap.dbAction = action;
      if (action === "CLOSE") {
        this.navigateHome();
      } else {
        $.sap.wfHelper.takeAction(action, $.sap.formData.getData());
      }
    }
    async navigateHome() {
      var oSrv = await Container.getServiceAsync("CrossApplicationNavigation");
      // Navigate back to FLP home
      oSrv.toExternal({
        target: {
          shellHash: "#"
        }
      });
    }
    //Open attachment for loading
    onAttOpen(event) {}
    //Open Attachment URL in separate window
    onUrlSelect(event) {}
    //Add Attachment
    onAttAdd(event) {}
    //Unique Values
    getUniqueValues(arr, prop) {
      return arr.reduce((accumulator, current) => {
        const isDuplicate = accumulator.some(item => item[prop] === current[prop]);
        if (!isDuplicate) {
          accumulator.push(current);
        }
        return accumulator;
      }, []);
    }
    //Filter By Property
    filterByProperty(arr, prop, compValue) {
      return arr.filter(o => o[prop] === compValue);
    }
    callService() {
      $.sap.helper.addWaitMessage();
      if (!$.sap.caller) {
        $.sap.caller = new Caller();
      }
      $.sap.caller.CallService();
    }
  }
  return FnHelper;
});
//# sourceMappingURL=FnHelper-dbg.js.map
