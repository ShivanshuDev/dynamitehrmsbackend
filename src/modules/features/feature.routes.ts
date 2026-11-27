import { Router } from "express";
import { FeatureController } from "./feature.controller";

export const featureRoutes = Router();

// Retrieve all items for a feature by companyId
featureRoutes.get("/:featureName", FeatureController.getFeatureData);

// Create or upsert a feature item
featureRoutes.post("/:featureName", FeatureController.createFeatureItem);

// Update a feature item by id
featureRoutes.put("/:featureName/:id", FeatureController.updateFeatureItem);
featureRoutes.patch("/:featureName/:id", FeatureController.updateFeatureItem);

// Delete a feature item by id
featureRoutes.delete("/:featureName/:id", FeatureController.deleteFeatureItem);
