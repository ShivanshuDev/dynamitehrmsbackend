import { Request, Response } from "express";
import { sendSuccess, sendError } from "../../utils/apiResponse";
import {
  ChatConversationModel,
  ChatMessageModel,
  ExpenseClaimModel,
  TravelAdvanceModel,
  CorporateCardModel,
  DepartmentBudgetModel,
  TaskModel,
  JobOpeningModel,
  CandidateModel,
  InterviewScheduleModel,
  EmployeeReferralModel,
  ExitCaseModel,
  OkrObjectiveModel,
  AppraisalReviewModel,
  HelpdeskTicketModel,
  KnowledgeBaseArticleModel,
  BroadcastMessageModel,
  BroadcastAuditModel,
  AssetItemModel,
  GatePassModel,
  BranchTransferModel,
} from "../../models/FeatureModels";

export class FeatureController {
  public static async getFeatureData(req: Request, res: Response) {
    try {
      const featureName = String(req.params.featureName || "");
      const companyId = (req.query.companyId as string) || "comp-it-01";

      switch (featureName.toLowerCase()) {
        case "chat": {
          const conversations = await ChatConversationModel.find({ companyId }).lean();
          const messages = await ChatMessageModel.find({ companyId }).lean();
          const messageMap: Record<string, any[]> = {};
          messages.forEach((m: any) => {
            const convId = m.conversationId || "general";
            if (!messageMap[convId]) messageMap[convId] = [];
            messageMap[convId].push(m);
          });
          return sendSuccess({
            res,
            message: "Chat feature data retrieved from database",
            data: { conversations, messages: messageMap },
          });
        }

        case "expenses": {
          const claims = await ExpenseClaimModel.find({ companyId }).lean();
          const travelAdvances = await TravelAdvanceModel.find({ companyId }).lean();
          const cardTransactions = await CorporateCardModel.find({ companyId }).lean();
          const departmentBudgets = await DepartmentBudgetModel.find({ companyId }).lean();
          return sendSuccess({
            res,
            message: "Expenses feature data retrieved from database",
            data: { claims, travelAdvances, cardTransactions, departmentBudgets },
          });
        }

        case "tasks": {
          const tasks = await TaskModel.find({ companyId }).lean();
          return sendSuccess({
            res,
            message: "Tasks retrieved from database",
            data: tasks,
          });
        }

        case "recruitment": {
          const jobs = await JobOpeningModel.find({ companyId }).lean();
          const candidates = await CandidateModel.find({ companyId }).lean();
          const interviews = await InterviewScheduleModel.find({ companyId }).lean();
          const referrals = await EmployeeReferralModel.find({ companyId }).lean();
          return sendSuccess({
            res,
            message: "Recruitment data retrieved from database",
            data: { jobs, candidates, interviews, referrals },
          });
        }

        case "offboarding": {
          const exitCases = await ExitCaseModel.find({ companyId }).lean();
          return sendSuccess({
            res,
            message: "Offboarding exit cases retrieved from database",
            data: exitCases,
          });
        }

        case "performance": {
          const okrs = await OkrObjectiveModel.find({ companyId }).lean();
          const appraisals = await AppraisalReviewModel.find({ companyId }).lean();
          return sendSuccess({
            res,
            message: "Performance OKRs and appraisals retrieved from database",
            data: { okrs, appraisals },
          });
        }

        case "helpdesk": {
          const tickets = await HelpdeskTicketModel.find({ companyId }).lean();
          const articles = await KnowledgeBaseArticleModel.find({ companyId }).lean();
          return sendSuccess({
            res,
            message: "Helpdesk tickets and articles retrieved from database",
            data: { tickets, articles },
          });
        }

        case "broadcast": {
          const broadcasts = await BroadcastMessageModel.find({ companyId }).lean();
          const audits = await BroadcastAuditModel.find({ companyId }).lean();
          return sendSuccess({
            res,
            message: "Broadcast messages and audits retrieved from database",
            data: { broadcasts, audits },
          });
        }

        case "assets": {
          const assets = await AssetItemModel.find({ companyId }).lean();
          return sendSuccess({
            res,
            message: "Assets retrieved from database",
            data: assets,
          });
        }

        case "gatepass": {
          const gatePasses = await GatePassModel.find({ companyId }).lean();
          return sendSuccess({
            res,
            message: "Gate passes retrieved from database",
            data: gatePasses,
          });
        }

        case "transfers": {
          const transfers = await BranchTransferModel.find({ companyId }).lean();
          return sendSuccess({
            res,
            message: "Branch transfers retrieved from database",
            data: transfers,
          });
        }

        default:
          return sendError({
            res,
            statusCode: 400,
            message: `Unknown feature: ${featureName}`,
          });
      }
    } catch (err: any) {
      console.error("Error retrieving feature data:", err);
      return sendError({ res, statusCode: 500, message: err.message });
    }
  }

  public static async createFeatureItem(req: Request, res: Response) {
    try {
      const featureName = String(req.params.featureName || "");
      const { companyId, ...itemData } = req.body;
      const compId = companyId || "comp-it-01";

      const Model = FeatureController.resolveModel(featureName);
      if (!Model) {
        return sendError({ res, statusCode: 400, message: `Cannot write to unknown feature: ${featureName}` });
      }

      const id = itemData.id || `${featureName}-${Date.now()}`;
      const created = await Model.findOneAndUpdate(
        { id },
        { ...itemData, id, companyId: compId },
        { upsert: true, new: true, setDefaultsOnInsert: true }
      );

      return sendSuccess({
        res,
        statusCode: 201,
        message: `Saved ${featureName} item to database`,
        data: created,
      });
    } catch (err: any) {
      console.error("Error saving feature item:", err);
      return sendError({ res, statusCode: 500, message: err.message });
    }
  }

  public static async updateFeatureItem(req: Request, res: Response) {
    try {
      const featureName = String(req.params.featureName || "");
      const id = String(req.params.id || "");
      const Model = FeatureController.resolveModel(featureName);
      if (!Model) {
        return sendError({ res, statusCode: 400, message: `Unknown feature: ${featureName}` });
      }

      const updated = await Model.findOneAndUpdate({ id }, req.body, { new: true });
      return sendSuccess({
        res,
        message: `Updated ${featureName} item`,
        data: updated,
      });
    } catch (err: any) {
      return sendError({ res, statusCode: 500, message: err.message });
    }
  }

  public static async deleteFeatureItem(req: Request, res: Response) {
    try {
      const featureName = String(req.params.featureName || "");
      const id = String(req.params.id || "");
      const Model = FeatureController.resolveModel(featureName);
      if (!Model) {
        return sendError({ res, statusCode: 400, message: `Unknown feature: ${featureName}` });
      }

      await Model.deleteOne({ id });
      return sendSuccess({
        res,
        message: `Deleted ${featureName} item`,
      });
    } catch (err: any) {
      return sendError({ res, statusCode: 500, message: err.message });
    }
  }

  private static resolveModel(featureName: string): any {
    switch (featureName.toLowerCase()) {
      case "chat_message":
      case "chat_messages":
        return ChatMessageModel;
      case "chat_conversation":
      case "chat_conversations":
      case "chat":
        return ChatConversationModel;
      case "expenses":
      case "expense":
      case "expense_claim":
        return ExpenseClaimModel;
      case "travel_advances":
        return TravelAdvanceModel;
      case "tasks":
      case "task":
        return TaskModel;
      case "recruitment_job":
      case "job":
      case "jobs":
        return JobOpeningModel;
      case "candidate":
      case "candidates":
        return CandidateModel;
      case "offboarding":
      case "exit_case":
        return ExitCaseModel;
      case "okr":
      case "okrs":
        return OkrObjectiveModel;
      case "appraisal":
      case "appraisals":
        return AppraisalReviewModel;
      case "helpdesk":
      case "ticket":
      case "tickets":
        return HelpdeskTicketModel;
      case "broadcast":
      case "broadcasts":
        return BroadcastMessageModel;
      case "asset":
      case "assets":
        return AssetItemModel;
      case "gatepass":
      case "gatepasses":
        return GatePassModel;
      case "transfer":
      case "transfers":
        return BranchTransferModel;
      default:
        return null;
    }
  }
}
