import mongoose from "mongoose";

const VideoUploadSchema = new mongoose.Schema(
  {
    inviterUserId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    inviteId: { type: mongoose.Schema.Types.ObjectId, ref: "Invite", required: true },
    uploadedByUserId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },

    videoName: { type: String, required: true },
    videoURL: { type: String, required: true },
    albumName: { type: String, required: true },

    uploadedAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

export default mongoose.models.VideoUpload || mongoose.model("VideoUpload", VideoUploadSchema);
