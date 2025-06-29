import mongoose, { Schema } from "mongoose";

const PurchaseSchema = new Schema(
  {
    userId: { type: String, required: true },
    email: { type: String, required: true },
    templateId: { type: String, required: true },
    transactionId: { type: String, required: true },
    paymentMethod: { type: String, required: true },
  },
  { timestamps: true }
);

export default mongoose.models.Purchase ||
  mongoose.model("Purchase", PurchaseSchema);
