import mongoose, { Schema, Document } from "mongoose";

export interface IAnnouncement extends Document {
  title: string;
  content: string;
  category: "Policy" | "Facility" | "Culture" | "Benefits" | "Emergency";
  author: string;
  date: number;
  priority: "low" | "medium" | "high";
  isActive: boolean;
  createdAt: number;
}

const AnnouncementSchema: Schema = new Schema(
  {
    title: { type: String, required: true },
    content: { type: String, required: true },
    category: {
      type: String,
      enum: ["Policy", "Facility", "Culture", "Benefits", "Emergency"],
      default: "Policy",
    },
    author: { type: String, required: true },
    date: { type: Number, required: true, default: () => Date.now() },
    priority: { type: String, enum: ["low", "medium", "high"], default: "medium" },
    isActive: { type: Boolean, default: true },
  },
  {
    timestamps: true,
  }
);

export const Announcement =
  mongoose.models.Announcement || mongoose.model<IAnnouncement>("Announcement", AnnouncementSchema);
