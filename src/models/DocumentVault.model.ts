import mongoose, { Schema, Document } from "mongoose";

export interface IDocumentVault extends Document {
  employeeId: string;
  title: string;
  type: "contract" | "id_proof" | "tax_form" | "certification" | "other";
  fileSize: string;
  uploadDate: number;
  fileUrl: string;
  version: number;
  metadata?: Record<string, unknown>;
  createdAt: number;
}

const DocumentVaultSchema: Schema = new Schema(
  {
    employeeId: { type: String, required: true, index: true },
    title: { type: String, required: true },
    type: {
      type: String,
      enum: ["contract", "id_proof", "tax_form", "certification", "other"],
      default: "other",
    },
    fileSize: { type: String, required: true },
    uploadDate: { type: Number, required: true, default: () => Date.now() },
    fileUrl: { type: String, required: true },
    version: { type: Number, default: 1 },
    metadata: { type: Schema.Types.Mixed },
  },
  {
    timestamps: true,
  }
);

export const DocumentVault =
  mongoose.models.DocumentVault || mongoose.model<IDocumentVault>("DocumentVault", DocumentVaultSchema);
