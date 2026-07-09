using { bpcmanager.db } from '../db/schema';

service BPCFormService {

    entity BPCFormSet as projection on db.BPCForm;
    
    @readonly entity ProjectDriverSet as projection on db.ProjectDriver; //Value List for Project Driver
    @readonly entity ProjectStatusSet as projection on db.ProjectStatus;
    @readonly entity FormWizardSet as projection on db.FormWizard;
    @readonly entity FieldStatusSet as projection on db.FieldStatus;
    @readonly entity TestEnvironmentSet as projection on db.TestEnvironment; //Value List for Test Environment
    @readonly entity DegreeOfImpactSet as projection on db.DegreeOfImpact; //Value List for Degree of Impact
    //Workflow Entities
    @readonly entity WorkflowActionSet as projection on db.WorkflowAction;
    @readonly entity WorkflowRoleSet as projection on db.WorkflowRole;
    @readonly entity WorkflowRoleStatusSet as projection on db.WorkflowRoleStatus;
    @readonly entity WorkflowStatusSet as projection on db.WorkflowStatus;
    @readonly entity WorkflowStepSet as projection on db.WorkflowStep;
    @readonly entity RoleUsersSet as projection on db.RoleUsers;

}