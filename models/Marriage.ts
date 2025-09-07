import mongoose, { Schema, models } from "mongoose";

const marriageSchema = new Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      unique: true,
    },
    date: {
      type: Date,
      required: true,
    },
    place: {
      type: String,
      required: true,
    },
    brideName: {
      type: String,
      required: true,
    },
    groomName: {
      type: String,
      required: true,
    },
  },
  { timestamps: true }
);

const Marriage = models.Marriage || mongoose.model("Marriage", marriageSchema);
export default Marriage;
