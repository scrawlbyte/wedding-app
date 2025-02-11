"use client";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useParams } from "next/navigation";
import Loader from "../../loader/page";
import { useSession } from "next-auth/react";

export default function InviteUpload() {
  const router = useRouter();
  const { inviteId } = useParams();
  const [isValid, setIsValid] = useState(false);
  const [error, setError] = useState("");
  const [files, setFiles] = useState<File[]>([]); // ✅ Multiple files support
  const { data: session, status } = useSession();

  useEffect(() => {
    if (!session && status !== "loading") {
      router.push("/login");
    }
  }, [session, status, router]);

  useEffect(() => {
    const checkInvite = async () => {
      const link = window.location.href;
      const inviteId = link.split("invite/")[1]; // "c4b84931b86"
      const res = await fetch(`/api/invite-id-exist/${inviteId}`);
      const data = await res.json();

      if (data.success) {
        setIsValid(true);
      } else {
        setError("Invalid or Expired Invite");
      }
    };
    checkInvite();
  }, [inviteId]);

  if (status === "loading") return <Loader />;
  if (!session) return null;

  // ✅ Handle multiple file selection
  const handleFileChange = (event: any) => {
    setFiles(Array.from(event.target.files)); // ✅ Convert FileList to Array
  };

  // ✅ Upload multiple files
  const uploadFiles = async () => {
    if (files.length === 0) {
      alert("Please select files to upload.");
      return;
    }

    const formData = new FormData();
    files.forEach((file) => formData.append("files", file)); // ✅ Multiple files
    formData.append("inviteId", inviteId as string);

    const res = await fetch("/api/upload", {
      method: "POST",
      body: formData,
    });

    const data = await res.json();
    if (data.success) {
      alert("Files uploaded successfully");
      setFiles([]); // ✅ Reset after upload
    } else {
      alert("Upload failed");
    }
  };

  if (error) return <h2 className="text-red-500">{error}</h2>;

  return isValid ? (
    <div className="flex flex-col items-center justify-center min-h-screen">
      <h2 className="text-xl font-bold">Upload Your Wedding Photos</h2>

      {/* ✅ Multiple File Input */}
      <input type="file" multiple onChange={handleFileChange} className="mt-4" />

      {/* ✅ File Preview */}
      <div className="mt-2">
        {files.map((file, index) => (
          <p key={index} className="text-sm text-gray-600">{file.name}</p>
        ))}
      </div>

      {/* ✅ Upload Button */}
      <button
        onClick={uploadFiles}
        className="bg-blue-500 text-white px-4 py-2 mt-2 rounded"
      >
        Upload Files
      </button>
    </div>
  ) : (
    <Loader />
  );
}
