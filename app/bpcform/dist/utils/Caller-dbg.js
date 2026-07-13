sap.ui.define(["sap/m/MessageBox", "sap/ui/core/Control", "sap/ui/core/format/DateFormat"], function (MessageBox, Control, DateFormat) {
  "use strict";

  class Caller extends Control {
    _firstCall = true;
    _firstWfCall = true;
    convertObject(oIn) {
      var ret = {};
      for (var prop in oIn) {
        if (oIn[prop] instanceof Date) {
          ret[prop] = DateFormat.getDateInstance({
            pattern: "yMMdd"
          }).format(oIn[prop]);
        } else {
          ret[prop] = oIn[prop] ? oIn[prop].toString() : "";
        }
      }
      return ret;
    }
    fetchWorkflowConfig() {
      if (!this._firstWfCall) {
        return;
      }
      this._firstWfCall = false;
      var url = "/WorkflowActionSet";
      var oModel = $.sap.activeController.getOwnerComponent().getModel();
      var that = this;
      oModel.read(url, {
        method: "GET",
        success: function (data, response) {
          $.sap.wfActionData.setData(data.results);
          $.sap.wfActionData.refresh();
        },
        error: function (error) {
          that.handleCallError(error);
        }
      });
      url = "/WorkflowRoleSet";
      oModel.read(url, {
        method: "GET",
        success: function (data, response) {
          $.sap.wfRoleData.setData(data.results);
          $.sap.wfRoleData.refresh();
        },
        error: function (error) {
          that.handleCallError(error);
        }
      });
      url = "/WorkflowRoleStatusSet";
      oModel.read(url, {
        method: "GET",
        success: function (data, response) {
          $.sap.wfRoleStatusData.setData(data.results);
          $.sap.wfRoleStatusData.refresh();
        },
        error: function (error) {
          that.handleCallError(error);
        }
      });
      url = "/WorkflowStatusSet";
      oModel.read(url, {
        method: "GET",
        success: function (data, response) {
          $.sap.wfStatusData.setData(data.results);
          $.sap.wfStatusData.refresh();
        },
        error: function (error) {
          that.handleCallError(error);
        }
      });
      url = "/WorkflowStepSet";
      oModel.read(url, {
        method: "GET",
        success: function (data, response) {
          $.sap.wfStepData.setData(data.results);
          $.sap.wfStepData.refresh();
        },
        error: function (error) {
          that.handleCallError(error);
        }
      });
      url = "/RoleUsersSet";
      oModel.read(url, {
        method: "GET",
        success: function (data, response) {
          $.sap.roleUsersData.setData(data.results);
          $.sap.roleUsersData.refresh();
        },
        error: function (error) {
          that.handleCallError(error);
        }
      });
    }
    fetchCommonData() {
      if (!this._firstCall) {
        return;
      }
      this._firstCall = false;
      //Get Configuration Data for Form Wizard
      var url = "/FormWizardSet";
      var oModel = $.sap.activeController.getOwnerComponent().getModel();
      var that = this;
      oModel.read(url, {
        method: "GET",
        success: function (data, response) {
          $.sap.formWizardData.setData(data.results);
          $.sap.formWizardData.refresh();
        },
        error: function (error) {
          that.handleCallError(error);
        }
      });
      var url = "/FieldStatusSet";
      oModel.read(url, {
        method: "GET",
        success: function (data, response) {
          $.sap.fieldStatusData.setData(data.results);
          $.sap.fieldStatusData.refresh();
        },
        error: function (error) {
          that.handleCallError(error);
        }
      });
      var url = "/ProjectStatusSet";
      oModel.read(url, {
        method: "GET",
        success: function (data, response) {
          $.sap.projectStatusData.setData(data.results);
          $.sap.projectStatusData.refresh();
        },
        error: function (error) {
          that.handleCallError(error);
        }
      });
    }
    CallService() {
      var url = "";
      var oModel = $.sap.activeController.getOwnerComponent().getModel();
      this.fetchCommonData(); //Fetch common data first.
      this.fetchWorkflowConfig();
      const that = this;
      switch ($.sap.dbAction) {
        case "GET_DATA":
          url = "/BPCFormSet";
          oModel.read(url, {
            method: "GET",
            success: function (data, response) {
              $.sap.formList.setData(data.results);
              $.sap.formList.refresh();
              that.fireEvent("wsComplete");
            },
            error: function (error) {
              that.handleCallError(error);
            }
          });
          break;
        case "GET_DETAILS":
          url = "/BPCFormSet('" + $.sap.formId + "')";
          oModel.read(url, {
            method: "GET",
            success: function (data, response) {
              $.sap.formData.setData(data);
              $.sap.formData.refresh();
              that.fireEvent("wsComplete");
            },
            error: function (error) {
              that.handleCallError(error);
            }
          });
          break;
        default:
          url = "/BPCFormSet"; //('" + $.sap.formId + "')";
          $.sap.dbaction = "";
          var mParameters = {
            success: function (data, response) {
              $.sap.formData.setData(data);
              $.sap.formData.refresh();
              that.fireEvent("formActionComplete");
            },
            error: function (error) {
              that.handleCallError(error);
            }
          };
          var o = {
            d: $.sap.formData.getData()
          }; //Important
          oModel.create(url, o, mParameters);
          break;
      }
    }
    handleCallError(error) {
      MessageBox.error(error.message);
    }
  }
  return Caller;
});
//# sourceMappingURL=Caller-dbg.js.map
