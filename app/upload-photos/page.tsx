"use client";
import { useRouter, useSearchParams } from "next/navigation";
import { useRef, useState, Suspense, useEffect } from "react";
import Image from "next/image";
import { motion, AnimatePresence } from "framer-motion";
import {
  HiCamera,
  HiPhotograph,
  HiCheckCircle,
  HiX,
  HiVideoCamera,
} from "react-icons/hi";
import { withLayout } from "../../components/withLayout";

function UploadPhotosContent() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const [isUploading, setIsUploading] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const cameraInputRef = useRef<HTMLInputElement>(null);

  const templateId = searchParams.get("templateId") || localStorage.getItem("templateId") || "defaultTemplate";
  const userId = searchParams.get("userId") || localStorage.getItem("userId") || "";

  useEffect(() => {
    if (templateId) localStorage.setItem("templateId", templateId);
    if (userId) {
      localStorage.setItem("userId", userId);
    }
  }, [templateId, userId]);

  /** File selection handlers */
  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    if (!event.target.files?.length) return;
    const files = Array.from(event.target.files);
    setSelectedFiles((prev) => [...prev, ...files]);
  };

  const handleCameraCapture = (event: React.ChangeEvent<HTMLInputElement>) => {
    if (!event.target.files?.length) return;
    const files = Array.from(event.target.files);
    setSelectedFiles((prev) => [...prev, ...files]);
  };

  const removeFile = (index: number) => {
    setSelectedFiles((prev) => prev.filter((_, i) => i !== index));
  };

  /** Upload Logic */
  const handleUpload = async () => {
    if (!selectedFiles.length) return;
    setIsUploading(true);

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
      setShowSuccess(true);

      setTimeout(() => setShowSuccess(false), 3000);

      // redirect to gallery
      router.push(`/create-video?templateId=${templateId}&userId=${userId}`);
    } catch (err: any) {
      console.error("Upload error:", err);
      alert(err.message || "Something went wrong while uploading.");
    } finally {
      setIsUploading(false);
    }
  };

  /** UI click helpers */
  const handleGalleryClick = () => fileInputRef.current?.click();
  const handleCameraClick = () => cameraInputRef.current?.click();

  return (
    <div className="w-full min-h-screen relative overflow-hidden">
      {/* Backgrounds */}
      <div className="absolute inset-0">
        <div className="block sm:hidden w-full h-full">
          <Image
            src="/uploadGallaryMobileBG.jpg"
            alt="Upload Gallery Mobile Background"
            width={800}
            height={1200}
            className="w-full h-full object-cover"
          />
        </div>
        <div className="hidden sm:block w-full h-full">
          <Image
            src="/uploadGallaryWebBG.jpg"
            alt="Upload Gallery Web Background"
            width={1920}
            height={1080}
            className="w-full h-full object-cover"
          />
        </div>
        <div className="absolute inset-0 bg-black/30 backdrop-blur-[2px]" />
      </div>

      {/* Content */}
      <div className="relative z-10 w-full p-4 sm:p-6 flex flex-col items-center justify-center pt-20 sm:pt-16">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -30, scale: 0.9 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.8, ease: "easeOut" }}
          className="text-center mb-3 sm:mb-6"
        >
          <motion.h1
            className="text-4xl sm:text-6xl font-poiret font-bold text-white mb-4 drop-shadow-2xl"
            style={{ fontFamily: "'Poiret One', cursive" }}
            whileHover={{ scale: 1.05 }}
            transition={{ duration: 0.3 }}
          >
            Foto- & Video-Upload ✨
          </motion.h1>
          <motion.p
            className="text-lg sm:text-xl text-white/90 max-w-2xl mx-auto leading-relaxed px-4 drop-shadow-lg"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.2 }}
          >
            Teile deine schönsten Hochzeitsfotos und Videos mit der Braut und dem
            Bräutigam. Wähle aus deiner Galerie oder mache ein neues Foto oder Video!
          </motion.p>
        </motion.div>

        {/* Upload Options */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.4 }}
          className="w-full max-w-4xl space-y-5 sm:space-y-6 px-4"
        >
          {/* Gallery Upload */}
          <motion.div
            whileHover={{ scale: 1.02, y: -3 }}
            whileTap={{ scale: 0.98 }}
            onClick={handleGalleryClick}
            className="group bg-gradient-to-r from-white/20 to-white/10 backdrop-blur-md p-6 sm:p-8 rounded-3xl shadow-xl border-2 border-white/30 cursor-pointer relative"
          >
            <div className="relative flex items-center space-x-5 sm:space-x-6">
              <motion.div
                className="w-16 h-16 sm:w-20 sm:h-20 bg-gradient-to-br from-amber-500 to-orange-600 rounded-full flex items-center justify-center border-2 border-white/40 shadow-lg group-hover:shadow-xl transition-all duration-300"
                whileHover={{ rotate: 360 }}
                transition={{ duration: 0.6 }}
              >
                <HiPhotograph className="text-3xl sm:text-4xl text-white drop-shadow-lg" />
              </motion.div>
              <div className="flex-1">
                <h3 className="text-xl sm:text-2xl font-bold text-white mb-2">
                  Aus Galerie auswählen
                </h3>
                <p className="text-white/90 text-base sm:text-lg">
                  Wähle Fotos und Videos aus deiner Galerie aus
                </p>
              </div>
            </div>
          </motion.div>

          {/* Camera */}
          <motion.div
            whileHover={{ scale: 1.03, y: -2 }}
            whileTap={{ scale: 0.98 }}
            onClick={handleCameraClick}
            className="group bg-gradient-to-r from-blue-500/20 to-teal-500/20 backdrop-blur-md p-4 sm:p-6 rounded-2xl shadow-lg border-2 border-blue-300/30 cursor-pointer"
          >
            <div className="flex items-center space-x-4">
              <motion.div
                className="w-16 h-16 sm:w-20 sm:h-20 bg-gradient-to-br from-blue-500 to-teal-600 rounded-full flex items-center justify-center border-2 border-white/40 shadow-lg group-hover:shadow-xl transition-all duration-300"
                whileHover={{ scale: 1.1, rotate: -5 }}
                transition={{ duration: 0.3 }}
              >
                <HiVideoCamera className="text-3xl sm:text-4xl text-white drop-shadow-lg" />
              </motion.div>
              <div>
                <h3 className="text-base sm:text-lg font-bold text-white mb-1">
                  Foto/Video aufnehmen
                </h3>
                <p className="text-white/90 text-sm">Mache ein neues Foto oder Video mit deiner Kamera</p>
              </div>
            </div>
          </motion.div>
        </motion.div>

        {/* Selected Files Preview */}
        {selectedFiles.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="w-full max-w-4xl mt-8"
          >
            <h3 className="text-xl font-semibold text-white mb-4 text-center">
              Ausgewählte Fotos und Videos ({selectedFiles.length})
            </h3>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
              {selectedFiles.map((file, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="relative group"
                >
                  <div className="aspect-square bg-gray-200 rounded-lg overflow-hidden">
                    {file.type.startsWith("image/") ? (
                      <Image
                        src={URL.createObjectURL(file)}
                        alt={`Selected ${index + 1}`}
                        width={200}
                        height={200}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <video
                        src={URL.createObjectURL(file)}
                        controls
                        className="w-full h-full object-cover rounded-lg"
                      />
                    )}
                  </div>
                  <button
                    onClick={() => removeFile(index)}
                    className="absolute -top-2 -right-2 w-6 h-6 bg-red-500 text-white rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100"
                  >
                    <HiX className="text-sm" />
                  </button>
                </motion.div>
              ))}
            </div>

            {/* Upload Button */}
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={handleUpload}
              disabled={isUploading}
              className="w-full mt-6 py-4 bg-amber-500 hover:bg-amber-600 disabled:bg-amber-400 text-white text-lg font-semibold rounded-2xl shadow-lg"
            >
              {isUploading ? "Wird hochgeladen..." : "Fotos und Videos hochladen"}
            </motion.button>
          </motion.div>
        )}

        {/* Hidden Inputs */}
        <input
          type="file"
          accept="image/*,video/*"
          multiple
          ref={fileInputRef}
          onChange={handleFileChange}
          style={{ display: "none" }}
        />
        <input
          type="file"
          accept="image/*,video/*"
          capture="environment"
          ref={cameraInputRef}
          onChange={handleCameraCapture}
          style={{ display: "none" }}
        />
      </div>

      {/* Success Message */}
      <AnimatePresence>
        {showSuccess && (
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.8 }}
            className="fixed top-20 left-1/2 transform -translate-x-1/2 bg-green-500 text-white px-6 py-3 rounded-full shadow-lg z-50 flex items-center space-x-2"
          >
            <HiCheckCircle className="text-xl" />
            <span className="font-medium">
              Fotos und Videos erfolgreich hochgeladen!
            </span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function UploadPhotos() {
  return (
    <Suspense
      fallback={
        <div className="w-full min-h-screen flex items-center justify-center">
          <div className="text-white text-xl">Loading...</div>
        </div>
      }
    >
      <UploadPhotosContent />
    </Suspense>
  );
}

export default withLayout(UploadPhotos);
