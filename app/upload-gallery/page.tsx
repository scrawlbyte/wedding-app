"use client";
import { useRouter, useSearchParams } from "next/navigation";
import { useSession } from "next-auth/react";
import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { withLayout } from "../../components/withLayout";

function UploadGallery() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { data: session, status } = useSession();

  const [uploading, setUploading] = useState(false);
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const [previewMode, setPreviewMode] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const cameraInputRef = useRef<HTMLInputElement>(null);

  const templateId = searchParams.get("templateId") || "defaultTemplate";
  const userId = searchParams.get("userId") || "";

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    if (!event.target.files?.length) return;
    setSelectedFiles((prev) => [...prev, ...Array.from(event.target.files!)]);
  };

  const removeFile = (index: number) => {
    setSelectedFiles((prev) => {
      const updated = prev.filter((_, i) => i !== index);
      if (updated.length === 0) setPreviewMode(false);
      return updated;
    });
  };

  const handleSubmit = async () => {
    if (!selectedFiles.length) return;
    setUploading(true);

    try {
      const formData = new FormData();
      selectedFiles.forEach((file) => formData.append("files", file));

      const res = await fetch(`/api/gallery/${templateId}/${userId}`, {
        method: "POST",
        body: formData,
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Upload failed");

      setSelectedFiles([]);
      // setPreviewMode(false);

      // inside handleSubmit
      router.push(`/gallery?templateId=${templateId}&userId=${userId}`);
    } catch (err: any) {
      console.error("Upload error:", err);
      alert(err.message || "Something went wrong while uploading.");
    } finally {
      setUploading(false);
    }
  };

  useEffect(() => {
    if (!session && status !== "loading") router.push("/login");
  }, [session, status, router]);

  if (!session) return null;

  return (
    <div className="h-screen overflow-y-auto bg-gray-50 flex flex-col items-center pb-20 space-y-6">
      <div
        className="homebanner w-full min-h-screen bg-cover bg-center flex flex-col items-center sm:px-8 overflow-auto"
        style={{ backgroundImage: "url('/gallerybanner.png')" }}
      >
        <div className="mt-24 w-full max-w-4xl text-center home-content px-4">
          {previewMode ? (
            <>
              {/* ✅ Preview grid */}
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                {selectedFiles.map((file, idx) => {
                  const url = URL.createObjectURL(file);
                  return (
                    <div
                      key={idx}
                      className="relative border rounded-lg overflow-hidden"
                    >
                      <img
                        src={url}
                        alt={`preview-${idx}`}
                        className="w-full h-40 object-cover"
                        onLoad={() => URL.revokeObjectURL(url)} // ✅ cleanup
                      />
                      <button
                        onClick={() => removeFile(idx)}
                        className="absolute top-2 right-2 bg-black bg-opacity-50 text-white rounded-full p-1"
                      >
                        ✕
                      </button>
                    </div>
                  );
                })}
              </div>

              {/* Buttons */}
              <div className="mt-10 flex justify-center gap-4">
                <button
                  className="px-6 py-2 bg-gray-500 text-white rounded-lg"
                  onClick={() => setPreviewMode(false)}
                  disabled={uploading}
                >
                  Back
                </button>
                <button
                  className="px-6 py-2 bg-green-600 text-white rounded-lg"
                  onClick={handleSubmit}
                  disabled={!selectedFiles.length || uploading}
                >
                  {uploading ? "Submitting..." : "Submit"}
                </button>
              </div>
            </>
          ) : (
            <>
              {/* ✅ Upload options */}
              <div
                className="flex w-5/6 items-center cursor-pointer insert-gallery"
                onClick={() => fileInputRef.current?.click()}
              >
                <Image
                  src="/galleryicon.png"
                  alt="gallery"
                  width={40}
                  height={40}
                  priority
                />
                <span>
                  {uploading ? "Uploading..." : "Import from gallery"}
                </span>
                <input
                  type="file"
                  accept="image/*"
                  ref={fileInputRef}
                  multiple
                  onChange={handleFileSelect}
                  style={{ display: "none" }}
                />
              </div>

              <div className="flex mx-auto gap-6 w-5/6 -mt-12">
                <div className="black-box w-full">
                  <Image
                    src="/instagram.png"
                    alt="insta"
                    width={35}
                    height={35}
                  />
                  <p>Import from Instagram</p>
                </div>

                <div className="black-box w-full">
                  <button
                    onClick={() => cameraInputRef.current?.click()}
                    disabled={uploading}
                  >
                    <Image src="/shot.png" alt="shot" width={32} height={27} />
                  </button>
                  <p>{uploading ? "Uploading..." : "Take Shot"}</p>
                  <input
                    type="file"
                    accept="image/*"
                    capture="environment"
                    ref={cameraInputRef}
                    multiple
                    onChange={handleFileSelect}
                    style={{ display: "none" }}
                  />
                </div>
              </div>

              {/* ✅ Preview button */}
              {selectedFiles.length > 0 && (
                <div className="mt-4 flex justify-center">
                  <button
                    className="px-6 py-2 bg-blue-600 text-white rounded-lg"
                    onClick={() => setPreviewMode(true)}
                  >
                    Preview ({selectedFiles.length})
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}

export default withLayout(UploadGallery);
