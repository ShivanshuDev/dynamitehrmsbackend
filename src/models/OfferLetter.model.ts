import mongoose, { Schema, Document } from "mongoose";

export interface IOfferLetter extends Document {
  offerNumber: string;
  candidateName: string;
  candidateEmail: string;
  candidatePhone: string;
  designation: string;
  departmentId: string;
  departmentName: string;
  employmentType: "full_time" | "part_time" | "contract" | "intern";
  ctc: number;
  basicSalary: number;
  hra: number;
  allowances: number;
  pfDeduction: number;
  taxDeduction: number;
  joiningDate: string;
  validUntil: string;
  status: "draft" | "sent" | "accepted" | "declined" | "onboarded";
  companyId: string;
  companyName: string;
  notes?: string;
  avatar?: string;
  reportingManager?: string;
  officeAddress?: string;
  workLocation?: string;
  probationPeriodMonths?: number;
  noticePeriodDays?: number;
  rolesResponsibilities?: string[];
  companyLogo?: string;
  address?: {
    street?: string;
    city?: string;
    state?: string;
    postalCode?: string;
    country?: string;
  };
  emergencyContact?: {
    name?: string;
    relationship?: string;
    phone?: string;
  };
  createdAt: number;
  updatedAt: number;
}

const OfferLetterSchema: Schema = new Schema(
  {
    offerNumber: { type: String, required: true, unique: true, index: true },
    candidateName: { type: String, required: true },
    candidateEmail: { type: String, required: true },
    candidatePhone: { type: String, required: true },
    designation: { type: String, required: true },
    departmentId: { type: String, default: "dept-eng" },
    departmentName: { type: String, default: "Engineering & Tech" },
    employmentType: {
      type: String,
      enum: ["full_time", "part_time", "contract", "intern"],
      default: "full_time",
    },
    ctc: { type: Number, required: true },
    basicSalary: { type: Number, required: true },
    hra: { type: Number, required: true },
    allowances: { type: Number, required: true },
    pfDeduction: { type: Number, default: 0 },
    taxDeduction: { type: Number, default: 0 },
    joiningDate: { type: String, required: true },
    validUntil: { type: String, required: true },
    status: {
      type: String,
      enum: ["draft", "sent", "accepted", "declined", "onboarded"],
      default: "draft",
      index: true,
    },
    companyId: { type: String, default: "comp-001" },
    companyName: { type: String, default: "Wear Dynamite Technologies" },
    notes: { type: String },
    avatar: { type: String },
    reportingManager: { type: String, default: "Director of Engineering" },
    officeAddress: {
      type: String,
      default:
        "Wear Dynamite Technologies Pvt. Ltd., Prestige Tech Park IV, Outer Ring Road, Kadubeesanahalli, Bengaluru, Karnataka 560103, India",
    },
    workLocation: { type: String, default: "Bangalore Corporate Campus (Hybrid / Onsite)" },
    probationPeriodMonths: { type: Number, default: 3 },
    noticePeriodDays: { type: Number, default: 60 },
    rolesResponsibilities: { type: [String], default: [] },
    companyLogo: { type: String },
    address: {
      street: String,
      city: String,
      state: String,
      postalCode: String,
      country: String,
    },
    emergencyContact: {
      name: String,
      relationship: String,
      phone: String,
    },
  },
  {
    timestamps: true,
  }
);

export const OfferLetter =
  mongoose.models.OfferLetter || mongoose.model<IOfferLetter>("OfferLetter", OfferLetterSchema);
