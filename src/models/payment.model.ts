import mongoose, { Schema, Document } from "mongoose";


export interface IPayment extends Document {
  status: string;
  id: string;
  amount: number;
  transNumber: string;
  payType: "CASH" | "CARD" | "OTHER";
  billsCounter: Map<string, number>;
}

const paymentSchema = new Schema<IPayment>(
  {
    status: {
      type: String,
      required: true,
    },
    id: {
      type: String,
      required: true,
      unique: true,
    },
    amount: {
      type: Number,
      required: true,
    },
    transNumber: {
      type: String,
      required: true,
    },
    payType: {
      type: String,
      enum: ["CASH", "CARD", "OTHER"],
      required: true,
    },
    billsCounter: {
      type: Map,
      of: Number,
      default: {},
    },
  },
  { timestamps: true }
);

const Payment = mongoose.model<IPayment>("Payment", paymentSchema);

export default Payment;
