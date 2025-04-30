// import { writeFile, mkdir } from "fs/promises";
// import { NextRequest, NextResponse } from "next/server";
// import { join } from "path";
// import { connectMongoDB } from "../../../lib/mongodb";
// import { getServerSession } from "next-auth";
// import { authOptions } from "../auth/[...nextauth]/authOptions";
// import Upload from "../../../models/Upload";
// import Invite from "../../../models/Invite";
// import User from "../../../models/User";

// export async function POST(request: NextRequest) {
//   try {
//     await connectMongoDB();
//     const session = await getServerSession(authOptions);
//     if (!session) {
//       return NextResponse.json(
//         { success: false, error: "Not authenticated" },
//         { status: 401 }
//       );
//     }

//     const email = session?.user?.email;
//     const data = await request.formData();
//     const files = data.getAll("files");
//     const inviteId = data.get("inviteId");

//     if (!email || !inviteId) {
//       return NextResponse.json(
//         { message: "Email and inviteId are required", success: false },
//         { status: 400 }
//       );
//     }

//     // ✅ Fetch inviterUserId using inviteId
//     const invite = await Invite.findOne({ inviteId }).select("inviterUserId");
//     if (!invite) {
//       return NextResponse.json(
//         { message: "Invalid inviteId", success: false },
//         { status: 400 }
//       );
//     }
//     const inviterUserId = invite.inviterUserId; // ✅ Store inviterUserId

//     // ✅ Check if files are present
//     if (files.length === 0) {
//       return NextResponse.json(
//         { message: "No files uploaded", success: false },
//         { status: 400 }
//       );
//     }

//     // ✅ Set up file saving directory
//     const uploadDir = join(process.cwd(), "uploads");
//     await mkdir(uploadDir, { recursive: true });

//     const maxSize = 5 * 1024 * 1024; // 5MB
//     const allowedTypes = ["image/jpeg", "image/png", "image/gif", "image/jpg"];

//     const uploadedFilePaths = [];
//     const uploadedDocs = [];

//     for (const file of files) {
//       if (file instanceof File) {
//         if (!allowedTypes.includes(file.type)) {
//           return NextResponse.json(
//             {
//               message: `Invalid file type: ${file.type}. Only JPG, PNG, and GIF allowed`,
//               success: false,
//             },
//             { status: 400 }
//           );
//         }
//         if (file.size > maxSize) {
//           return NextResponse.json(
//             {
//               message: `File size exceeds 5MB limit: ${(
//                 file.size /
//                 1024 /
//                 1024
//               ).toFixed(2)}MB`,
//               success: false,
//             },
//             { status: 400 }
//           );
//         }

//         const sanitizeFileName = (name: string) =>
//           name.replace(/\s+/g, "-").replace(/[^a-zA-Z0-9._-]/g, "");

//         const sanitizedFileName = sanitizeFileName(file.name);
//         const uniqueFileName = `${Date.now()}-${sanitizedFileName}`;
//         const filePath = `/uploads/${uniqueFileName}`;
//         const fullPath = join(uploadDir, uniqueFileName);

//         const byteData = await file.arrayBuffer();
//         const buffer = new Uint8Array(byteData);
//         await writeFile(fullPath, buffer);

//         uploadedFilePaths.push(filePath);
//         const uploadedByUserId = await User.findOne({ email }).select("_id");
//         // ✅ Store file details in Upload schema
//         uploadedDocs.push({
//           inviterUserId: inviterUserId,
//           inviteId: invite._id, // ✅ Store invite reference
//           uploadedByUserId, // ✅ Current user
//           fileName: uniqueFileName,
//           fileURL: filePath,
//         });
//       }
//     }

//     // ✅ Insert all uploaded files in the database
//     await Upload.insertMany(uploadedDocs);

//     return NextResponse.json({
//       message: "Files uploaded successfully",
//       success: true,
//       uploadedFiles: uploadedFilePaths,
//     });
//   } catch (error) {
//     console.error("Error in upload API:", error);
//     return NextResponse.json(
//       { message: `Internal Server Error`, success: false },
//       { status: 500 }
//     );
//   }
// }


import { writeFile, mkdir } from "fs/promises";
import { NextRequest, NextResponse } from "next/server";
import { join } from "path";
import { connectMongoDB } from "../../../lib/mongodb";
import { getServerSession } from "next-auth";
import { authOptions } from "../auth/[...nextauth]/authOptions";
import Upload from "../../../models/Upload";
import Invite from "../../../models/Invite";
import User from "../../../models/User";
import cloudinary from "../../../lib/cloudinary";

export async function POST(request: NextRequest) {
  try {
    await connectMongoDB();
    const session = await getServerSession(authOptions);
    if (!session) {
      return NextResponse.json({ success: false, error: "Not authenticated" }, { status: 401 });
    }

    const email = session.user?.email;
    const data = await request.formData();
    const files = data.getAll("files");
    const inviteId = data.get("inviteId");

    if (!email || !inviteId) {
      return NextResponse.json({ message: "Email and inviteId are required", success: false }, { status: 400 });
    }

    const invite = await Invite.findOne({ inviteId }).select("inviterUserId");
    if (!invite) {
      return NextResponse.json({ message: "Invalid inviteId", success: false }, { status: 400 });
    }

    if (files.length === 0) {
      return NextResponse.json({ message: "No files uploaded", success: false }, { status: 400 });
    }

    const uploadDir = join(process.cwd(), "uploads");
    await mkdir(uploadDir, { recursive: true });

    const maxSize = 5 * 1024 * 1024;
    const allowedTypes = ["image/jpeg", "image/png", "image/gif", "image/jpg"];
    const uploadedFileLinks = [];

    for (const file of files) {
      if (file instanceof File) {
        if (!allowedTypes.includes(file.type)) {
          return NextResponse.json({ message: `Invalid file type: ${file.type}`, success: false }, { status: 400 });
        }

        if (file.size > maxSize) {
          return NextResponse.json({ message: `File size exceeds 5MB limit`, success: false }, { status: 400 });
        }

        const sanitizeFileName = (name: string) =>
          name.replace(/\s+/g, "-").replace(/[^a-zA-Z0-9._-]/g, "");
        const sanitizedFileName = sanitizeFileName(file.name);
        const uniqueFileName = `${Date.now()}-${sanitizedFileName}`;
        const fullPath = join(uploadDir, uniqueFileName);

        const byteData = await file.arrayBuffer();
        const buffer = new Uint8Array(byteData);
        await writeFile(fullPath, buffer);

        const user = await User.findOne({ email }).select("_id");
        const fileURL = `/uploads/${uniqueFileName}`; // local path

        // Step 1: Save Mongo doc with local fileURL
        const uploadDoc = await Upload.create({
          inviterUserId: invite.inviterUserId,
          inviteId: invite._id,
          uploadedByUserId: user._id,
          fileName: uniqueFileName,
          fileURL,
        });

        // Step 2: Upload to Cloudinary
        const result = await cloudinary.uploader.upload(fullPath, {
          folder: "uploaded_files",
          public_id: uniqueFileName,
        });

        // Step 3: Update cloudinaryUrl
        uploadDoc.cloudinaryUrl = result.secure_url;
        await uploadDoc.save();

        uploadedFileLinks.push({
          fileURL,
          cloudinaryUrl: result.secure_url,
        });
      }
    }


    return NextResponse.json({
      message: "Files uploaded locally and to Cloudinary ✅",
      success: true,
      uploadedFiles: uploadedFileLinks,
    });
  } catch (error) {
    console.error("❌ Upload error:", error);
    return NextResponse.json(
      { message: `Internal Server Error`, success: false },
      { status: 500 }
    );
  }
}

