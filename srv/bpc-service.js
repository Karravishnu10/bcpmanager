const cds = require('@sap/cds');
/*const { BPCForm, WorkflowLog } = cds.entities('bpcmanager.db');

module.exports = class BPCService extends cds.ApplicationService {
    async init() {
        this.on('CREATE', 'BPCFormSet', async (req) => {
            const { data } = req;
            const newForm = await INSERT.into(BPCForm).entries(data);
            return newForm;
        });

        this.on('READ', 'BPCFormSet', async (req) => {
            const forms = await SELECT.from(BPCForm);
            return forms;
        });

        this.on('CREATE', 'WorkflowLogSet', async (req) => {
            const { data } = req;
            const newLog = await INSERT.into(WorkflowLog).entries(data);
            return newLog;
        });

        this.on('READ', 'WorkflowLogSet', async (req) => {
            const logs = await SELECT.from(WorkflowLog);
            return logs;
        });

        await super.init();
    } 
};
*/