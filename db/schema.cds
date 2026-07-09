using {cuid, managed} from '@sap/cds/common';

namespace bpcmanager.db;

@cds.persistence.skip
entity BPCForm: cuid, managed {
    key ID : UUID @default.uuid;
    ProjectName: String(255);
    SubProjectName: String(255);
    Description: String(255);
    ProjectManager: String(255);
    ProjectStatus: Association to ProjectStatus;
    GoliveDate: DateTime;
    BusinessJustification: String(255);
    ApprovalStatus: YesNoEnum;
    ApprovalComments: String(255);
    //Routing Data
    WorkflowStatus: Association to WorkflowStatus;
    CurrentRole: Association to WorkflowRole;
    NextRole: Association to WorkflowRole;
    //General Information
    ProjectDriver: Association to ProjectDriver; //1. Project Driver
    ProjectDriverDetails: String(255);
    NGImpact: YesNoEnum; //2. NextGen Impact
    NGImpactDetails: String(255);
    NGReplacementImpact: YesNoEnum; //3. NextGen Replacement Impact
    NGReplacementImpactDetails: String(255);
    ShortTermImpact: YesNoEnum; //4. Short Term Impact
    ShortTermImpactDetails: String(255);
    InNGScope: YesNoEnum; //5. In NextGen Scope
    InNGScopeDetails: String(255);
    ScopeCreepCRSubmitted: YesNoEnum; //6. Scope Creep CR Submitted
    ScopeCreepCRSubmittedDetails: String(255);
    ScopeCreepBudgetAllocated: YesNoEnum; //7. Scope Creep Budget Allocated
    ScopeCreepBudgetAllocatedDetails: String(255);
    NGDependencyOnSuccess: YesNoEnum; //8. NextGen Dependency on Success
    NGDependencyOnSuccessDetails: String(255);
    NGRiskOnInstability: YesNoEnum; //9. NextGen Risk on Instability
    NGRiskOnInstabilityDetails: String(255);
    NGRiskOnPartialCompletion: YesNoEnum; //10. NextGen Risk on Partial Completion
    NGRiskOnPartialCompletionDetails: String(255);
    NGGoLivePrevented: YesNoEnum; //11. NextGen Go Live Prevented
    NGGoLivePreventedDetails: String(255);
    //NextGenRiskOnPostponement: String(255); 
    NGRiskOnPostponementDetails: String(255);//12. NextGen Risk on Postponement
    //NextGenImpactOnPostponement: String(255);
    NGImpactOnPostponementDetails: String(255); //13. NextGen Impact on Postponement
    NGTimelineImpact: YesNoEnum; //14. NextGen Timeline Impact on Postponement
    NGTimelineImpactDetails: String(255); //14. NextGen Timeline Impact on Postponement
    NGDegreeOfImpact: Association to DegreeOfImpact; //15. NextGen Degree of Impact on Postponement
    NGDegreeOfImpactDetails: String(255); 
    //Impact on NextGen ERP-Related processes, Data, or Operations
    WorkManagementImpact: YesNoEnum; //16. Work Management Impact
    WorkManagementImpactDetails: String(255); 
    DataExchangeImpact: YesNoEnum; //17. Data Exchange Impact
    DataExchangeImpactDetails: String(255);
    FinancialOrAssetDataImpact: YesNoEnum; //18. Financial or Asset Data Impact
    FinancialOrAssetDataImpactDetails: String(255);
    //Impact NextGen ERP, T&D, Finance and IT resource capacity
    NGResourceImpact: YesNoEnum; //19. NextGen Resource Impact
    NGResourceImpactDetails: String(255);
    NGUserGroupImpact: YesNoEnum; //20. NextGen User Group Impact
    NGUserGroupImpactDetails: String(255);
    NGImpactedUserCount: Integer; //21. NextGen Impacted User Count
    //Impact Edge or Legacy systems
    IntegrationImpact: YesNoEnum; //22. Integration Impact
    IntegrationImpactDetails: String(255); 
    DataVolumeImpact:YesNoEnum; //23. Integration Impact Data Volumes
    DataVolumeImpactDetails: String(255);
    //Impact or change Third Party systems
    AssetWOManagementImpact: YesNoEnum; //24. Asset/WO Management Impact
    AssetWOManagementImpactDetails: String(255);
    AssetWOManagementIntegrationImpact: YesNoEnum; //25. Asset/WO Management Integration Impact
    AssetWOManagementIntegrationImpactDetails: String(255);
    NewThirdPartySystemImpact: YesNoEnum; //26. New Third Party System Impact
    NewThirdPartySystemImpactDetails: String(255); //New Third Party System Impact Details
    //IT or Technical Impact
    TestEnvironment: Association to TestEnvironment; //27. Test Environment
    PerfTestEnvironment: Association to TestEnvironment; //28. Perf Test Environment
    TestEnvironmentShared: String enum {Yes; No; }; //29. Test Environment Shared
    TestEnvironmentSharedDetails: String(255);
    OtherSystemImpact: YesNoEnum; //30. Other System Impact
    OtherSystemImpactDetails: String(255);
    //Project Specific
    ProjectOnSchedule: YesNoEnum; //31. Project On Schedule
    ProjectOnScheduleDetails: String(255);
    ProjectDevStartDate: DateTime; //Project Dev Start Date
    ProjectDevEndDate: DateTime; //Project Dev End Date
    ProjectTestStartDate: DateTime; //Project Test Start Date
    ProjectTestEndDate: DateTime; //Project Test End Date
    ProjectGoLiveDate: DateTime; //Project Go Live Date
    AdditionalProjectDetails: String(255); //Additional Project Details
    //Form Log
    FormLog: Composition of many WorkflowLog on FormLog.FormID = $self;
}
//Value Lists
entity ProjectDriver {
    key code: String;
    description: String;
}
entity TestEnvironment {
    key code: String;
    description: String;
}
//Project Status is defined by the WorkflowStatus.  This is a separate entity to allow for future expansion of the Project Status values.
entity ProjectStatus {
    key WorkflowStatus: Association to WorkflowStatus;
    code: String;
    description: String;
}
entity DegreeOfImpact {
    key code: String;
    description: String;
}
type YesNoEnum: String enum {Yes; No; };
type FieldStatusEnum: String enum {Required; Optional; Hidden; };

//Form Wizard
entity FormWizard{
    key QuestionId: Integer;
    Question: String(255);
    YesQuestionId: Integer;
    NoQuestionId: Integer;
    ShowCreate: YesNoEnum;
}
//Required Fields in the form based on the FormStatus.  This will be used to validate the form before submission
entity FieldStatus{
    key ID: Integer;
    key WorkflowStatus: Association to WorkflowStatus;
    PropertyName: String(255);
    FieldStatus: FieldStatusEnum;
}
//Workflow Entities
entity WorkflowStatus{
    key code: String;
    Description: String;
    InitialStatus: Boolean;
    StartWorkflow: Boolean;
    EndWorkflow: Boolean;
}
entity WorkflowAction{
    key ActionID: String;
    ShortText: String;
    LongText: String;
    WorkflowStatus: Association to WorkflowStatus;
    CommentsRequired: Boolean;
}
entity WorkflowRole{
    key RoleID: String;
    RoleName: String;
    InitialRole: Boolean;
}
//Determines if the form can be editable for a given role and workflow status.  This will be used to determine if the form is editable for the current user.
entity WorkflowRoleStatus{
    key StatusID: String;
    Role: Association to WorkflowRole;
    WorkflowStatus: Association to WorkflowStatus;
    Editable: Boolean;
}
entity RoleUsers{
    key RoleUserID: String;
    RoleID: Association to WorkflowRole;
    UserID: String;
}
entity WorkflowStep{
    key StepID: String;
    RoleFrom: Association to WorkflowRole;
    RoleTo: Association to WorkflowRole;
    Action: Association to WorkflowAction;
    CheckStatus: Association to WorkflowStatus; //Option will be shown only if the form is in this status.  If not specified, the option will be shown for all statuses.
    ValidateData: Boolean;
    LeaveDb: Boolean;
}
entity WorkflowLog{
    key ID: UUID @default.uuid;
    FormID: Association to BPCForm;
    StepID: Association to WorkflowStep;
    ActionID: Association to WorkflowAction;
    ActionBy: String;
    ActionRole: Association to WorkflowRole;
    ActionDate: DateTime;
    Comments: String(255);
}