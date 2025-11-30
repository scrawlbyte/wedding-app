"use client";
import { useState, useEffect, Suspense, useRef } from "react";
import { useSearchParams } from "next/navigation";
import { withLayout } from "../../components/withLayout";
import { motion, AnimatePresence } from "framer-motion";
import {
  HiPhotograph,
  HiCollection,
  HiSparkles,
  HiDownload,
  HiExternalLink,
  HiCheckCircle,
  HiExclamationCircle,
  HiX,
  HiMusicNote,
} from "react-icons/hi";
import Image from "next/image";
import MusicPicker, { JamendoTrack } from "../../components/MusicPicker";

type GalleryMedia = {
  _id: string;
  imagePath: string;
  mediaPath?: string;
  mediaType?: "image" | "video";
  userId?: string;
  templateId?: string;
  createdAt?: string;
};

function CreateVideoContent() {
  const [activeTab, setActiveTab] = useState<"album" | "stock">("album");
  const [allImages, setAllImages] = useState<GalleryMedia[]>([]);
  const [selectedImages, setSelectedImages] = useState<Set<string>>(new Set());
  const [loading, setLoading] = useState(true);
  const [rendering, setRendering] = useState(false);
  const [videoUrl, setVideoUrl] = useState<string | null>(null);
  const [aspectRatio, setAspectRatio] = useState<"16:9" | "9:16">("16:9");
  const [selectedType, setSelectedType] = useState<"all" | "image" | "video">(
    "all"
  );
  const [notification, setNotification] = useState<{
    type: "success" | "error" | null;
    message: string;
  }>({ type: null, message: "" });
  const [renderingProgress, setRenderingProgress] = useState<string>("");
  const [selectedMusic, setSelectedMusic] = useState<JamendoTrack | null>(null);
  const [showMusicPicker, setShowMusicPicker] = useState(false);
  const [musicTrimStart, setMusicTrimStart] = useState<number>(0);
  const [musicTrimEnd, setMusicTrimEnd] = useState<number>(0);
  const [deleteConfirm, setDeleteConfirm] = useState<{ show: boolean; mediaId: string | number | null }>({
    show: false,
    mediaId: null,
  });

  const videoRef = useRef<HTMLDivElement>(null);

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
  // Ensure only current user's media is shown (user-specific gallery)
  const userMedia = allImages.filter((img) => {
    // If userId is available, filter by it to ensure user-specific media only
    if (userId && img.userId) {
      return String(img.userId) === String(userId);
    }
    // If no userId filter available, show all (API already filters by userId)
    return true;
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

  const scrollToVideo = () =>
    videoRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });


  const downloadVideo = async () => {
    if (!videoUrl) return;
    try {
      const response = await fetch(videoUrl);
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `wedding-video-${templateId}-${Date.now()}.mp4`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
    } catch (error) {
      console.error("Download failed:", error);
      showNotification("error", "Download failed. Please try again.");
    }
  };

  const previewInNewTab = () => {
    if (!videoUrl) return;
    window.open(videoUrl, "_blank");
  };

  // Toggle image selection
  const toggleImageSelection = (imageId: string) => {
    setSelectedImages((prev) => {
      const newSet = new Set(prev);
      if (newSet.has(imageId)) {
        newSet.delete(imageId);
      } else {
        newSet.add(imageId);
      }
      return newSet;
    });
  };

  // Select all images in current tab
  const selectAllImages = () => {
    const newSet = new Set(selectedImages);
    displayedImages.forEach((img) => newSet.add(img._id));
    setSelectedImages(newSet);
    showNotification("success", `${displayedImages.length} Fotos ausgewählt`);
  };

  // Deselect all images in current tab
  const deselectAllImages = () => {
    const newSet = new Set(selectedImages);
    displayedImages.forEach((img) => newSet.delete(img._id));
    setSelectedImages(newSet);
    showNotification("success", "Alle Fotos abgewählt");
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

        // Also remove from selected
        setSelectedImages((prev) => {
          const newSet = new Set(prev);
          newSet.delete(String(deleteConfirm.mediaId));
          return newSet;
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
  useEffect(() => {
    const fetchMedia = async () => {
      if (!userId) {
        setLoading(false);
        return;
      }
      try {
        setLoading(true);
        
        // Fetch from two sources:
        // 1. Template-specific media (for "Neue Uploads" tab)
        // 2. Personal gallery media (for "Galerie" tab - album uploads)
        const [templateRes, personalRes] = await Promise.all([
          fetch(`/api/gallery/${templateId}/${userId}`),
          fetch(`/api/gallery/personal/${userId}`)
        ]);
        
        const templateData = await templateRes.json();
        const personalData = await personalRes.json();
        
        const templateImages = (templateData.images || []).map((img: any) => ({
          ...img,
          templateId: templateId, // Mark as templateId media
        }));
        const personalImages = (personalData.images || []).map((img: any) => ({
          ...img,
          templateId: "personal", // Mark as personal media
        }));
        
        // Combine both sources for allImages
        // For "Neue Uploads": use templateId media
        // For "Galerie": use personal media
        setAllImages([...templateImages, ...personalImages]);
        
        // Auto-select recent photos from templateId media by default
        const now = new Date();
        const oneDayAgo = new Date(now.getTime() - 24 * 60 * 60 * 1000);
        const recentPhotoIds = templateImages
          .filter((img: GalleryMedia) => {
            if (!img.createdAt) return false;
            const photoDate = new Date(img.createdAt);
            return photoDate >= oneDayAgo;
          })
          .map((img: GalleryMedia) => img._id);
        setSelectedImages(new Set(recentPhotoIds));
      } catch (err) {
        console.error("Error fetching images:", err);
        showNotification("error", "Fehler beim Laden der Bilder");
      } finally {
        setLoading(false);
      }
    };
    fetchMedia();
  }, [templateId, userId]);

  // Format seconds to mm:ss
  const formatTime = (seconds: number): string => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const handleMusicSelect = (track: JamendoTrack) => {
    setSelectedMusic(track);
    setMusicTrimStart(0);
    setMusicTrimEnd(track.duration || 30); // Set to full track duration
    setShowMusicPicker(false);
    showNotification("success", `Musik ausgewählt: ${track.name} von ${track.artist_name}`);
  };

  const handleCreateVideo = async () => {
    if (selectedImages.size === 0) {
      showNotification("error", "Bitte wählen Sie mindestens ein Foto aus");
      return;
    }

    try {
      setRendering(true);
      setVideoUrl(null);
      setRenderingProgress("Preparing video creation...");

      // Get only selected images from current user's media
      const selectedImageObjects = userMedia.filter((img) =>
        selectedImages.has(img._id)
      );
      
      // Map to proper format for API (backwards compatible: check if mediaType exists)
      const files = selectedImageObjects.map((img: any) => ({
        mediaPath: img.imagePath || img.mediaPath,
        mediaType: img.mediaType || "image", // Default to image for backwards compatibility
      }));

      setRenderingProgress("Sending request to video service...");
      const res = await fetch("/api/create-video", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          files,
          templateId,
          ratio: aspectRatio,
          userId,
          musicUrl: selectedMusic?.audio || selectedMusic?.audiodownload || null,
          musicTrimStart: musicTrimStart,
          musicTrimEnd: musicTrimEnd,
        }),
      });

      const data = await res.json();
      if (!data.success)
        throw new Error(data.message || "Error creating video");

      const renderId = data.data?.response?.id;
      if (!renderId) throw new Error("No renderId returned from Shotstack");

      setRenderingProgress("Video is being rendered...");
      let status = "queued";
      let url = null;
      let attempts = 0;
      const maxAttempts = 60;

      while (
        status !== "done" &&
        status !== "failed" &&
        attempts < maxAttempts
      ) {
        setRenderingProgress(
          `Rendering in progress... (${attempts + 1}/${maxAttempts})`
        );
        const check = await fetch("/api/render-status", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ renderId }),
        });
        const result = await check.json();
        status = result.status;
        url = result.url;

        if (status === "done") {
          // Update video render with the URL
          await fetch(`/api/video-history/${renderId}`, {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ videoUrl: url, status: "done" }),
          });

          setVideoUrl(url);
          setRenderingProgress("Video rendering completed!");
          showNotification(
            "success",
            "Video erfolgreich erstellt! Bitte sehen Sie sich die Vorschau unten an."
          );
          setTimeout(() => scrollToVideo(), 1000);
          break;
        } else if (status === "failed") {
          // Update video render with failed status
          await fetch(`/api/video-history/${renderId}`, {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ status: "failed" }),
          });
          throw new Error("Video-Rendering fehlgeschlagen");
        }

        attempts++;
        await new Promise((r) => setTimeout(r, 5000));
      }

      if (attempts >= maxAttempts)
        throw new Error("Video rendering timeout. Please try again.");
    } catch (err: any) {
      console.error("Video creation error:", err);
      showNotification("error", err.message || "Video creation failed.");
      setRenderingProgress("");
    } finally {
      setRendering(false);
    }
  };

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
            Album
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

          {/* Selection Controls */}
          {displayedImages.length > 0 && (
            <div className="flex items-center gap-4 flex-wrap justify-center">
              <div className="bg-white/10 backdrop-blur-sm px-4 py-2 rounded-full border border-white/20">
                <span className="text-white font-semibold">
                  {selectedImages.size} von {userMedia.length} Fotos/Videos ausgewählt
                </span>
              </div>
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={selectAllImages}
                className="px-4 py-2 bg-white/10 hover:bg-white/20 text-white rounded-lg border border-white/20 transition-colors text-sm font-medium"
              >
                Alle auswählen in {activeTab === "album" ? "Neue Uploads" : "Galerie"}
              </motion.button>
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={deselectAllImages}
                className="px-4 py-2 bg-white/10 hover:bg-white/20 text-white rounded-lg border border-white/20 transition-colors text-sm font-medium"
              >
                Alle abwählen
              </motion.button>
            </div>
          )}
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
                  {displayedImages.map((img, index) => {
                    const isSelected = selectedImages.has(img._id);
                    return (
                      <motion.div
                        key={img._id}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.8 }}
                        transition={{ duration: 0.6, delay: index * 0.05 }}
                        className="relative rounded-xl overflow-hidden shadow-lg group cursor-pointer"
                        onClick={() => toggleImageSelection(img._id)}
                      >
                        {(img.mediaType === "video" || (!img.mediaType && img.imagePath?.includes("video"))) ? (
                          <video
                            src={img.mediaPath || img.imagePath}
                            className={`w-full h-48 object-cover transition duration-300 ${
                              isSelected ? "scale-95" : "group-hover:scale-110"
                            }`}
                            muted
                          />
                        ) : (
                          <Image
                            src={img.mediaPath || img.imagePath}
                            alt={`gallery-${(img.mediaPath || img.imagePath).split("/").pop()}`}
                            width={300}
                            height={192}
                            className={`w-full h-48 object-cover transition duration-300 ${
                              isSelected ? "scale-95" : "group-hover:scale-110"
                            }`}
                          />
                        )}

                        {/* Selection Checkbox */}
                        <div className="absolute top-2 left-2 z-20">
                          <motion.div
                            whileHover={{ scale: 1.1 }}
                            whileTap={{ scale: 0.9 }}
                            className={`w-8 h-8 rounded-lg flex items-center justify-center border-2 transition-all ${
                              isSelected
                                ? "bg-amber-500 border-amber-500"
                                : "bg-white/20 backdrop-blur-sm border-white/40 hover:bg-white/30"
                            }`}
                          >
                            {isSelected && (
                              <HiCheckCircle className="text-white text-xl" />
                            )}
                          </motion.div>
                        </div>

                        {/* Remove Button */}
                        <motion.button
                          whileHover={{ scale: 1.1 }}
                          whileTap={{ scale: 0.9 }}
                          onClick={(e) => {
                            e.stopPropagation();
                            handleDeleteClick(img._id);
                          }}
                          className="absolute top-2 right-2 bg-red-500/80 hover:bg-red-600 text-white rounded-full p-2 shadow-lg backdrop-blur-sm border border-red-400/50 transition-all duration-200 opacity-0 group-hover:opacity-100 z-20"
                          title="Remove image from gallery"
                        >
                          <HiX className="text-lg font-bold" />
                        </motion.button>

                        {/* Selection Overlay */}
                        <div
                          className={`absolute inset-0 transition-all duration-300 rounded-xl ${
                            isSelected
                              ? "border-4 border-amber-500"
                              : "bg-black/20 opacity-0 group-hover:opacity-100"
                          }`}
                        />
                      </motion.div>
                    );
                  })}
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

        <div className="mt-10 flex flex-col items-center space-y-5">
          {/* Aspect Ratio Selection */}
          <div className="flex space-x-4">
            {["16:9", "9:16"].map((ratio) => (
              <motion.button
                key={ratio}
                whileHover={{ scale: 1.05 }}
                onClick={() => setAspectRatio(ratio as "16:9" | "9:16")}
                className={`px-6 py-2 rounded-xl font-semibold text-sm shadow-md ${
                  aspectRatio === ratio
                    ? "bg-gradient-to-r from-amber-500 to-orange-500 text-white"
                    : "bg-white/20 text-white/70 hover:bg-white/30"
                }`}
              >
                {ratio}
              </motion.button>
            ))}
          </div>

          {/* Music Selection Section */}
          <div className="w-full max-w-2xl">
            {selectedMusic ? (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-white/10 backdrop-blur-sm rounded-xl p-5 border border-white/20"
              >
                <div className="flex items-center gap-3 mb-3">
                  <HiMusicNote className="text-2xl text-amber-400" />
                  <div className="flex-1">
                    <p className="text-white font-semibold">{selectedMusic.name}</p>
                    <p className="text-white/70 text-sm">{selectedMusic.artist_name}</p>
                  </div>
                  <button
                    onClick={() => setShowMusicPicker(true)}
                    className="px-3 py-1 bg-white/20 hover:bg-white/30 text-white text-sm rounded-lg transition-colors"
                  >
                    Ändern
                  </button>
                </div>
                <audio src={selectedMusic.audio} controls className="w-full mb-4" />

                {/* Music Trim Controls */}
                <div className="space-y-4 mt-4 pt-4 border-t border-white/20">
                  <div>
                    <label className="text-white text-sm font-medium mb-2 block">
                      🎵 Musik zuschneiden
                    </label>
                    <p className="text-white/60 text-xs mb-3">
                      Wählen Sie den Teil des Liedes, der im Video verwendet werden soll
                    </p>
                  </div>

                  {/* Start Time */}
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <label className="text-white/80 text-sm">Startzeit</label>
                      <span className="text-white/60 text-sm font-mono">{formatTime(musicTrimStart)}</span>
                    </div>
                    <input
                      type="range"
                      min="0"
                      max={selectedMusic.duration || 30}
                      step="1"
                      value={musicTrimStart}
                      onChange={(e) => {
                        const value = Number(e.target.value);
                        if (value < musicTrimEnd) {
                          setMusicTrimStart(value);
                        }
                      }}
                      className="w-full h-2 bg-white/20 rounded-lg appearance-none cursor-pointer accent-amber-500"
                    />
                  </div>

                  {/* End Time */}
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <label className="text-white/80 text-sm">Endzeit</label>
                      <span className="text-white/60 text-sm font-mono">{formatTime(musicTrimEnd)}</span>
                    </div>
                    <input
                      type="range"
                      min="0"
                      max={selectedMusic.duration || 30}
                      step="1"
                      value={musicTrimEnd}
                      onChange={(e) => {
                        const value = Number(e.target.value);
                        if (value > musicTrimStart) {
                          setMusicTrimEnd(value);
                        }
                      }}
                      className="w-full h-2 bg-white/20 rounded-lg appearance-none cursor-pointer accent-amber-500"
                    />
                  </div>

                  {/* Visual Timeline */}
                  <div className="relative h-8 bg-white/10 rounded-lg overflow-hidden">
                    <div className="absolute inset-0 flex items-center px-2">
                      <span className="text-white/40 text-xs font-mono">0:00</span>
                      <span className="ml-auto text-white/40 text-xs font-mono">
                        {formatTime(selectedMusic.duration)}
                      </span>
                    </div>
                    <div
                      className="absolute top-0 bottom-0 bg-gradient-to-r from-amber-400 to-orange-400 opacity-70"
                      style={{
                        left: `${(musicTrimStart / (selectedMusic.duration || 30)) * 100}%`,
                        width: `${((musicTrimEnd - musicTrimStart) / (selectedMusic.duration || 30)) * 100}%`,
                      }}
                    />
                  </div>

                  {/* Duration Display */}
                  <div className="bg-white/10 rounded-lg p-3 flex items-center justify-between">
                    <span className="text-white/80 text-sm">Ausgewählte Dauer:</span>
                    <span className="text-white font-semibold font-mono">
                      {formatTime(musicTrimStart)} - {formatTime(musicTrimEnd)} ({formatTime(musicTrimEnd - musicTrimStart)})
                    </span>
                  </div>
                </div>
              </motion.div>
            ) : (
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => setShowMusicPicker(true)}
                className="w-full flex items-center justify-center space-x-2 px-6 py-3 bg-white/10 backdrop-blur-sm hover:bg-white/20 text-white rounded-xl border border-white/20 transition-all"
              >
                <HiMusicNote className="text-xl" />
                <span>Hintergrundmusik hinzufügen (Optional)</span>
              </motion.button>
            )}
          </div>

          <button
            onClick={handleCreateVideo}
            disabled={rendering || selectedImages.size === 0}
            className={`px-8 py-4 bg-gradient-to-r from-amber-500 to-orange-500 text-white rounded-xl shadow-lg transition-all font-semibold text-lg ${
              rendering || selectedImages.size === 0
                ? "opacity-50 cursor-not-allowed"
                : "hover:scale-105 hover:shadow-xl"
            }`}
          >
            {rendering ? (
              <div className="flex items-center space-x-3">
                <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                <span>Generiere Video...</span>
              </div>
            ) : (
              `Generiere Video (${selectedImages.size} ${selectedImages.size === 1 ? "Foto" : "Fotos"})`
            )}
          </button>

          {/* Rendering Progress */}
          {rendering && renderingProgress && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="text-center"
            >
              <p className="text-white/80 text-sm mb-2">{renderingProgress}</p>
              <div className="w-64 bg-white/20 rounded-full h-2">
                <motion.div
                  className="bg-gradient-to-r from-amber-400 to-orange-400 h-2 rounded-full"
                  initial={{ width: "0%" }}
                  animate={{ width: "100%" }}
                  transition={{ duration: 30, ease: "linear" }}
                />
              </div>
            </motion.div>
          )}
        </div>

        {/* Video Preview */}
        {videoUrl && (
          <motion.div
            ref={videoRef}
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="mt-12 w-full max-w-4xl"
          >
            <div className="text-center mb-6">
              <h2 className="text-2xl sm:text-3xl font-bold text-white mb-2 drop-shadow-lg">
                Ihr Hochzeitsvideo
              </h2>
              <p className="text-white/80 text-lg">
                Ihr Video wurde erfolgreich erstellt!
              </p>
            </div>

            <div className="bg-white/10 backdrop-blur-sm rounded-2xl p-6 border border-white/20">
              <video
                controls
                className="w-full rounded-xl shadow-2xl mb-6"
                poster=""
              >
                <source src={videoUrl} type="video/mp4" />
                Your browser does not support the video tag.
              </video>

              {/* Video Actions */}
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={previewInNewTab}
                  className="flex items-center justify-center space-x-2 px-6 py-3 bg-blue-500 hover:bg-blue-600 text-white rounded-xl font-semibold transition-colors shadow-lg"
                >
                  <HiExternalLink className="text-lg" />
                  <span>Vorschau in neuem Tab</span>
                </motion.button>

                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={downloadVideo}
                  className="flex items-center justify-center space-x-2 px-6 py-3 bg-green-500 hover:bg-green-600 text-white rounded-xl font-semibold transition-colors shadow-lg"
                >
                  <HiDownload className="text-lg" />
                  <span>Video herunterladen</span>
                </motion.button>
              </div>
            </div>
          </motion.div>
        )}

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

      {/* Music Picker Modal */}
      <AnimatePresence>
        {showMusicPicker && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm"
            onClick={() => setShowMusicPicker(false)}
          >
            <motion.div
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, y: 20 }}
              className="bg-gradient-to-br from-amber-50 to-orange-50 rounded-2xl shadow-2xl w-full max-w-6xl max-h-[90vh] overflow-hidden"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Modal Header */}
              <div className="flex items-center justify-between p-6 border-b border-amber-200 bg-white/50 backdrop-blur-sm">
                <div className="flex items-center gap-3">
                  <HiMusicNote className="text-3xl text-amber-600" />
                  <div>
                    <h2 className="text-2xl font-bold text-gray-800">
                      Hintergrundmusik auswählen
                    </h2>
                    <p className="text-sm text-gray-600">
                      Wählen Sie einen Titel aus unserer lizenzfreien Bibliothek
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => setShowMusicPicker(false)}
                  className="p-2 hover:bg-gray-200 rounded-lg transition-colors"
                >
                  <HiX className="text-2xl text-gray-600" />
                </button>
              </div>

              {/* Modal Content */}
              <div className="p-6 overflow-y-auto max-h-[calc(90vh-120px)]">
                <MusicPicker onPick={handleMusicSelect} defaultTab="featured" />
              </div>
            </motion.div>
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
