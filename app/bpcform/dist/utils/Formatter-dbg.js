sap.ui.define(["sap/ui/core/Control"], function (Control) {
  "use strict";

  class Formatter extends Control {
    formatVlValue(fName, fValue) {
      var sRet = "";
      var prop = fName;
      var value = fValue;
      var valueList = $.sap.valueLists[prop + "VList"];
      if (valueList) {
        var oItem = valueList.find(o => o[prop] === value);
        sRet = oItem ? oItem[prop + "Text"] : "";
      }
      return sRet;
    }
  }
  return Formatter;
});
//# sourceMappingURL=Formatter-dbg.js.map
