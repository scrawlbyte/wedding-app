import { connectMongoDB } from './../../../lib/mongodb';
import { NextResponse } from "next/server";
import User from '../../../models/User';

export async function POST(req:Request) {
  try {
    await connectMongoDB();
    const { email } = await req.json();
    const user = await User.findOne({ email }).select("_id firstName lastName email password");
    console.log("this is userExist user api ",user);
     return NextResponse.json({ user });
  } catch (error) {
    console.log(error);
  }
}
