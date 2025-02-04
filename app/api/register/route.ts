import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { connectMongoDB } from "../../../lib/mongodb";
import User from "../../../models/User";

export async function POST(req: NextRequest) {
  try {
     const { firstName,lastName, email, password } = await req.json();

    const hashedPassword = await bcrypt.hash(password, 10);
    await connectMongoDB();
 
    const user = await User.create({ firstName,lastName, email, password: hashedPassword });
     return NextResponse.json({ message: "User registered." }, { status: 201 });
  } catch (error) {
    return NextResponse.json(
      { message: "An error occurred while registering the user." },
      { status: 500 }
    );
  }
}
