import { NextRequest, NextResponse } from "next/server";
import { connectMongoDB } from "../../../../../lib/mongodb";
import User from "../../../../../models/User";
import {
  createAccessToken,
  createRefreshToken,
  verifyRefreshToken,
} from "../../../../../lib/mobileAuth";

export async function POST(req: NextRequest) {
  try {
    const { refreshToken } = await req.json();
    if (!refreshToken || typeof refreshToken !== "string") {
      return NextResponse.json(
        { success: false, message: "Refresh token required" },
        { status: 400 }
      );
    }

    const payload = verifyRefreshToken(refreshToken);
    if (!payload?.sub) {
      return NextResponse.json(
        { success: false, message: "Invalid or expired refresh token" },
        { status: 401 }
      );
    }

    await connectMongoDB();
    const user = await User.findById(payload.sub);
    if (!user) {
      return NextResponse.json(
        { success: false, message: "User not found" },
        { status: 401 }
      );
    }

    const userId = user._id.toString();
    const accessToken = createAccessToken(userId, user.email);
    const newRefreshToken = createRefreshToken(userId);

    return NextResponse.json({
      success: true,
      accessToken,
      refreshToken: newRefreshToken,
      user: {
        _id: userId,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        profile: user.profile ?? null,
      },
    });
  } catch (err: unknown) {
    console.error("Mobile refresh error:", err);
    return NextResponse.json(
      { success: false, message: "Token refresh failed" },
      { status: 500 }
    );
  }
}
