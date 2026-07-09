using { bpcmanager.db } from '../db/schema';

service BpcAdminService {

    entity ProjectDriverSet as projection on db.ProjectDriver; //Value List for Project Driver
    entity ProjectStatusSet as projection on db.ProjectStatus;
    entity FormWizardSet as projection on db.FormWizard;
    entity FieldStatusSet as projection on db.FieldStatus;
    entity TestEnvironmentSet as projection on db.TestEnvironment; //Value List for Test Environment
    entity DegreeOfImpactSet as projection on db.DegreeOfImpact; //Value List for Degree of Impact
    //Workflow Entities
    entity WorkflowActionSet as projection on db.WorkflowAction;
    entity WorkflowRoleSet as projection on db.WorkflowRole;
    entity WorkflowRoleStatusSet as projection on db.WorkflowRoleStatus;
    entity WorkflowStatusSet as projection on db.WorkflowStatus;
    entity WorkflowStepSet as projection on db.WorkflowStep;
    entity RoleUsersSet as projection on db.RoleUsers;    

}