"use client";
import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import Loader from "../../loader/page";
import { useSession } from "next-auth/react";
import Image from "next/image";
import { HiArrowLeft } from "react-icons/hi";
export default function InviteUpload() {
  const router = useRouter();
  const [isValid, setIsValid] = useState(false);
  const [error, setError] = useState("");
  const [files, setFiles] = useState<File[]>([]);
  const { data: session, status } = useSession();
  const [isInviteId, setInviteId] = useState("");
  const fileInputRef = useRef<HTMLInputElement | null>(null); 
  const [user, setUser] = useState<{ firstName?: string; lastName?: string }>({});
  useEffect(() => {
    const link = window.location.href;
    localStorage.setItem("redirectInviteLink", link);
  
    if (status === "loading") return;
    if (!session) {
      router.push("/login");
    }
  }, [session, status, router]);
  
  useEffect(() => {
    if (!isInviteId) {
      const link = window.location.href;
      const inviteId = link.split("invite/")[1];
      setInviteId(inviteId);
    }
  
    if (isInviteId) {
      const checkInvite = async () => {
        try {
          const res = await fetch(`/api/invite-id-exist/${isInviteId}`);
          const data = await res.json();
          setUser(data);
  
          if (data.success) {
            setIsValid(true);
          } else {
            setError("Invalid or Expired Invite");
          }
        } catch (err) {
          console.error("Error checking invite:", err);
          setError("Something went wrong!");
        }
      };
      checkInvite();
    }
  }, [isInviteId]);
  


  
  // ✅ Handle file selection
  const handleFileChange = (event: any) => {
    setFiles([...files as any, ...Array.from(event.target.files)]);
  };

  // ✅ Open file picker
  const openFilePicker = () => {
    fileInputRef.current?.click();
  };

  // ✅ Remove individual file
  const removeFile = (index: number) => {
    setFiles(files.filter((_, i) => i !== index));
  };

  // ✅ Upload multiple files
  const uploadFiles = async () => {
    if (files.length === 0) {
      alert("Please select files to upload.");
      return;
    }
    const formData = new FormData();
    files.forEach((file) => formData.append("files", file));
    formData.append("inviteId", isInviteId as string);
    formData.append("email", session?.user?.email as any);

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
   <> 
         <div
className="relative w-full h-screen max-h-screen overflow-hidden bg-cover bg-center  flex-col justify-center items-center text-center px-4 sm:px-8"
style={{ backgroundImage: "url('/home_4.png')" }}
>
<div className="mt-6 mb-4 flex items-center space-x-2 text-gray-500 cursor-pointer bg-opacity-100" onClick={() => router.push("/home")}>
           <HiArrowLeft className="text-2xl" />
         </div>
<div className="flex flex-col items-center justify-center min-h-screen">
      <div>
        <h2>You are Invited by {user.firstName + " " + user?.lastName} </h2>
        <h2 className="text-xl font-bold">Upload Wedding Photos</h2>
      </div>

      {/* ✅ Hidden File Input */}
      <input
        type="file"
        multiple
        accept="image/*,video/*"
        onChange={handleFileChange}
        ref={fileInputRef}
        className="hidden"
      />

      {/* ✅ Button to open file picker */}
      <button
        onClick={openFilePicker}
        className="bg-gray-200 text-black px-4 py-2 mt-4 rounded cursor-pointer"
      >
        Select Files
      </button>

      {/* ✅ File Preview with Remove Option */}
      <div className="mt-4 grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
        {files.map((file, index) => (
          <div key={index} className="relative">
            {file.type.startsWith("image/") ? (
             <Image
             src={URL.createObjectURL(file)}
             alt="Preview"
             width={128} // 32 * 4 (Tailwind's w-32)
             height={128} // 32 * 4 (Tailwind's h-32)
             className="w-32 h-32 object-cover rounded"
             unoptimized
           />
            ) : (
              <video controls className="w-32 h-32 rounded">
                <source src={URL.createObjectURL(file)} type={file.type} />
              </video>
            )}
            <button
              onClick={() => removeFile(index)}
              className="absolute top-1 right-1 bg-red-400 bg-opacity-60 text-white rounded-full px-1 py-1 text-xs"
            >
              ❌
            </button>
          </div>
        ))}
      </div>

      {/* ✅ Upload Button */}
      {files.length > 0 && (
        <button
          onClick={uploadFiles}
          className="bg-blue-500 text-white px-4 py-2 mt-4 rounded"
        >
          Upload Files
        </button>
      )}
    </div>
</div>
         </>


  ) : (
    <Loader />
  );
}
