import BaseComponent from "sap/ui/core/UIComponent";
import { createDeviceModel } from "./model/models";
import WizardHelper from "./utils/WizardHelper";

/**
 * @namespace sce.bpcmanager.bpcform
 */
export default class Component extends BaseComponent {

	public static metadata = {
		manifest: "json",
        interfaces: [
            "sap.ui.core.IAsyncContentCreation"
        ]
	};

	public init() : void {
		// call the base component's init function
		super.init();

        // set the device model
        this.setModel(createDeviceModel(), "device");

        // enable routing
        this.getRouter().initialize();

        $.sap.router = this.getRouter();

        //Initialize the Wizard Helper
        var wizHelper = new WizardHelper();
	}
}