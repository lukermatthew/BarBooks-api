import mongoose, { Schema, Document, Model } from "mongoose";

export interface ITransaction extends Document {
  transNumber: string;
  refNum?: string;
  locData?: string;
  locName?: string;
  transStatus?: "PENDING" | "COMPLETED" | "FAILED" | "CANCELLED";
  dateCompleted?: Date;
}

const transactionSchema = new Schema<ITransaction>(
  {
    transNumber: { type: String, required: true },
    refNum: { type: String },
    locData: { type: String },
    locName: { type: String },
    transStatus: {
      type: String,
      enum: ["PENDING", "COMPLETED", "FAILED", "CANCELLED"],
      default: "PENDING",
    },
    dateCompleted: { type: Date },
  },
  { timestamps: true }
);

// Helper for dynamic collections
export const getTransactionModel = (
  collectionName: string
): Model<ITransaction> => {
  return mongoose.model<ITransaction>(collectionName, transactionSchema, collectionName);
};
