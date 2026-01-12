"use client";
import { useState, useEffect, Suspense, useRef } from "react";
import { useSearchParams } from "next/navigation";
import { withLayout } from "../../components/withLayout";
import { motion, AnimatePresence } from "framer-motion";
import {
  HiPhotograph,
  HiCollection,
  HiSparkles,
  HiCheckCircle,
  HiExclamationCircle,
  HiX,
  HiUpload,
  HiMail,
  HiPlay,
} from "react-icons/hi";
import Image from "next/image";

type GalleryMedia = {
  _id: string;
  imagePath: string;
  mediaPath?: string;
  thumbnailPath?: string;  // Optimized thumbnail for fast loading
  mediaType?: "image" | "video";
  userId?: string;
  templateId?: string;
  createdAt?: string;
};

function CreateVideoContent() {
  const [activeTab, setActiveTab] = useState<"album" | "stock">("album");
  const [allImages, setAllImages] = useState<GalleryMedia[]>([]);
  const [loading, setLoading] = useState(true);
  const [notification, setNotification] = useState<{
    type: "success" | "error" | null;
    message: string;
  }>({ type: null, message: "" });
  const [deleteConfirm, setDeleteConfirm] = useState<{ show: boolean; mediaId: string | number | null }>({
    show: false,
    mediaId: null,
  });
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const [isUploading, setIsUploading] = useState(false);
  const [showSuccess, setShowSuccess] = useState(true); // Show by default

  const fileInputRef = useRef<HTMLInputElement>(null);

  const searchParams = useSearchParams();
  // Use "personal" as default for personal uploads (matches album page)
  // For shared albums, templateId will be the inviteId
  const templateId = searchParams.get("templateId") || localStorage.getItem("templateId") || "personal";
  const userId = searchParams.get("userId") || localStorage.getItem("userId") || "";

  // Store in localStorage for consistency with album page
  useEffect(() => {
    if (templateId) localStorage.setItem("templateId", templateId);
    if (userId) localStorage.setItem("userId", userId);
  }, [templateId, userId]);

  // Filter images based on active tab and session
  // PRIVACY: Ensure ONLY current user's media is shown (guests can only see their own uploads)
  const userMedia = allImages.filter((img) => {
    // Strict filtering: Only show media where userId matches current user
    if (!userId) return false; // Don't show anything if no userId
    if (!img.userId) return false; // Don't show media without userId
    return String(img.userId) === String(userId); // Strict match
  });

  // Separate templateId media and personal media
  const templateIdMedia = userMedia.filter((img) => 
    img.templateId && img.templateId !== "personal"
  );
  const personalMedia = userMedia.filter((img) => 
    img.templateId === "personal"
  );

  // Consider photos from last 24 hours as "recent upload"
  const now = new Date();
  const oneDayAgo = new Date(now.getTime() - 24 * 60 * 60 * 1000);
  
  // "Neue Uploads" - shows templateId media from last 24 hours
  const recentPhotos = templateIdMedia.filter((img) => {
    if (!img.createdAt) return false;
    // Handle both string and Date objects
    const photoDate = new Date(img.createdAt);
    // Check if date is valid
    if (isNaN(photoDate.getTime())) return false;
    return photoDate >= oneDayAgo;
  });
  
  // "Galerie" - shows ALL personal media (uploaded from album page)
  const libraryPhotos = personalMedia;
  
  const displayedImages = activeTab === "album" ? recentPhotos : libraryPhotos;

  // Notification handler
  const showNotification = (type: "success" | "error", message: string) => {
    setNotification({ type, message });
    setTimeout(() => setNotification({ type: null, message: "" }), 5000);
  };

  const handleGalleryClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    if (!event.target.files?.length) return;
    const files = Array.from(event.target.files);
    setSelectedFiles((prev) => [...prev, ...files]);
  };

  const removeFile = (index: number) => {
    setSelectedFiles((prev) => prev.filter((_, i) => i !== index));
  };

  const handleUpload = async () => {
    if (!selectedFiles.length) return;
    if (!userId) {
      showNotification("error", "Benutzer-ID nicht gefunden. Bitte melden Sie sich erneut an.");
      return;
    }

    setIsUploading(true);

    try {
      const formData = new FormData();
      selectedFiles.forEach((file) => formData.append("files", file));

      // Use templateId or "personal" as fallback
      const templateIdForUpload = templateId || "personal";

      const res = await fetch(`/api/gallery/${templateIdForUpload}/${userId}`, {
        method: "POST",
        body: formData,
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Upload fehlgeschlagen");

      setSelectedFiles([]);
      setShowSuccess(false); // Hide success message when new upload happens
      showNotification("success", "Medien erfolgreich hochgeladen!");
      
      // Refresh media
      const fetchMedia = async () => {
        try {
          const [templateRes, personalRes] = await Promise.all([
            fetch(`/api/gallery/${templateId}/${userId}`),
            fetch(`/api/gallery/personal/${userId}`)
          ]);
          
          const templateData = await templateRes.json();
          const personalData = await personalRes.json();
          
          const templateImages = (templateData.images || []).map((img: any) => ({
            ...img,
            templateId: templateId,
          }));
          const personalImages = (personalData.images || []).map((img: any) => ({
            ...img,
            templateId: "personal",
          }));
          
          setAllImages([...templateImages, ...personalImages]);
        } catch (err) {
          console.error("Error refreshing media:", err);
        }
      };
      fetchMedia();
    } catch (err: any) {
      console.error("Upload error:", err);
      showNotification("error", err.message || "Etwas ist beim Hochladen schief gelaufen.");
    } finally {
      setIsUploading(false);
    }
  };




  // Handle delete click - show confirmation
  const handleDeleteClick = (imageId: string | number) => {
    setDeleteConfirm({ show: true, mediaId: imageId });
  };

  // Confirm and delete image
  const confirmDelete = async () => {
    if (!deleteConfirm.mediaId) return;
    
    try {
      // Find the media to determine which templateId to use
      const mediaToRemove = allImages.find((img) => String(img._id) === String(deleteConfirm.mediaId));
      const mediaTemplateId = mediaToRemove?.templateId || "personal";
      
      const res = await fetch(`/api/gallery/${mediaTemplateId}/${userId}/${deleteConfirm.mediaId}`, {
        method: "DELETE",
      });
      const data = await res.json();
      
      if (data.success) {
        setAllImages((prevImages) => {
          const updated = prevImages.filter(
            (img) => String(img._id) !== String(deleteConfirm.mediaId)
          );
          return updated;
        });


        showNotification("success", "Foto/Video aus Galerie entfernt");
      } else {
        showNotification("error", data.message || "Fehler beim Entfernen");
      }
    } catch (err) {
      console.error("Error removing media:", err);
      showNotification("error", "Fehler beim Entfernen der Datei");
    } finally {
      setDeleteConfirm({ show: false, mediaId: null });
    }
  };

  // Cancel delete
  const cancelDelete = () => {
    setDeleteConfirm({ show: false, mediaId: null });
  };

  // Fetch images from API
  // PRIVACY: Each guest can ONLY see their own uploaded media, not other guests' media
  useEffect(() => {
    const fetchMedia = async () => {
      if (!userId) {
        setLoading(false);
        return;
      }
      try {
        setLoading(true);
        
        // Fetch from two sources (both filtered by userId for privacy):
        // 1. Template-specific media (for "Neue Uploads" tab) - only current user's media
        // 2. Personal gallery media (for "Galerie" tab - album uploads) - only current user's media
        const [templateRes, personalRes] = await Promise.all([
          fetch(`/api/gallery/${templateId}/${userId}`),
          fetch(`/api/gallery/personal/${userId}`)
        ]);
        
        const templateData = await templateRes.json();
        const personalData = await personalRes.json();
        
        // Map and filter to ensure ONLY current user's media (privacy: guests can only see their own)
        const templateImages = (templateData.images || [])
          .filter((img: any) => String(img.userId) === String(userId)) // Extra safety filter
          .map((img: any) => ({
            ...img,
            templateId: templateId, // Mark as templateId media
          }));
        
        const personalImages = (personalData.images || [])
          .filter((img: any) => String(img.userId) === String(userId)) // Extra safety filter
          .map((img: any) => ({
            ...img,
            templateId: "personal", // Mark as personal media
          }));
        
        // Combine both sources for allImages
        // For "Neue Uploads": use templateId media
        // For "Galerie": use personal media
        // All media is already filtered by userId for privacy
        setAllImages([...templateImages, ...personalImages]);
        
      } catch (err) {
        console.error("Error fetching images:", err);
        showNotification("error", "Fehler beim Laden der Bilder");
      } finally {
        setLoading(false);
      }
    };
    fetchMedia();
  }, [templateId, userId]);


  return (
    <div className="w-full min-h-screen relative overflow-hidden">
      {/* Background */}
      <div
        className="absolute inset-0 bg-cover bg-center bg-no-repeat"
        style={{ backgroundImage: "url('/gallerybanner.png')" }}
      />
      <div className="absolute inset-0 bg-gradient-to-b from-black/50 via-black/20 to-black/70" />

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

      <div className="relative z-10 w-full min-h-screen flex flex-col items-center px-6 py-6">
        {/* Exit Button */}
        <motion.button
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5, delay: 0.2 }}
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.9 }}
          onClick={() => {
            // Try to close the window (works if opened via window.open())
            // If that fails, try to go back in history
            if (window.opener) {
              window.close();
            } else {
              // If window.close() doesn't work, try going back
              if (window.history.length > 1) {
                window.history.back();
              } else {
                // Last resort: redirect to a blank page or show message
                window.location.href = "about:blank";
              }
            }
          }}
          className="fixed top-4 right-4 sm:top-6 sm:right-6 z-50 w-12 h-12 bg-red-500/90 hover:bg-red-600 text-white rounded-full flex items-center justify-center shadow-lg backdrop-blur-sm border-2 border-red-400/50 transition-all duration-200"
          title="Fenster schließen"
        >
          <HiX className="text-2xl font-bold" />
        </motion.button>

        {/* Heading */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="text-center mb-10"
        >
          <h1
            className="text-4xl sm:text-5xl lg:text-6xl font-poiret font-bold text-white mb-6 drop-shadow-2xl"
            style={{ fontFamily: "'Poiret One', cursive" }}
          >
            Eure Galerie
          </h1>
          <p className="text-lg sm:text-xl text-white/90 max-w-3xl mx-auto leading-relaxed drop-shadow-lg">
            Entdeckt die schönsten Momente, gesammelt in eurem persönlichen
            Album. Der Kontoinhaber wird aus Ihren hochgeladenen Medien ein wunderschönes Video erstellen.
          </p>
        </motion.div>

        {/* Tabs */}
        <div className="flex flex-col items-center gap-4 mb-8">
          <div className="flex space-x-4">
            {[
              { key: "album", label: "Neue Uploads", icon: <HiSparkles />, count: recentPhotos.length, desc: "Letzte 24 Stunden" },
              { key: "stock", label: "Galerie", icon: <HiCollection />, count: libraryPhotos.length, desc: "Alle Fotos & Videos" },
            ].map((tab) => (
              <motion.button
                key={tab.key}
                onClick={() => setActiveTab(tab.key as "album" | "stock")}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className={`flex flex-col items-center px-6 py-3 rounded-xl font-semibold transition-all duration-300 shadow-md ${
                  activeTab === tab.key
                    ? "bg-gradient-to-r from-amber-500 to-orange-500 text-white shadow-lg"
                    : "bg-white/20 backdrop-blur-sm text-white/70 hover:bg-white/30"
                }`}
              >
                <div className="flex items-center space-x-2">
                  {tab.icon}
                  <span>{tab.label}</span>
                  <span className="bg-white/20 px-2 py-0.5 rounded-full text-sm">
                    {tab.count}
                  </span>
                </div>
                <span className="text-xs opacity-75 mt-1">{tab.desc}</span>
              </motion.button>
            ))}
          </div>

        </div>

        {/* Gallery */}
        <div className="w-full max-w-6xl">
          {loading ? (
            <div className="flex flex-col items-center space-y-4">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-amber-400"></div>
              <p className="text-center text-white/70">Bilder werden geladen...</p>
            </div>
          ) : displayedImages.length > 0 ? (
            <>
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.8 }}
                className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-6"
              >
                <AnimatePresence>
                  {displayedImages.map((img, index) => (
                    <motion.div
                      key={img._id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, scale: 0.8 }}
                      transition={{ duration: 0.6, delay: index * 0.05 }}
                      className="relative rounded-xl overflow-hidden shadow-lg group"
                    >
                      {(img.mediaType === "video" || (!img.mediaType && img.imagePath?.includes("video"))) ? (
                        // Use poster image for video thumbnail for faster loading
                        <div className="relative w-full h-48">
                          <Image
                            src={img.thumbnailPath || (img.mediaPath || img.imagePath).replace('/upload/', '/upload/w_400,h_400,c_fill,so_0/').replace(/\.[^.]+$/, '.jpg')}
                            alt="Video thumbnail"
                            width={300}
                            height={192}
                            className="w-full h-48 object-cover transition duration-300 group-hover:scale-110"
                          />
                          {/* Video play indicator */}
                          <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                            <div className="w-12 h-12 bg-black/50 rounded-full flex items-center justify-center">
                              <HiPlay className="text-white text-xl ml-0.5" />
                            </div>
                          </div>
                        </div>
                      ) : (
                        <Image
                          src={img.thumbnailPath || (img.mediaPath || img.imagePath).replace('/upload/', '/upload/w_400,h_400,c_fill,q_auto:low,f_auto/')}
                          alt={`gallery-${(img.mediaPath || img.imagePath).split("/").pop()}`}
                          width={300}
                          height={192}
                          className="w-full h-48 object-cover transition duration-300 group-hover:scale-110"
                          loading="lazy"
                        />
                      )}

                      {/* Remove Button */}
                      <motion.button
                        whileHover={{ scale: 1.1 }}
                        whileTap={{ scale: 0.9 }}
                        onClick={() => handleDeleteClick(img._id)}
                        className="absolute top-2 right-2 bg-red-500/80 hover:bg-red-600 text-white rounded-full p-2 shadow-lg backdrop-blur-sm border border-red-400/50 transition-all duration-200 opacity-0 group-hover:opacity-100 z-20"
                        title="Remove image from gallery"
                      >
                        <HiX className="text-lg font-bold" />
                      </motion.button>

                      {/* Hover Overlay */}
                      <div className="absolute inset-0 bg-black/20 opacity-0 group-hover:opacity-100 transition-opacity duration-300 rounded-xl" />
                    </motion.div>
                  ))}
                </AnimatePresence>
              </motion.div>
            </>
          ) : (
            <div className="text-center text-white/70 py-12">
              {activeTab === "album" ? (
                <div>
                  <HiSparkles className="text-5xl mx-auto mb-4 opacity-50" />
                  <p className="text-lg">Keine neuen Uploads</p>
                  <p className="text-sm mt-2">Fotos, die in den letzten 24 Stunden hochgeladen wurden, werden hier angezeigt</p>
                </div>
              ) : (
                <div>
                  <HiCollection className="text-5xl mx-auto mb-4 opacity-50" />
                  <p className="text-lg">Ihre Galerie ist leer</p>
                  <p className="text-sm mt-2">Alle Fotos und Videos werden hier angezeigt</p>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Upload Section */}
        <div className="mt-10 w-full max-w-2xl">
          <motion.button
            onClick={handleGalleryClick}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            className="group bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-white font-semibold text-xl px-12 py-5 rounded-2xl transition-all duration-300 shadow-lg hover:shadow-2xl flex items-center space-x-4 mx-auto mb-6 w-full justify-center"
          >
            <HiUpload className="text-2xl group-hover:rotate-12 transition-transform duration-300" />
            <span>Fotos und Videos hochladen</span>
            <HiPhotograph className="text-2xl group-hover:scale-110 transition-transform duration-300" />
          </motion.button>

          <input
            ref={fileInputRef}
            type="file"
            multiple
            accept="image/*,video/*"
            onChange={handleFileChange}
            className="hidden"
          />

          {/* Selected Files Preview */}
          {selectedFiles.length > 0 && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-white/10 backdrop-blur-sm rounded-2xl p-6 mb-4"
            >
              <h3 className="text-white font-semibold mb-4">
                Ausgewählte Dateien ({selectedFiles.length})
              </h3>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-4">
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
                          className="w-full h-full object-cover rounded-lg"
                        />
                      )}
                    </div>
                    <button
                      onClick={() => removeFile(index)}
                      className="absolute -top-2 -right-2 w-6 h-6 bg-red-500 text-white rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                    >
                      <HiX className="text-sm" />
                    </button>
                  </motion.div>
                ))}
              </div>
              <motion.button
                onClick={handleUpload}
                disabled={isUploading}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                className="w-full py-3 bg-amber-500 hover:bg-amber-600 disabled:bg-amber-400 text-white font-semibold rounded-xl shadow-lg"
              >
                {isUploading ? "Wird hochgeladen..." : "Jetzt hochladen"}
              </motion.button>
            </motion.div>
          )}

          {/* Success Message */}
          {showSuccess && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="bg-gradient-to-r from-green-500/90 to-emerald-500/90 backdrop-blur-sm rounded-2xl p-8 border-2 border-green-400/50 shadow-2xl mb-6"
            >
              <div className="text-center">
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ type: "spring", stiffness: 200, damping: 15 }}
                  className="inline-flex items-center justify-center w-20 h-20 bg-white/20 rounded-full mb-4"
                >
                  <HiCheckCircle className="text-5xl text-white" />
                </motion.div>
                <h3 className="text-2xl font-bold text-white mb-3">
                  Erfolgreich hochgeladen! ✅
                </h3>
                <p className="text-white/90 text-lg mb-4 leading-relaxed">
                  Ihre Medien wurden erfolgreich hochgeladen.
                </p>
                <div className="bg-white/20 backdrop-blur-sm rounded-xl p-6 border border-white/30">
                  <div className="flex items-start space-x-3 mb-4">
                    <HiMail className="text-2xl text-white flex-shrink-0 mt-1" />
                    <div className="text-left">
                      <p className="text-white font-semibold mb-2">
                        Der Kontoinhaber wird Ihr Video erstellen
                      </p>
                      <p className="text-white/80 text-sm">
                        Bitte kontaktieren Sie den Kontoinhaber für weitere Informationen zu Ihrem Video.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </div>

        {/* Sparkle */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 1, delay: 1 }}
          className="absolute bottom-8 right-8 text-white/40"
        >
          <HiSparkles className="text-2xl animate-pulse" />
        </motion.div>
      </div>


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
                    {selectedFiles.length} {selectedFiles.length === 1 ? "Datei" : "Dateien"} ausgewählt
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
                    <HiUpload className="text-xl" />
                    <span className="hidden sm:inline">Hochladen</span>
                  </>
                )}
              </motion.button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Delete Confirmation Modal */}
      <AnimatePresence>
        {deleteConfirm.show && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4"
            onClick={cancelDelete}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-white rounded-2xl shadow-2xl max-w-sm w-full mx-4 p-6"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="text-center">
                <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <HiX className="text-red-600 text-3xl" />
                </div>
                <h3 className="text-xl font-bold text-gray-800 mb-2">
                  Medien löschen?
                </h3>
                <p className="text-gray-600 text-sm mb-6">
                  Möchten Sie dieses Foto/Video wirklich löschen? Diese Aktion kann nicht rückgängig gemacht werden.
                </p>
                <div className="flex space-x-3">
                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={cancelDelete}
                    className="flex-1 py-3 px-4 rounded-xl bg-gray-200 text-gray-700 font-semibold hover:bg-gray-300 transition-colors"
                  >
                    Abbrechen
                  </motion.button>
                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={confirmDelete}
                    className="flex-1 py-3 px-4 rounded-xl bg-red-500 text-white font-semibold hover:bg-red-600 transition-colors"
                  >
                    Löschen
                  </motion.button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function CreateVideo() {
  return (
    <Suspense
      fallback={
        <div className="w-full min-h-screen flex items-center justify-center">
          <div className="text-white text-xl">Loading...</div>
        </div>
      }
    >
      <CreateVideoContent />
    </Suspense>
  );
}

export default withLayout(CreateVideo);
