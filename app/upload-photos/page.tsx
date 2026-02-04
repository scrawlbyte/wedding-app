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
  HiExclamationCircle,
} from "react-icons/hi";
import { withLayout } from "../../components/withLayout";

function UploadPhotosContent() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const [isUploading, setIsUploading] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [notification, setNotification] = useState<{
    type: "success" | "error" | null;
    message: string;
  }>({ type: null, message: "" });

  const fileInputRef = useRef<HTMLInputElement>(null);
  const cameraInputRef = useRef<HTMLInputElement>(null);

  const templateId = searchParams.get("templateId") || localStorage.getItem("templateId") || "defaultTemplate";
  const userId = searchParams.get("userId") || localStorage.getItem("userId") || "";

  // Helper function to get allowed media types for each template
  const getTemplateMediaRestriction = (templateId: string): { 
    imagesAllowed: boolean; 
    videosAllowed: boolean; 
    label: string;
    templateName: string;
    acceptTypes: string;
  } => {
    switch (templateId) {
      case "slideshow": // Standard - Images only
        return { 
          imagesAllowed: true, 
          videosAllowed: false, 
          label: "Nur Bilder",
          templateName: "Standard",
          acceptTypes: "image/*"
        };
      case "promo": // Premium - Videos only
        return { 
          imagesAllowed: false, 
          videosAllowed: true, 
          label: "Nur Videos",
          templateName: "Premium",
          acceptTypes: "video/*"
        };
      case "textOverlay": // Deluxe - Both
        return { 
          imagesAllowed: true, 
          videosAllowed: true, 
          label: "Bilder & Videos",
          templateName: "Deluxe",
          acceptTypes: "image/*,video/*"
        };
      default:
        return { 
          imagesAllowed: true, 
          videosAllowed: true, 
          label: "Bilder & Videos",
          templateName: "Standard",
          acceptTypes: "image/*,video/*"
        };
    }
  };

  const restriction = getTemplateMediaRestriction(templateId);

  // Show notification
  const showNotification = (type: "success" | "error", message: string) => {
    setNotification({ type, message });
    setTimeout(() => setNotification({ type: null, message: "" }), 5000);
  };

  useEffect(() => {
    if (templateId) localStorage.setItem("templateId", templateId);
    if (userId) {
      localStorage.setItem("userId", userId);
    }
  }, [templateId, userId]);

  /** File selection handlers with template restrictions */
  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    if (!event.target.files?.length) return;
    const files = Array.from(event.target.files);
    
    // Filter files based on template restrictions
    const allowedFiles: File[] = [];
    const rejectedImages: number[] = [];
    const rejectedVideos: number[] = [];
    
    files.forEach((file, index) => {
      const isVideo = file.type.startsWith("video/");
      const isImage = file.type.startsWith("image/");
      
      if (isVideo && !restriction.videosAllowed) {
        rejectedVideos.push(index);
      } else if (isImage && !restriction.imagesAllowed) {
        rejectedImages.push(index);
      } else {
        allowedFiles.push(file);
      }
    });
    
    // Show notification if some files were rejected
    if (rejectedVideos.length > 0 || rejectedImages.length > 0) {
      const rejectedCount = rejectedVideos.length + rejectedImages.length;
      showNotification(
        "error",
        `${rejectedCount} Datei(en) nicht erlaubt. Das Template "${restriction.templateName}" unterstützt ${restriction.label}.`
      );
    }
    
    if (allowedFiles.length > 0) {
      setSelectedFiles((prev) => [...prev, ...allowedFiles]);
    }
  };

  const handleCameraCapture = (event: React.ChangeEvent<HTMLInputElement>) => {
    if (!event.target.files?.length) return;
    const files = Array.from(event.target.files);
    
    // Filter files based on template restrictions
    const allowedFiles: File[] = [];
    let rejected = false;
    
    files.forEach((file) => {
      const isVideo = file.type.startsWith("video/");
      const isImage = file.type.startsWith("image/");
      
      if (isVideo && !restriction.videosAllowed) {
        rejected = true;
      } else if (isImage && !restriction.imagesAllowed) {
        rejected = true;
      } else {
        allowedFiles.push(file);
      }
    });
    
    if (rejected) {
      showNotification(
        "error",
        `Dieser Medientyp ist nicht erlaubt. Das Template "${restriction.templateName}" unterstützt ${restriction.label}.`
      );
    }
    
    if (allowedFiles.length > 0) {
      setSelectedFiles((prev) => [...prev, ...allowedFiles]);
    }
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
            {restriction.videosAllowed && restriction.imagesAllowed 
              ? "Foto- & Video-Upload ✨"
              : restriction.videosAllowed 
              ? "Video-Upload 🎬"
              : "Foto-Upload 📸"
            }
          </motion.h1>
          <motion.p
            className="text-lg sm:text-xl text-white/90 max-w-2xl mx-auto leading-relaxed px-4 drop-shadow-lg"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.2 }}
          >
            {restriction.videosAllowed && restriction.imagesAllowed 
              ? "Teile deine schönsten Hochzeitsfotos und Videos mit der Braut und dem Bräutigam. Wähle aus deiner Galerie oder mache ein neues Foto oder Video!"
              : restriction.videosAllowed 
              ? "Teile deine schönsten Hochzeitsvideos mit der Braut und dem Bräutigam. Wähle aus deiner Galerie oder nimm ein neues Video auf!"
              : "Teile deine schönsten Hochzeitsfotos mit der Braut und dem Bräutigam. Wähle aus deiner Galerie oder mache ein neues Foto!"
            }
          </motion.p>
          
          {/* Media Type Restriction Badge */}
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5, delay: 0.4 }}
            className="mt-4 inline-flex items-center space-x-2 px-4 py-2 rounded-full backdrop-blur-sm border"
            style={{
              backgroundColor: restriction.videosAllowed && restriction.imagesAllowed 
                ? "rgba(34, 197, 94, 0.2)" 
                : restriction.videosAllowed 
                ? "rgba(59, 130, 246, 0.2)"
                : "rgba(245, 158, 11, 0.2)",
              borderColor: restriction.videosAllowed && restriction.imagesAllowed 
                ? "rgba(34, 197, 94, 0.5)" 
                : restriction.videosAllowed 
                ? "rgba(59, 130, 246, 0.5)"
                : "rgba(245, 158, 11, 0.5)",
            }}
          >
            {restriction.videosAllowed && restriction.imagesAllowed ? (
              <>
                <HiPhotograph className="text-green-300 text-lg" />
                <HiVideoCamera className="text-green-300 text-lg" />
              </>
            ) : restriction.videosAllowed ? (
              <HiVideoCamera className="text-blue-300 text-lg" />
            ) : (
              <HiPhotograph className="text-amber-300 text-lg" />
            )}
            <span className={`text-sm font-medium ${
              restriction.videosAllowed && restriction.imagesAllowed 
                ? "text-green-200" 
                : restriction.videosAllowed 
                ? "text-blue-200"
                : "text-amber-200"
            }`}>
              {restriction.label} erlaubt
            </span>
          </motion.div>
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
                className={`w-16 h-16 sm:w-20 sm:h-20 bg-gradient-to-br ${
                  restriction.videosAllowed && restriction.imagesAllowed 
                    ? "from-amber-500 to-orange-600"
                    : restriction.videosAllowed 
                    ? "from-blue-500 to-indigo-600"
                    : "from-amber-500 to-orange-600"
                } rounded-full flex items-center justify-center border-2 border-white/40 shadow-lg group-hover:shadow-xl transition-all duration-300`}
                whileHover={{ rotate: 360 }}
                transition={{ duration: 0.6 }}
              >
                {restriction.videosAllowed && !restriction.imagesAllowed ? (
                  <HiVideoCamera className="text-3xl sm:text-4xl text-white drop-shadow-lg" />
                ) : (
                  <HiPhotograph className="text-3xl sm:text-4xl text-white drop-shadow-lg" />
                )}
              </motion.div>
              <div className="flex-1">
                <h3 className="text-xl sm:text-2xl font-bold text-white mb-2">
                  Aus Galerie auswählen
                </h3>
                <p className="text-white/90 text-base sm:text-lg">
                  {restriction.videosAllowed && restriction.imagesAllowed 
                    ? "Wähle Fotos und Videos aus deiner Galerie aus"
                    : restriction.videosAllowed 
                    ? "Wähle Videos aus deiner Galerie aus"
                    : "Wähle Fotos aus deiner Galerie aus"
                  }
                </p>
              </div>
            </div>
          </motion.div>

          {/* Camera */}
          <motion.div
            whileHover={{ scale: 1.03, y: -2 }}
            whileTap={{ scale: 0.98 }}
            onClick={handleCameraClick}
            className={`group bg-gradient-to-r ${
              restriction.videosAllowed && !restriction.imagesAllowed 
                ? "from-blue-500/20 to-indigo-500/20 border-blue-300/30"
                : restriction.imagesAllowed && !restriction.videosAllowed
                ? "from-amber-500/20 to-orange-500/20 border-amber-300/30"
                : "from-blue-500/20 to-teal-500/20 border-blue-300/30"
            } backdrop-blur-md p-4 sm:p-6 rounded-2xl shadow-lg border-2 cursor-pointer`}
          >
            <div className="flex items-center space-x-4">
              <motion.div
                className={`w-16 h-16 sm:w-20 sm:h-20 bg-gradient-to-br ${
                  restriction.videosAllowed && !restriction.imagesAllowed 
                    ? "from-blue-500 to-indigo-600"
                    : restriction.imagesAllowed && !restriction.videosAllowed
                    ? "from-amber-500 to-orange-600"
                    : "from-blue-500 to-teal-600"
                } rounded-full flex items-center justify-center border-2 border-white/40 shadow-lg group-hover:shadow-xl transition-all duration-300`}
                whileHover={{ scale: 1.1, rotate: -5 }}
                transition={{ duration: 0.3 }}
              >
                {restriction.imagesAllowed && !restriction.videosAllowed ? (
                  <HiCamera className="text-3xl sm:text-4xl text-white drop-shadow-lg" />
                ) : (
                  <HiVideoCamera className="text-3xl sm:text-4xl text-white drop-shadow-lg" />
                )}
              </motion.div>
              <div>
                <h3 className="text-base sm:text-lg font-bold text-white mb-1">
                  {restriction.videosAllowed && restriction.imagesAllowed 
                    ? "Foto/Video aufnehmen"
                    : restriction.videosAllowed 
                    ? "Video aufnehmen"
                    : "Foto aufnehmen"
                  }
                </h3>
                <p className="text-white/90 text-sm">
                  {restriction.videosAllowed && restriction.imagesAllowed 
                    ? "Mache ein neues Foto oder Video mit deiner Kamera"
                    : restriction.videosAllowed 
                    ? "Nimm ein neues Video mit deiner Kamera auf"
                    : "Mache ein neues Foto mit deiner Kamera"
                  }
                </p>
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
              {restriction.videosAllowed && restriction.imagesAllowed 
                ? `Ausgewählte Fotos und Videos (${selectedFiles.length})`
                : restriction.videosAllowed 
                ? `Ausgewählte Videos (${selectedFiles.length})`
                : `Ausgewählte Fotos (${selectedFiles.length})`
              }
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
              {isUploading 
                ? "Wird hochgeladen..." 
                : restriction.videosAllowed && restriction.imagesAllowed 
                  ? "Fotos und Videos hochladen"
                  : restriction.videosAllowed 
                  ? "Videos hochladen"
                  : "Fotos hochladen"
              }
            </motion.button>
          </motion.div>
        )}

        {/* Hidden Inputs - Accept types based on template restrictions */}
        <input
          type="file"
          accept={restriction.acceptTypes}
          multiple
          ref={fileInputRef}
          onChange={handleFileChange}
          style={{ display: "none" }}
        />
        <input
          type="file"
          accept={restriction.acceptTypes}
          capture="environment"
          ref={cameraInputRef}
          onChange={handleCameraCapture}
          style={{ display: "none" }}
        />
      </div>

      {/* Notifications */}
      <AnimatePresence>
        {notification.type && (
          <motion.div
            initial={{ opacity: 0, y: -50 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -50 }}
            className="fixed top-4 left-1/2 transform -translate-x-1/2 z-50 max-w-md w-full mx-4"
          >
            <div
              className={`flex items-center space-x-3 px-6 py-4 rounded-xl shadow-lg backdrop-blur-sm border ${
                notification.type === "success"
                  ? "bg-green-500/90 border-green-400"
                  : "bg-red-500/90 border-red-400"
              } text-white`}
            >
              {notification.type === "success" ? (
                <HiCheckCircle className="text-xl flex-shrink-0" />
              ) : (
                <HiExclamationCircle className="text-xl flex-shrink-0" />
              )}
              <span className="font-medium">{notification.message}</span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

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
              {restriction.videosAllowed && restriction.imagesAllowed 
                ? "Fotos und Videos erfolgreich hochgeladen!"
                : restriction.videosAllowed 
                ? "Videos erfolgreich hochgeladen!"
                : "Fotos erfolgreich hochgeladen!"
              }
            </span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Fixed Bottom Counter Bar */}
      <AnimatePresence>
        {selectedFiles.length > 0 && (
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
                <div className="w-10 h-10 sm:w-12 sm:h-12 bg-gradient-to-br from-amber-500 to-orange-600 rounded-full flex items-center justify-center shadow-lg">
                  <span className="text-white font-bold text-lg sm:text-xl">{selectedFiles.length}</span>
                </div>
                <div className="text-white">
                  <p className="font-semibold text-sm sm:text-base">
                    {restriction.videosAllowed && restriction.imagesAllowed 
                      ? `${selectedFiles.length} ${selectedFiles.length === 1 ? "Datei" : "Dateien"} ausgewählt`
                      : restriction.videosAllowed 
                      ? `${selectedFiles.length} ${selectedFiles.length === 1 ? "Video" : "Videos"} ausgewählt`
                      : `${selectedFiles.length} ${selectedFiles.length === 1 ? "Foto" : "Fotos"} ausgewählt`
                    }
                  </p>
                  <p className="text-white/70 text-xs sm:text-sm">
                    Bereit zum Hochladen
                  </p>
                </div>
              </div>

              {/* Upload Button */}
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={handleUpload}
                disabled={isUploading}
                className="flex items-center space-x-2 px-5 py-3 sm:px-6 sm:py-3 bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 disabled:from-amber-400 disabled:to-orange-400 text-white font-semibold rounded-xl shadow-lg transition-all duration-200"
              >
                {isUploading ? (
                  <>
                    <div className="animate-spin rounded-full h-5 w-5 border-2 border-white border-t-transparent"></div>
                    <span className="hidden sm:inline">Lädt...</span>
                  </>
                ) : (
                  <>
                    <HiCheckCircle className="text-xl" />
                    <span className="hidden sm:inline">Hochladen</span>
                  </>
                )}
              </motion.button>
            </div>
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
