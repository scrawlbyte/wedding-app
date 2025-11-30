import { Schema, model, models } from "mongoose";

const VideoRenderSchema = new Schema(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    templateId: { type: String, required: true },
    renderId: { type: String, required: true, unique: true },
    status: { type: String, default: "Queued" },
    videoUrl: { type: String, default: "" },
    isFavorite: { type: Boolean, default: false },
  },
  { timestamps: true }
);

const VideoRender =
  models.VideoRender || model("VideoRender", VideoRenderSchema);

export default VideoRender;
