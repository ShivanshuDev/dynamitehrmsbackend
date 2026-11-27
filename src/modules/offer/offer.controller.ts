import { Request, Response } from "express";
import { offerService } from "./offer.service";
import { sendSuccess, sendError } from "../../utils/apiResponse";
import { AuthenticatedRequest } from "../../middleware/auth.middleware";

export class OfferController {
  async getOffers(req: AuthenticatedRequest, res: Response) {
    try {
      const companyId = req.user?.companyId || (req.query.companyId as string) || "comp-001";
      const search = (req.query.search as string) || "";
      const status = (req.query.status as string) || "";
      const page = parseInt(req.query.page as string, 10) || 1;
      const limit = parseInt(req.query.limit as string, 10) || 20;

      const result = await offerService.getOffers({
        companyId,
        search,
        status,
        page,
        limit,
      });

      return sendSuccess({
        res,
        data: result.items,
        meta: {
          total: result.total,
          page: result.page,
          limit: result.limit,
          totalPages: result.totalPages,
          pendingCount: (result as any).pendingCount ?? 0,
          onboardedCount: (result as any).onboardedCount ?? 0,
        },
      });
    } catch (error) {
      return sendError({
        res,
        message: "Failed to fetch offer letters",
      });
    }
  }

  async getOfferById(req: Request, res: Response) {
    try {
      const offer = await offerService.getOfferById(req.params.id as string);
      if (!offer) {
        return sendError({
          res,
          statusCode: 404,
          message: "Offer letter not found",
        });
      }
      return sendSuccess({
        res,
        data: offer,
      });
    } catch (error) {
      return sendError({
        res,
        message: "Failed to retrieve offer letter",
      });
    }
  }

  async createOffer(req: AuthenticatedRequest, res: Response) {
    try {
      const companyId = req.user?.companyId || req.body.companyId || "comp-001";
      const companyName = req.user?.companyName || req.body.companyName || "Wear Dynamite Technologies";

      const created = await offerService.createOffer(
        {
          ...req.body,
          companyId,
          companyName,
        },
        req.user?.email
      );

      return sendSuccess({
        res,
        statusCode: 201,
        message: "Offer letter generated successfully",
        data: created,
      });
    } catch (error) {
      return sendError({
        res,
        message: "Failed to generate offer letter",
      });
    }
  }

  async updateOfferStatus(req: AuthenticatedRequest, res: Response) {
    try {
      const { status } = req.body;
      if (!status) {
        return sendError({
          res,
          statusCode: 400,
          message: "Status is required",
        });
      }

      const updated = await offerService.updateOfferStatus(
        req.params.id as string,
        status,
        req.user?.email
      );

      return sendSuccess({
        res,
        message: `Offer status updated to '${status}'`,
        data: updated,
      });
    } catch (error) {
      return sendError({
        res,
        message: "Failed to update offer letter status",
      });
    }
  }

  async deleteOffer(req: AuthenticatedRequest, res: Response) {
    try {
      await offerService.deleteOffer(req.params.id as string);
      return sendSuccess({
        res,
        message: "Offer letter deleted successfully",
      });
    } catch (error) {
      return sendError({
        res,
        message: "Failed to delete offer letter",
      });
    }
  }
}

export const offerController = new OfferController();
