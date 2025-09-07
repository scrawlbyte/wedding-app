import { getServerSession } from "next-auth";
import { authOptions } from "../../auth/[...nextauth]/authOptions";
import { NextRequest, NextResponse } from "next/server";
import { connectMongoDB } from "../../../../lib/mongodb";
import User from "../../../../models/User";
import Marriage from "../../../../models/Marriage";

export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session || !session.user?.email)
      return NextResponse.json(
        { success: false, error: "Not authenticated" },
        { status: 401 }
      );

    const { date, place, brideName, groomName } = await req.json();
    if (!date || !place || !brideName || !groomName)
      return NextResponse.json(
        { success: false, message: "All fields required" },
        { status: 400 }
      );

    await connectMongoDB();
    const user = await User.findOne({ email: session.user.email });
    if (!user)
      return NextResponse.json(
        { success: false, message: "User not found" },
        { status: 404 }
      );

    const existing = await Marriage.findOne({ userId: user._id });
    if (existing)
      return NextResponse.json(
        { success: false, message: "Marriage info already exists" },
        { status: 400 }
      );

    const newMarriage = await Marriage.create({
      userId: user._id,
      date,
      place,
      brideName,
      groomName,
    });

    return NextResponse.json({
      success: true,
      message: "Marriage info created",
      data: newMarriage,
    });
  } catch (err: any) {
    return NextResponse.json(
      { success: false, message: err.message },
      { status: 500 }
    );
  }
}

export async function PUT(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session || !session.user?.email)
      return NextResponse.json(
        { success: false, error: "Not authenticated" },
        { status: 401 }
      );

    const { date, place, brideName, groomName } = await req.json();
    if (!date || !place || !brideName || !groomName)
      return NextResponse.json(
        { success: false, message: "All fields required" },
        { status: 400 }
      );

    await connectMongoDB();
    const user = await User.findOne({ email: session.user.email });
    if (!user)
      return NextResponse.json(
        { success: false, message: "User not found" },
        { status: 404 }
      );

    const updated = await Marriage.findOneAndUpdate(
      { userId: user._id },
      { date, place, brideName, groomName },
      { new: true, runValidators: true }
    );

    if (!updated)
      return NextResponse.json(
        { success: false, message: "Marriage info not found" },
        { status: 404 }
      );

    return NextResponse.json({
      success: true,
      message: "Marriage info updated",
      data: updated,
    });
  } catch (err: any) {
    return NextResponse.json(
      { success: false, message: err.message },
      { status: 500 }
    );
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session || !session.user?.email)
      return NextResponse.json(
        { success: false, error: "Not authenticated" },
        { status: 401 }
      );

    await connectMongoDB();
    const user = await User.findOne({ email: session.user.email });
    if (!user)
      return NextResponse.json(
        { success: false, message: "User not found" },
        { status: 404 }
      );

    const deleted = await Marriage.findOneAndDelete({ userId: user._id });

    if (!deleted)
      return NextResponse.json(
        { success: false, message: "No marriage info to delete" },
        { status: 404 }
      );

    return NextResponse.json({
      success: true,
      message: "Marriage info deleted",
    });
  } catch (err: any) {
    return NextResponse.json(
      { success: false, message: err.message },
      { status: 500 }
    );
  }
}

export async function GET(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session || !session.user?.email)
      return NextResponse.json(
        { success: false, error: "Not authenticated" },
        { status: 401 }
      );

    await connectMongoDB();
    const user = await User.findOne({ email: session.user.email });
    if (!user)
      return NextResponse.json(
        { success: false, message: "User not found" },
        { status: 404 }
      );

    const marriage = await Marriage.findOne({ userId: user._id });

    if (!marriage)
      return NextResponse.json(
        { success: false, message: "No marriage info found" },
        { status: 404 }
      );

    return NextResponse.json({ success: true, data: marriage });
  } catch (err: any) {
    return NextResponse.json(
      { success: false, message: err.message },
      { status: 500 }
    );
  }
}
