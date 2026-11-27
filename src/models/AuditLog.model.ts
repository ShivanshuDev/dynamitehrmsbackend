import mongoose, { Schema, Document } from "mongoose";

export interface IAuditLog extends Document {
  userName: string;
  userEmail: string;
  action: string;
  module: string;
  timestamp: number;
  ipAddress: string;
  status: "success" | "warning" | "error";
  details: string;
  metadata?: Record<string, unknown>;
  createdAt: number;
}

const AuditLogSchema: Schema = new Schema(
  {
    userName: { type: String, required: true },
    userEmail: { type: String, required: true, index: true },
    action: { type: String, required: true },
    module: { type: String, required: true, index: true },
    timestamp: { type: Number, required: true, default: () => Date.now() },
    ipAddress: { type: String, default: "127.0.0.1" },
    status: { type: String, enum: ["success", "warning", "error"], default: "success" },
    details: { type: String, required: true },
    metadata: { type: Schema.Types.Mixed },
  },
  {
    timestamps: true,
  }
);

export const AuditLog = mongoose.models.AuditLog || mongoose.model<IAuditLog>("AuditLog", AuditLogSchema);
