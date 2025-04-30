import mongoose from "mongoose";

// const UploadSchema = new mongoose.Schema(
//   {
//     inviterUserId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
//     inviteId: { type: mongoose.Schema.Types.ObjectId, ref: "Invite", required: true },
//     uploadedByUserId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
//     fileName: { type: String, required: true },
//     fileURL: { type: String, required: true },
//     uploadedAt: { type: Date, default: Date.now }, // ✅ Timestamp added
//   },
//   { timestamps: true }
// );


const UploadSchema = new mongoose.Schema(
  {
    inviterUserId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    inviteId: { type: mongoose.Schema.Types.ObjectId, ref: "Invite", required: true },
    uploadedByUserId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    fileName: { type: String, required: true },
    fileURL: { type: String, required: true },
    cloudinaryUrl: { type: String }, // 🔁 New field
    uploadedAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

export default mongoose.models.Upload || mongoose.model("Upload", UploadSchema);