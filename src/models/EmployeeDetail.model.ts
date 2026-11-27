import mongoose, { Schema, Document } from "mongoose";

export interface IEmployeeDetail extends Document {
  employeeId: string;
  bloodGroup?: string;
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

const EmployeeDetailSchema: Schema = new Schema(
  {
    employeeId: { type: String, required: true, unique: true, index: true },
    bloodGroup: { type: String, default: "O+" },
    address: {
      street: { type: String, default: "42 High Street, Sector 4" },
      city: { type: String, default: "Bangalore" },
      state: { type: String, default: "Karnataka" },
      postalCode: { type: String, default: "560001" },
      country: { type: String, default: "India" },
    },
    emergencyContact: {
      name: { type: String, default: "Primary Guardian" },
      relationship: { type: String, default: "Family" },
      phone: { type: String, default: "+91 98765 43210" },
    },
  },
  {
    timestamps: true,
  }
);

export const EmployeeDetail =
  mongoose.models.EmployeeDetail || mongoose.model<IEmployeeDetail>("EmployeeDetail", EmployeeDetailSchema);
