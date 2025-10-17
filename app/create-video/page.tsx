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
} from "react-icons/hi";
import Image from "next/image";

type GalleryMedia = {
  _id: string;
  mediaPath: string;
  mediaType: "image" | "video";
};

function CreateVideoContent() {
  const [activeTab, setActiveTab] = useState<"album" | "stock">("album");
  const [media, setMedia] = useState<GalleryMedia[]>([]);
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

  const videoRef = useRef<HTMLDivElement>(null);

  const searchParams = useSearchParams();
  const templateId = searchParams.get("templateId") || "defaultTemplate";
  const userId = searchParams.get("userId") || "";

  // Notifications
  const showNotification = (type: "success" | "error", message: string) => {
    setNotification({ type, message });
    setTimeout(() => setNotification({ type: null, message: "" }), 5000);
  };

  const scrollToVideo = () =>
    videoRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });

  const removeMedia = (mediaId: string | number) => {
    setMedia((prev) => prev.filter((m) => String(m._id) !== String(mediaId)));
    showNotification("success", "Item removed from gallery");
  };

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

  // Fetch media
  useEffect(() => {
    const fetchMedia = async () => {
      try {
        setLoading(true);
        const res = await fetch(`/api/gallery/${templateId}/${userId}`);
        const data = await res.json();
        setMedia(data.media || []);
      } catch (err) {
        console.error("Error fetching media:", err);
        showNotification("error", "Failed to load gallery");
      } finally {
        setLoading(false);
      }
    };
    fetchMedia();
  }, [templateId, userId]);

  const handleCreateVideo = async () => {
    try {
      setRendering(true);
      setVideoUrl(null);
      setRenderingProgress("Preparing video creation...");

      const selectedMedia = media.filter(
        (m) => selectedType === "all" || m.mediaType === selectedType
      );
      if (selectedMedia.length === 0) {
        showNotification(
          "error",
          `No ${
            selectedType === "all" ? "media" : selectedType + "s"
          } selected.`
        );
        setRendering(false);
        return;
      }

      const files = selectedMedia.map((m) => ({
        mediaPath: m.mediaPath,
        mediaType: m.mediaType,
      }));

      setRenderingProgress("Sending request to video service...");
      const res = await fetch("/api/create-video", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ files, templateId, ratio: aspectRatio, userId }),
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
          setVideoUrl(url);
          setRenderingProgress("Video rendering completed!");
          showNotification(
            "success",
            "Video successfully generated! Please preview below."
          );
          setTimeout(() => scrollToVideo(), 1000);
          break;
        } else if (status === "failed") {
          throw new Error("Video rendering failed");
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

  const filteredMedia = media.filter(
    (m) => selectedType === "all" || m.mediaType === selectedType
  );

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
        <div className="flex space-x-4 mb-12">
          {["all", "image", "video"].map((type) => (
            <motion.button
              key={type}
              onClick={() => setSelectedType(type as "all" | "image" | "video")}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className={`px-6 py-3 rounded-xl font-semibold text-white shadow-md ${
                selectedType === type
                  ? "bg-gradient-to-r from-amber-500 to-orange-500"
                  : "bg-white/20 text-white/70 hover:bg-white/30"
              }`}
            >
              {type === "all" ? "All" : type === "image" ? "Images" : "Videos"}
            </motion.button>
          ))}
        </div>

        {/* Gallery */}
        <div className="w-full max-w-6xl">
          {loading ? (
            <div className="flex flex-col items-center space-y-4">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-amber-400"></div>
              <p className="text-center text-white/70">Loading media...</p>
            </div>
          ) : filteredMedia.length > 0 ? (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.8 }}
              className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-6"
            >
              <AnimatePresence>
                {filteredMedia.map((item, index) => (
                  <motion.div
                    key={item._id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.8 }}
                    transition={{ duration: 0.6, delay: index * 0.05 }}
                    whileHover={{ scale: 1.05 }}
                    className="relative rounded-xl overflow-hidden shadow-lg group"
                  >
                    {item.mediaType === "image" ? (
                      <Image
                        src={item.mediaPath}
                        alt={`media-${item._id}`}
                        width={300}
                        height={192}
                        className="w-full h-48 object-cover transform group-hover:scale-110 transition duration-300"
                      />
                    ) : (
                      <video
                        src={item.mediaPath}
                        className="w-full h-48 object-cover rounded-xl"
                        controls
                      />
                    )}
                    <motion.button
                      whileHover={{ scale: 1.1 }}
                      whileTap={{ scale: 0.9 }}
                      onClick={() => removeMedia(item._id)}
                      className="absolute top-2 right-2 bg-red-500/80 hover:bg-red-600 text-white rounded-full p-2 shadow-lg backdrop-blur-sm border border-red-400/50 transition-all duration-200 opacity-30 hover:opacity-100 z-10"
                      title="Remove image from gallery"
                    >
                      <HiX className="text-lg font-bold" />
                    </motion.button>
                    {/* Image Overlay on Hover */}
                    <div className="absolute inset-0 bg-black/20 opacity-0 group-hover:opacity-100 transition-opacity duration-300 rounded-xl" />
                  </motion.div>
                ))}
              </AnimatePresence>
            </motion.div>
          ) : (
            <p className="text-center text-white/70">Keine Medien gefunden</p>
          )}
        </div>

        <div className="mt-10 flex flex-col items-center space-y-5">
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

          <button
            onClick={handleCreateVideo}
            disabled={rendering || filteredMedia.length === 0}
            className={`px-8 py-4 bg-gradient-to-r from-amber-500 to-orange-500 text-white rounded-xl shadow-lg transition-all font-semibold text-lg ${
              rendering || filteredMedia.length === 0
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
              "Generiere Video"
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
                Your Wedding Video
              </h2>
              <p className="text-white/80 text-lg">
                Your video has been successfully generated!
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
                  <span>Preview in New Tab</span>
                </motion.button>

                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={downloadVideo}
                  className="flex items-center justify-center space-x-2 px-6 py-3 bg-green-500 hover:bg-green-600 text-white rounded-xl font-semibold transition-colors shadow-lg"
                >
                  <HiDownload className="text-lg" />
                  <span>Download Video</span>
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
