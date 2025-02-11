import mongoose, { Schema, Document } from "mongoose";

export interface IInvite extends Document {
  inviteId: string;
  inviteLink: string;
  inviterUserId: mongoose.Types.ObjectId;
  albumName: string; // ✅ Added albumName field
  expiresAt: Date;
}

const InviteSchema = new Schema<IInvite>({
  inviteId: { type: String, required: true, unique: true },
  inviteLink: { type: String, required: true, unique: true },
  inviterUserId: { type: Schema.Types.ObjectId, ref: "User", required: true },
  albumName: { type: String, required: true }, // ✅ Album Name Added
  expiresAt: { type: Date, required: true },
});

export default mongoose.models.Invite || mongoose.model<IInvite>("Invite", InviteSchema);
