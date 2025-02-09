import { PUT } from "./put";

 
export { PUT as PUT };




// import { writeFile, mkdir } from "fs/promises";
// import { NextRequest, NextResponse } from "next/server";
// import { join } from "path";
// // import User from "@/models/User";
// // import connectMongo from "@/lib/mongodb";
// export  async function PUT(request: NextRequest) {
//   try {
//     // await connectMongo();
//     // const userId = request.headers.get("X-User-Id");
//     // if (!userId) {
//     //   return NextResponse.json({message:"userId not found"})
//     // }
//     const data = await request.formData();
//     // Extract companyName
//     const companyName = data.get("companyName");
//     if (!companyName) {
//       return NextResponse.json({ message: "Company name is required", success: false }, { status: 400 });
//     }
//     // Extract and process companyImage
//     const file = data.get("companyImage");
//     let filePath = null;
//     if (file && file instanceof File) {
//       const uploadDir = join(process.cwd(), "public", "uploads");
//       await mkdir(uploadDir, { recursive: true });
//       const byteData = await file.arrayBuffer();
//       const buffer = new Uint8Array(byteData);
//       const uniqueFileName = `${Date.now()}-${file.name}`;
//       filePath = `/uploads/${uniqueFileName}`;
//       const fullPath = join(uploadDir, uniqueFileName);
//       await writeFile(fullPath, buffer);
//     }
//     // Update user document
//     // const updatedUser = await User.findByIdAndUpdate(
//     //   userId,
//     //   { companyName, ...(filePath && { companyImage: filePath }) },
//     //   { new: true, runValidators: true }
//     // );
//     // if (!updatedUser) {
//     //   return NextResponse.json({ message: "User not found", success: false }, { status: 404 });
//     // }
//     return NextResponse.json({
//       message: "Company details updated successfully",
//       success: true,
//       user: "updatedUser",
//     });
//   } catch (error) {
//     console.error("Error updating company details:", error);
//     return NextResponse.json({ message: "Internal Server Error", success: false }, { status: 500 });
//   }
// }