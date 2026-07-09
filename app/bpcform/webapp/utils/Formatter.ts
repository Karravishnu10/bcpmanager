import Control from "sap/ui/core/Control";

export default class Formatter extends Control
{
    public formatVlValue(fName:string, fValue:string):string{
        var sRet = "";
        var prop = fName;
        var value = fValue;
        var valueList = $.sap.valueLists[prop + "VList"];
        if (valueList){
            var oItem = valueList.find((o) => o[prop] === value);
            sRet = oItem? oItem[prop + "Text"] : "";
        }
        return sRet;
    }
}