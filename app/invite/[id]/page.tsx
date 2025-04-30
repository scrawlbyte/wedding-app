"use client";
import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import Loader from "../../loader/page";
import { useSession } from "next-auth/react";
import Image from "next/image";
import { HiArrowLeft } from "react-icons/hi";
import path from "path";


export default function InviteUpload() {
  const router = useRouter();
  const [isValid, setIsValid] = useState(false);
  const [error, setError] = useState("");
  const [files, setFiles] = useState<File[]>([]);
  const { data: session, status } = useSession();
  const [isInviteId, setInviteId] = useState("");
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [user, setUser] = useState<{ firstName?: string; lastName?: string }>({});
  const [isRendering, setIsRendering] = useState(false);
  const [videoUrl, setVideoUrl] = useState("");
  const [isUploading, setIsUploading] = useState(false)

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
          const res = await fetch(`/api/invite/${isInviteId}`);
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

    setIsUploading(true);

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
      setIsUploading(false);
      setIsRendering(true);

      const getUploadedFiles = await fetch("/api/get-files");
      const resFiles = await getUploadedFiles.json();
      console.log(resFiles, "Uploaded files");

      if (resFiles.success && resFiles.files) {
        alert("Sending files to Shotstack");

        // Filter files that have cloudinaryUrl
        const filesWithCloudinaryUrl = resFiles.files.filter((file: { cloudinaryUrl: string }) => file.cloudinaryUrl);

        if (filesWithCloudinaryUrl.length > 0) {
          const renderFiles = await fetch("/api/render-video", {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify({
              files: filesWithCloudinaryUrl.map((file: { cloudinaryUrl: string }) =>
                file.cloudinaryUrl.replace(/^\/+/, "/")
              ),

            }),
          });

          const renderRes = await renderFiles.json();
          console.log(renderRes, "Shotstack response");

          if (renderRes.success) {
            alert("Video rendering started!");
            pollForVideo(renderRes.data.response.id);
          } else {
            alert("Error while rendering video.");
          }
        } else {
          alert("No files with Cloudinary URLs to send.");
        }
      }


    } else {
      alert("Upload failed");
    }
  };

  const pollForVideo = async (id: string) => {
    console.log("🔁 Starting to poll for render ID:", id);

    const interval = setInterval(async () => {
      const res = await fetch(`/api/check-video-status?id=${id}`);
      const data = await res.json();

      console.log("📡 Poll result:", data);

      if (data.success && data.url) {
        clearInterval(interval);
        setVideoUrl(data.url);
        setIsRendering(false);
        alert("🎉 Video is ready!");
        window.open(data.url, "_blank");
      } else if (data.message?.includes("failed")) {
        clearInterval(interval);
        alert("❌ Video rendering failed.");
      } else {
        console.log("⏳ Still rendering...");
      }
    }, 5000);
  };


  if (error) return <h2 className="text-red-500">{error}</h2>;

  return isValid ? (
    <>
      <div
        className="relative w-full h-screen max-h-screen overflow-hidden bg-cover bg-center flex-col justify-center items-center text-center px-4 sm:px-8"
        style={{ backgroundImage: "url('/home_4.png')" }}
      >
        {/* Background Image Container */}
        <div className="absolute inset-0 bg-cover bg-center z-0"></div>

        <div className="relative z-10 mt-6 mb-4 flex items-center space-x-2 text-gray-500 cursor-pointer bg-opacity-100" onClick={() => router.back()}>
          <HiArrowLeft className="text-2xl" />
        </div>

        <div className="relative flex flex-col items-center justify-center min-h-screen p-10">
          <div>
            <h2>You are Invited by {user.firstName + " " + user?.lastName}</h2>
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
          {!isRendering && !videoUrl && files.length > 0 && (
            <div className="mt-4 grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
              {files.map((file, index) => (
                <div key={index} className="relative">
                  {file.type.startsWith("image/") && !videoUrl ? (
                    <Image
                      src={URL.createObjectURL(file)}
                      alt="Preview"
                      width={128} // 32 * 4 (Tailwind's w-32)
                      height={128} // 32 * 4 (Tailwind's h-32)
                      className="w-32 h-32 object-cover rounded"
                      unoptimized
                    />
                  ) : file.type.startsWith("video/") && !videoUrl ? (
                    <video controls className="w-32 h-32 rounded">
                      <source src={URL.createObjectURL(file)} type={file.type} />
                    </video>
                  ) : null}
                  <button
                    onClick={() => removeFile(index)}
                    className="absolute top-1 right-1 bg-red-400 bg-opacity-60 text-white rounded-full px-1 py-1 text-xs"
                  >
                    ❌
                  </button>
                </div>
              ))}
            </div>
          )}

          {/* ✅ Upload Button */}
          {files.length > 0 && !isRendering && (
            <button
              onClick={uploadFiles}
              className="bg-blue-500 text-white px-6 py-3 mt-6 rounded-full text-lg font-semibold shadow-lg transform transition duration-200 ease-in-out hover:scale-105 hover:shadow-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-opacity-50"
            >
              Upload Files
            </button>
          )}

          {/* ✅ Loading Indicator for Uploading */}
          {isUploading && (
            <div className="flex flex-col m-10 items-center justify-center space-x-2">
              <div className="w-12 h-12 border-4 border-blue-800 rounded-full border-t-transparent border-solid animate-spin"></div>
              <span className="text-blue-800 font-semibold animate-pulse">Files are Uploading...</span>
            </div>
          )}



          {/* ✅ Loading Indicator for rendering */}
          {isRendering && (
            <div className=" flex flex-col m-10 items-center justify-center space-x-2">
              <div className="w-12 h-12 border-4 border-t-4 border-blue-800 border-dashed rounded-full animate-spin"></div>
              <span className="text-yellow-700 font-semibold animate-pulse">Rendering video... please wait</span>
            </div>
          )}


          {/* ✅ Video URL */}
          {videoUrl && (
            <div className="mt-6 z-10">
              <h3 className="text-green-700 text-xl font-semibold mb-2">Your video is ready! 🎉</h3>
              <video controls className="w-full max-w-md mx-auto rounded">
                <source src={videoUrl} type="video/mp4" />
              </video>
            </div>
          )}
        </div>
      </div>
    </>



  ) : (
    <Loader />
  );
}
