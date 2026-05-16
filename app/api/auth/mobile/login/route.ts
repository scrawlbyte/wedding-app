import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { connectMongoDB } from "../../../../../lib/mongodb";
import User from "../../../../../models/User";
import {
  createAccessToken,
  createRefreshToken,
} from "../../../../../lib/mobileAuth";

export async function POST(req: NextRequest) {
  try {
    const { email, password } = await req.json();
    if (!email || !password) {
      return NextResponse.json(
        { success: false, message: "Email and password are required" },
        { status: 400 }
      );
    }

    await connectMongoDB();
    const user = await User.findOne({ email: String(email).trim() });
    if (!user) {
      return NextResponse.json(
        { success: false, message: "Invalid credentials" },
        { status: 401 }
      );
    }

    const passwordsMatch = await bcrypt.compare(password, user.password);
    if (!passwordsMatch) {
      return NextResponse.json(
        { success: false, message: "Invalid credentials" },
        { status: 401 }
      );
    }

    const userId = user._id.toString();
    const accessToken = createAccessToken(userId, user.email);
    const refreshToken = createRefreshToken(userId);

    return NextResponse.json({
      success: true,
      accessToken,
      refreshToken,
      user: {
        _id: userId,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        profile: user.profile ?? null,
      },
    });
  } catch (err: unknown) {
    console.error("Mobile login error:", err);
    return NextResponse.json(
      { success: false, message: "Login failed" },
      { status: 500 }
    );
  }
}
