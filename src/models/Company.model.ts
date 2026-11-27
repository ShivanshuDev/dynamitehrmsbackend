import mongoose, { Schema, Document } from "mongoose";

export interface IBoardMember {
  name: string;
  designation: string;
}

export interface ICompany extends Document {
  companyName: string;
  gstNumber: string;
  mobileNumber: string;
  address: string;
  companyLogo: string;
  directorName: string;
  ceoName: string;
  ctoName: string;
  cooName: string;
  boardMembers: IBoardMember[];
  websiteLink: string;
  panNumber: string;
  companyImages: string[];
  email: string;
  description: string;
  rulesRegulations: string;
  timing: string;
  businessSector?: string;
  businessCategory?: string;
  sectorKey?: string;
  branches?: any[];
  superAdminId?: string;
  superAdminEmail?: string;
  registrationNumber: string;
  createdAt: number;
  updatedAt: number;
}

const CompanySchema: Schema = new Schema(
  {
    companyName: { type: String, required: true },
    gstNumber: { type: String, required: true, uppercase: true, index: true },
    mobileNumber: { type: String, required: true },
    address: { type: String, required: true },
    companyLogo: { type: String, required: true },
    directorName: { type: String, required: true },
    ceoName: { type: String, required: true },
    ctoName: { type: String, required: true },
    cooName: { type: String, required: true },
    boardMembers: [
      {
        name: { type: String, required: true },
        designation: { type: String, required: true },
      },
    ],
    websiteLink: { type: String, required: true },
    panNumber: { type: String, required: true, uppercase: true, index: true },
    companyImages: {
      type: [String],
      required: true,
      validate: [(val: string[]) => val && val.length >= 5, "At least 5 company images are required"],
    },
    email: { type: String, required: true, lowercase: true },
    description: { type: String, required: true },
    rulesRegulations: { type: String, required: true },
    timing: { type: String, required: true },
    businessSector: { type: String },
    businessCategory: { type: String },
    sectorKey: { type: String },
    branches: { type: [Schema.Types.Mixed], default: [] },
    superAdminId: { type: String },
    superAdminEmail: { type: String },
    registrationNumber: { type: String, required: true, unique: true },
    createdAt: { type: Number, default: () => Date.now() },
    updatedAt: { type: Number, default: () => Date.now() },
  },
  {
    timestamps: false,
  }
);

export const Company = mongoose.models.Company || mongoose.model<ICompany>("Company", CompanySchema);
