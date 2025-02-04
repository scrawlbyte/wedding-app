  import { NextResponse } from "next/server";
 import User from "../../../models/User";
import { connectMongoDB } from "../../../lib/mongodb";
import nodemailer from 'nodemailer';
import { sendEmail } from './sendEmail.mjs'
export async function POST(req:Request) {
  try {
    await connectMongoDB();
    const { email } = await req.json();
    console.log("Forgot Password API called for:", email);

    if (!email) {
      return NextResponse.json({ error: "Email is required" }, { status: 400 });
    }

    const user = await User.findOne({ email }).select("_id");
    // console.log("userrrrrrrrrrrrrrrr!!!!!!!!!!!!!",user)

    if (!user) {
      return NextResponse.json({ error: "Email not found" }, { status: 404 });
    }

    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    console.log("Generated OTP:", otp);

    const response = await sendEmail(email,otp);
    console.log("email send then response ",response)
    return NextResponse.json({ message: "OTP sent successfully",otp:otp }, { status: 200 });
  } catch (error) {
    console.error("Error sending email:", error);
    return NextResponse.json({ error: "Failed to send OTP" }, { status: 500 });
  }
}



