import MessageBox from "sap/m/MessageBox";
import Control from "sap/ui/core/Control";
import DateFormat from "sap/ui/core/format/DateFormat";

export default class Caller extends Control
{
    private _firstCall:Boolean = true;
    private _firstWfCall:Boolean = true;
    public convertObject(oIn:any):any{
        var ret:any = {};
        for(var prop in oIn){
            if (oIn[prop] instanceof Date){
                ret[prop] = DateFormat.getDateInstance({ pattern: "yMMdd" }).format(oIn[prop]);
            }else{
                ret[prop] = oIn[prop] ? oIn[prop].toString() : "";
            }
        }
        return ret;
    }
    public fetchWorkflowConfig():void{
        if(!this._firstWfCall){
            return;
        }
        this._firstWfCall = false;
        var url = "/WorkflowActionSet";
        var oModel = $.sap.activeController.getOwnerComponent().getModel();
        var that = this;
        oModel.read(url, {
            method: "GET",
            success: function (data:any, response:any) {
                $.sap.wfActionData.setData(data.results);
                $.sap.wfActionData.refresh();
            },
            error: function (error:any) {
                that.handleCallError(error);
            }
        });
        url = "/WorkflowRoleSet";
        oModel.read(url, {
            method: "GET",
            success: function (data:any, response:any) {
                $.sap.wfRoleData.setData(data.results);
                $.sap.wfRoleData.refresh();
            },
            error: function (error:any) {
                that.handleCallError(error);
            }
        });
        url = "/WorkflowRoleStatusSet";
        oModel.read(url, {
            method: "GET",
            success: function (data:any, response:any) {
                $.sap.wfRoleStatusData.setData(data.results);
                $.sap.wfRoleStatusData.refresh();
            },
            error: function (error:any) {
                that.handleCallError(error);
            }
        });
        url = "/WorkflowStatusSet";
        oModel.read(url, {
            method: "GET",
            success: function (data:any, response:any) {
                $.sap.wfStatusData.setData(data.results);
                $.sap.wfStatusData.refresh();
            },
            error: function (error:any) {
                that.handleCallError(error);
            }
        }); 
        url = "/WorkflowStepSet";
        oModel.read(url, {
            method: "GET",
            success: function (data:any, response:any) {
                $.sap.wfStepData.setData(data.results);
                $.sap.wfStepData.refresh();
            },
            error: function (error:any) {
                that.handleCallError(error);
            }
        }); 
        url = "/RoleUsersSet";
        oModel.read(url, {
            method: "GET",
            success: function (data:any, response:any) {
                $.sap.roleUsersData.setData(data.results);
                $.sap.roleUsersData.refresh();
            },
            error: function (error:any) {
                that.handleCallError(error);
            }
        }); 
    }
    public fetchCommonData():void{
        if(!this._firstCall){
            return;
        }
        this._firstCall = false;
        //Get Configuration Data for Form Wizard
        var url = "/FormWizardSet";
        var oModel = $.sap.activeController.getOwnerComponent().getModel();
        var that = this;
        oModel.read(url, {
            method: "GET",
            success: function (data:any, response:any) {
                $.sap.formWizardData.setData(data.results);
                $.sap.formWizardData.refresh();
            },
            error: function (error:any) {
                that.handleCallError(error);
            }
        });
        var url = "/FieldStatusSet";
        oModel.read(url, {
            method: "GET",
            success: function (data:any, response:any) {
                $.sap.fieldStatusData.setData(data.results);
                $.sap.fieldStatusData.refresh();
            },
            error: function (error:any) {
                that.handleCallError(error);
            }
        });
        var url = "/ProjectStatusSet";
        oModel.read(url, {
            method: "GET",
            success: function (data:any, response:any) {
                $.sap.projectStatusData.setData(data.results);
                $.sap.projectStatusData.refresh();
            },
            error: function (error:any) {
                that.handleCallError(error);
            }
        });
    }
    public CallService():void{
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
                    success: function (data:any, response:any) {
                        $.sap.formList.setData(data.results);
                        $.sap.formList.refresh();
                        that.fireEvent("wsComplete");
                    },
                    error: function (error:any) {
                        that.handleCallError(error);
                    }
                });
                break;
            case "GET_DETAILS":
                url = "/BPCFormSet('" + $.sap.formId + "')";
                oModel.read(url, {
                    method: "GET",
                    success: function (data:any, response:any) {
                        $.sap.formData.setData(data);
                        $.sap.formData.refresh();
                        that.fireEvent("wsComplete");
                    },
                    error: function (error:any) {
                        that.handleCallError(error);
                    }
                });
                break;
            default:
                url = "/BPCFormSet"//('" + $.sap.formId + "')";
                $.sap.dbaction = "";
                var mParameters = {
                    success: function (data:any, response:any) {
                        $.sap.formData.setData(data);
                        $.sap.formData.refresh();
                        that.fireEvent("formActionComplete");
                    },
                    error: function (error:any) {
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
    public handleCallError(error:any){
		MessageBox.error(error.message);
    }
}