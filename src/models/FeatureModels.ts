import mongoose, { Schema } from "mongoose";

const defaultSchemaOptions = {
  timestamps: true,
  strict: false,
};

const createFeatureSchema = () => {
  return new Schema(
    {
      companyId: { type: String, required: true, index: true },
      id: { type: String, required: true, unique: true, index: true },
    },
    defaultSchemaOptions
  );
};

export const ChatConversationModel =
  mongoose.models.ChatConversation ||
  mongoose.model("ChatConversation", createFeatureSchema(), "chat_conversations");

export const ChatMessageModel =
  mongoose.models.ChatMessage ||
  mongoose.model("ChatMessage", createFeatureSchema(), "chat_messages");

export const ExpenseClaimModel =
  mongoose.models.ExpenseClaim ||
  mongoose.model("ExpenseClaim", createFeatureSchema(), "expense_claims");

export const TravelAdvanceModel =
  mongoose.models.TravelAdvance ||
  mongoose.model("TravelAdvance", createFeatureSchema(), "travel_advances");

export const CorporateCardModel =
  mongoose.models.CorporateCard ||
  mongoose.model("CorporateCard", createFeatureSchema(), "corporate_cards");

export const DepartmentBudgetModel =
  mongoose.models.DepartmentBudget ||
  mongoose.model("DepartmentBudget", createFeatureSchema(), "department_budgets");

export const TaskModel =
  mongoose.models.TaskItem ||
  mongoose.model("TaskItem", createFeatureSchema(), "tasks");

export const JobOpeningModel =
  mongoose.models.JobOpening ||
  mongoose.model("JobOpening", createFeatureSchema(), "job_openings");

export const CandidateModel =
  mongoose.models.CandidateItem ||
  mongoose.model("CandidateItem", createFeatureSchema(), "candidates");

export const InterviewScheduleModel =
  mongoose.models.InterviewSchedule ||
  mongoose.model("InterviewSchedule", createFeatureSchema(), "interviews");

export const EmployeeReferralModel =
  mongoose.models.EmployeeReferral ||
  mongoose.model("EmployeeReferral", createFeatureSchema(), "referrals");

export const ExitCaseModel =
  mongoose.models.ExitCase ||
  mongoose.model("ExitCase", createFeatureSchema(), "exit_cases");

export const OkrObjectiveModel =
  mongoose.models.OkrObjective ||
  mongoose.model("OkrObjective", createFeatureSchema(), "okr_objectives");

export const AppraisalReviewModel =
  mongoose.models.AppraisalReview ||
  mongoose.model("AppraisalReview", createFeatureSchema(), "appraisal_reviews");

export const HelpdeskTicketModel =
  mongoose.models.HelpdeskTicket ||
  mongoose.model("HelpdeskTicket", createFeatureSchema(), "helpdesk_tickets");

export const KnowledgeBaseArticleModel =
  mongoose.models.KnowledgeBaseArticle ||
  mongoose.model("KnowledgeBaseArticle", createFeatureSchema(), "kb_articles");

export const BroadcastMessageModel =
  mongoose.models.BroadcastMessage ||
  mongoose.model("BroadcastMessage", createFeatureSchema(), "broadcast_messages");

export const BroadcastAuditModel =
  mongoose.models.BroadcastAudit ||
  mongoose.model("BroadcastAudit", createFeatureSchema(), "broadcast_audits");

export const AssetItemModel =
  mongoose.models.AssetFleetItem ||
  mongoose.model("AssetFleetItem", createFeatureSchema(), "assets");

export const GatePassModel =
  mongoose.models.GatePassItem ||
  mongoose.model("GatePassItem", createFeatureSchema(), "gate_passes");

export const BranchTransferModel =
  mongoose.models.BranchTransferItem ||
  mongoose.model("BranchTransferItem", createFeatureSchema(), "branch_transfers");
