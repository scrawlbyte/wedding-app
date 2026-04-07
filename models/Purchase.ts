import mongoose, { Schema } from "mongoose";

const PurchaseSchema = new Schema(
  {
    userId: { type: String, required: true },
    email: { type: String, required: true },
    templateId: { type: String, required: true },
    transactionId: { type: String, required: true },
    paymentMethod: { type: String, required: true },
    /** App Store / Play product id when paymentMethod is iap_ios / iap_android */
    iapProductId: { type: String, required: false },
  },
  { timestamps: true }
);

export default mongoose.models.Purchase ||
  mongoose.model("Purchase", PurchaseSchema);
