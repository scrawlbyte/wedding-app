"use client";
import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import Loader from "../../loader/page";
import { useSession } from "next-auth/react";
import Image from "next/image";
import { HiArrowLeft, HiUpload, HiCheckCircle } from "react-icons/hi";
import { motion, AnimatePresence } from "framer-motion";
import path from "path";
import VideosGallery from "../../videos/page";
import TemplatePicker from "../../videos/components/TemplatePicker";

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
  const [isUploading, setIsUploading] = useState(false);
  const [isUploaded, setIsUploaded] = useState(false);
  const [selectedTemplate, setSelectedTemplate] = useState<string | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [showFullMsg, setShowFullMsg] = useState(false);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    const handleTimeUpdate = () => {
      if (video.currentTime >= 10) {
        video.pause();
        setShowFullMsg(true);
      }
    };

    video.addEventListener("timeupdate", handleTimeUpdate);

    return () => {
      video.removeEventListener("timeupdate", handleTimeUpdate);
    };
  }, [videoUrl]);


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
      // alert("Files uploaded successfully");
      setIsUploading(false);
      setIsUploaded(true)
      setFiles([])
    } else {
      alert("Upload failed");
    }
  };

  // Make Video 
  const makeVideo = async () => {
    setIsRendering(true);
    const getUploadedFiles = await fetch("/api/get-files");
    const resFiles = await getUploadedFiles.json();
    console.log(resFiles, "Uploaded files");

    if (!selectedTemplate) {
      alert("Please select a video template.");
      setIsRendering(false)
      return;
    }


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
            templateId: selectedTemplate,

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

  }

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
        uploadVideo(data.url);
        // alert("🎉 Video is ready!");
        window.open(data.url, "_blank");
      } else if (data.message?.includes("failed")) {
        clearInterval(interval);
        alert("❌ Video rendering failed.");
      } else {
        console.log("⏳ Still rendering...");
      }
    }, 5000);
  };

  // Upload Video
  const uploadVideo = async (url: string) => {
    try {
      const res = await fetch("/api/video-upload", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ file: url, inviteId: isInviteId }),
      });

      const data = await res.json();
      if (res.ok) {
        console.log(data.message);
      } else {
        console.log(data.message || "Upload failed");
      }
    } catch (error) {
      console.log("An error occurred during upload");
    }
  };



  if (error) return <h2 className="text-red-500">{error}</h2>;

  return isValid ? (
    <>
      <div
        className="relative w-full min-h-screen  bg-cover bg-center flex-col justify-center items-center text-center p-4 sm:px-8"
        style={{ backgroundImage: "url('/home_4.png')" }}
      >
        {/* Background Image Container */}
        <div className="absolute inset-0 bg-cover bg-center z-0"></div>

        <div className="relative z-10  mb-4 flex items-center space-x-2 text-gray-500 cursor-pointer bg-opacity-100" onClick={() => router.back()}>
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

          {files.length > 0 && !isRendering && !isUploaded && (
            <button
              onClick={uploadFiles}
              className="bg-blue-500 text-white px-5 py-2 mt-6 rounded-full text-lg font-semibold shadow-lg transform transition duration-200 ease-in-out hover:scale-105 hover:shadow-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-opacity-50"
            >
              Upload Files
            </button>
          )}



          {/* ✅ Loading Indicator for Uploading */}
          {isUploading ? (
            <div className="flex flex-col m-10 items-center justify-center space-x-2">
              <div className="w-12 h-12 border-4 border-blue-800 rounded-full border-t-transparent border-solid animate-spin"></div>
              <span className="text-blue-800 font-semibold animate-pulse">⏳ Files are Uploading...</span>
            </div>
          ) : isUploaded ? (
            <span className="text-blue-800 font-semibold text-xl m-3">✅ Files Uploaded Successfully!</span>
          ) : null}


          {/* Make Video Button */}
          {!isRendering && !videoUrl &&
            <div className="mt-8 p-6 bg-white rounded-xl shadow-md border border-gray-200 space-y-4 text-center">
              <p className="text-gray-700 text-lg font-medium">
              🎬 Ready to create your video?<br/>
              Use your existing files or pick some new ones — just don&#39;t forget to choose a template! 😄
              </p>
              <button
                onClick={makeVideo}
                // disabled={!isUploaded}
                className={`px-6 py-3 rounded-full text-lg font-semibold transform transition duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-opacity-50 bg-red-500 text-white hover:scale-105 hover:shadow-xl focus:ring-red-500
                `}
              >
                🎬 Make Video
              </button>
              <TemplatePicker onSelect={setSelectedTemplate} />
            </div>}



          {/* ✅ Loading Indicator for rendering */}
          {isRendering && (
            <div className=" flex flex-col m-10 items-center justify-center space-x-2">
              <div className="w-12 h-12 border-4 border-t-4 border-blue-800 border-dashed rounded-full animate-spin"></div>
              <span className="text-yellow-700 font-semibold animate-pulse">Rendering video... please wait</span>
            </div>
          )}


          {/* ✅ Video URL */}
          {/* {videoUrl && (
            <div className="mt-6 z-10">
              <h3 className="text-green-700 text-xl font-semibold mb-2">
                Your video is ready! 🎉
              </h3>
              <video controls className="w-full max-w-md mx-auto rounded">
                <source src={videoUrl} type="video/mp4" />
              </video>
            </div>
          )} */}
          {
            videoUrl && (
              <div className="mt-6 z-10">
                <h3 className="text-green-700 text-xl font-semibold mb-2">
                  Your video is ready! 🎉
                </h3>

                <video
                  ref={videoRef}
                  controls
                  className="w-full max-w-md mx-auto rounded"
                >
                  <source src={videoUrl} type="video/mp4" />
                </video>

                {showFullMsg && (
                  <div className="mt-4 text-center bg-yellow-100 border border-yellow-400 text-yellow-700 px-4 py-3 rounded">
                    <p>Preview ended ⏱️</p>
                    <p>
                      Watch the full video in the{" "}
                      <a
                        href="/videos"
                        className="text-blue-600 underline font-semibold"
                      >
                        Video Gallery
                      </a>
                      .
                    </p>
                  </div>
                )}
              </div>
            )
          }

        </div>

        {/* Fixed Bottom Counter Bar */}
        <AnimatePresence>
          {files.length > 0 && !isRendering && !videoUrl && (
            <motion.div
              initial={{ opacity: 0, y: 100 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 100 }}
              transition={{ type: "spring", stiffness: 300, damping: 30 }}
              className="fixed bottom-0 left-0 right-0 z-50 bg-gradient-to-t from-black/90 to-black/70 backdrop-blur-md border-t border-white/20 px-4 py-4 sm:px-6 sm:py-5"
            >
              <div className="max-w-4xl mx-auto flex items-center justify-between gap-4">
                {/* File Counter */}
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 sm:w-12 sm:h-12 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-full flex items-center justify-center shadow-lg">
                    <span className="text-white font-bold text-lg sm:text-xl">{files.length}</span>
                  </div>
                  <div className="text-white">
                    <p className="font-semibold text-sm sm:text-base">
                      {files.length} {files.length === 1 ? "File" : "Files"} selected
                    </p>
                    <p className="text-white/70 text-xs sm:text-sm">
                      Ready to upload
                    </p>
                  </div>
                </div>

                {/* Upload Button */}
                {!isUploaded && (
                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={uploadFiles}
                    disabled={isUploading}
                    className="flex items-center space-x-2 px-5 py-3 sm:px-6 sm:py-3 bg-gradient-to-r from-blue-500 to-indigo-500 hover:from-blue-600 hover:to-indigo-600 disabled:from-blue-400 disabled:to-indigo-400 text-white font-semibold rounded-xl shadow-lg transition-all duration-200"
                  >
                    {isUploading ? (
                      <>
                        <div className="animate-spin rounded-full h-5 w-5 border-2 border-white border-t-transparent"></div>
                        <span className="hidden sm:inline">Uploading...</span>
                      </>
                    ) : (
                      <>
                        <HiUpload className="text-xl" />
                        <span className="hidden sm:inline">Upload</span>
                      </>
                    )}
                  </motion.button>
                )}

                {/* Uploaded Success Badge */}
                {isUploaded && (
                  <div className="flex items-center space-x-2 px-4 py-2 bg-green-500/20 border border-green-400/50 rounded-xl">
                    <HiCheckCircle className="text-green-400 text-xl" />
                    <span className="text-green-300 font-medium text-sm sm:text-base">Uploaded!</span>
                  </div>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </>




  ) : (
    <Loader />
  );
}
