import MessageToast from "sap/m/MessageToast";
import JSONModel from "sap/ui/model/json/JSONModel";

export default class WizardHelper{
    private successMessage: string = "Form can be created for this scenario. Click on the 'Create Form' button to proceed.";
    private failureMessage: string = "You do not need a Form for this scenario. Click on the 'Close' button to exit the wizard or change your answer(s) by clicking on the previous question button.";
    constructor(){
        $.sap.wizHelper = this;
    }
    public getWizData(): any{
        return $.sap.wizData.getData();
    }
    public setWizData(data:any): void{
        $.sap.wizData.setData(data);
        $.sap.wizData.refresh();
    }
    public initWizDefaults(): void{
        $.sap.wizData.setData([]); //Reset the wizard data
        $.sap.wizData.refresh();
        var wizDefaults = {
            showSkipAIButton: false, //Show Question based wizard first
            showPrevButton: false,
            showNextButton: false,
            showCreateButton: false 
        }
        if($.sap.wizDefaults !== undefined){
            $.sap.wizDefaults.setData(wizDefaults);
        }else{
            $.sap.wizDefaults = new JSONModel(wizDefaults);
            $.sap.activeView.setModel($.sap.wizDefaults, "wizDefaults");
        }
        $.sap.wizDefaults.refresh();
        $.sap.wizHelper.buildQuestions();
    }
    buildQuestions(): void {
        var wizData = $.sap.wizData.getData();
        var wizItem = {
            QuestionId: "",
            Question: "",
            YesQuestionId: "",
            NoQuestionId: "",
            ShowCreate: "No",
            ShowAnswer: true,
            Editable: true,
            Answer: "",
            PreviousQuestionId: ""
        };
        if (wizData.length === 0) {
            var firstQuestion = $.sap.formWizardData.getData()[0];
            wizItem.QuestionId = firstQuestion.QuestionId;
            wizItem.Question = firstQuestion.Question;
            wizItem.YesQuestionId = firstQuestion.YesQuestionId;
            wizItem.NoQuestionId = firstQuestion.NoQuestionId;
            wizItem.ShowCreate = firstQuestion.ShowCreate;
            wizItem.PreviousQuestionId = "";
            wizItem.ShowAnswer = wizItem.YesQuestionId !== "" || wizItem.NoQuestionId !== "";
            wizItem.Answer = "";
        } else {
            var currentQuestion = wizData[wizData.length - 1];
            var nextQtnId = currentQuestion.Answer === "Yes" ? currentQuestion.YesQuestionId : currentQuestion.NoQuestionId;
            var nextQuestion = $.sap.formWizardData.getData().find((q:any) => q.QuestionId === nextQtnId);
            currentQuestion.Editable = false; //Make previous question non-editable
            wizItem.QuestionId = nextQuestion.QuestionId;
            wizItem.Question = nextQuestion.Question;
            wizItem.YesQuestionId = nextQuestion.YesQuestionId;
            wizItem.NoQuestionId = nextQuestion.NoQuestionId;
            wizItem.ShowCreate = nextQuestion.ShowCreate;
            wizItem.ShowAnswer = wizItem.YesQuestionId !== "" || wizItem.NoQuestionId !== "";
            wizItem.PreviousQuestionId = currentQuestion.QuestionId;
            wizItem.Answer = "";
        }
    
        wizData.push(wizItem);
        $.sap.wizData.setData(wizData);
        $.sap.wizData.refresh();
        $.sap.wizHelper.setNextPreviousButtons();
        $.sap.activeView.setModel($.sap.wizData, "wizData");
    }
    setNextPreviousButtons(): void {
        var wizData = $.sap.wizData.getData();
        var wd = $.sap.wizDefaults.getData();
        if (wizData.length > 1) {
            wd.showPrevButton = true;
        } else {
            wd.showPrevButton = false;
        }
        var currentQuestion = wizData[wizData.length - 1];
        if ((currentQuestion.Answer === "") 
            ||(currentQuestion.Answer === "Yes" && currentQuestion.YesQuestionId === "")
            || (currentQuestion.Answer === "No" && currentQuestion.NoQuestionId === "")) {
            wd.showNextButton = false;
        }else {
            wd.showNextButton = true;
        }
        //Check if Create Form is allowed
        if (currentQuestion.ShowCreate === "Yes") {
            wd.showCreateButton = true;
        } else {
            wd.showCreateButton = false;
        }
        if (wd.showCreateButton === false &&
            currentQuestion.ShowAnswer === false) {
            MessageToast.show(this.failureMessage);
        }else if (wd.showCreateButton === true) {
            MessageToast.show(this.successMessage);
        }
        $.sap.wizDefaults.refresh();
    }
    public onResetWizard(oEvent: any): void {
        $.sap.wizHelper.initWizDefaults();
    }
    public onAnswerChange(oEvent: any): void {
        $.sap.wizHelper.buildQuestions();        
        //$.sap.wizHelper.setNextPreviousButtons();
    }      
    onNextQuestion(oEvent: any): void {
        $.sap.wizHelper.buildQuestions();
    }
    onSkipAI(oEvent: any): void {
        var wd = $.sap.wizDefaults.getData();
        wd.showSkipAIButton = false;
        $.sap.wizDefaults.setData(wd);
        $.sap.wizDefaults.refresh();
    }
    onSkipQuestion(oEvent: any): void {
        var wd = $.sap.wizDefaults.getData();
        wd.showSkipAIButton = true;
        $.sap.wizDefaults.setData(wd);
        $.sap.wizDefaults.refresh();
    }
    onPrevQuestion(oEvent: any): void {
        var wizData = $.sap.wizData.getData();
        if (wizData.length > 1) {
            wizData.pop();
            var currentQuestion = wizData[wizData.length - 1];
            currentQuestion.Editable = true; //Make previous question editable
            currentQuestion.Answer = ""; //Reset the answer to previous question
            $.sap.wizData.setData(wizData);
            $.sap.wizData.refresh();
        }
        $.sap.wizHelper.setNextPreviousButtons();
    }         
}