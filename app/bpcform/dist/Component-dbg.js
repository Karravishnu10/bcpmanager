sap.ui.define(["sap/ui/core/UIComponent", "./model/models", "./utils/WizardHelper"], function (BaseComponent, ___model_models, __WizardHelper) {
  "use strict";

  function _interopRequireDefault(obj) {
    return obj && obj.__esModule && typeof obj.default !== "undefined" ? obj.default : obj;
  }
  const createDeviceModel = ___model_models["createDeviceModel"];
  const WizardHelper = _interopRequireDefault(__WizardHelper);
  /**
   * @namespace sce.bpcmanager.bpcform
   */
  const Component = BaseComponent.extend("sce.bpcmanager.bpcform.Component", {
    metadata: {
      manifest: "json",
      interfaces: ["sap.ui.core.IAsyncContentCreation"]
    },
    init: function _init() {
      // call the base component's init function
      BaseComponent.prototype.init.call(this);

      // set the device model
      this.setModel(createDeviceModel(), "device");

      // enable routing
      this.getRouter().initialize();
      $.sap.router = this.getRouter();

      //Initialize the Wizard Helper
      var wizHelper = new WizardHelper();
    }
  });
  return Component;
});
//# sourceMappingURL=Component-dbg.js.map
