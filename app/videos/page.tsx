"use client";
import React, { useEffect, useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { HiPlay, HiDownload, HiHeart, HiClock, HiFilm, HiCheckCircle, HiExclamationCircle, HiTrash } from "react-icons/hi";
import { withLayout } from "../../components/withLayout";

type VideoRender = {
  _id: string;
  userId: string;
  templateName: string;
  renderId: string;
  status: string;
  videoUrl?: string;
  isFavorite?: boolean;
  createdAt: string;
};

const VideosGallery = () => {
  const [videos, setVideos] = useState<VideoRender[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedVideo, setSelectedVideo] = useState<VideoRender | null>(null);
  const [activeTab, setActiveTab] = useState<"all" | "new" | "favorites">("all");
  const [notification, setNotification] = useState<{
    type: "success" | "error" | null;
    message: string;
  }>({ type: null, message: "" });
  const router = useRouter();

  const showNotification = (type: "success" | "error", message: string) => {
    setNotification({ type, message });
    setTimeout(() => setNotification({ type: null, message: "" }), 5000);
  };

  const fetchVideos = useCallback(async () => {
    try {
      setLoading(true);
      const userId = localStorage.getItem("userId");
      if (!userId) {
        showNotification("error", "Benutzer-ID nicht gefunden");
        setLoading(false);
        return;
      }

      const res = await fetch(`/api/video-history?userId=${userId}`);
      const data = await res.json();
      if (data.success) setVideos(data.data);
      else throw new Error(data.message || "Fehler beim Laden der Videos");
    } catch (err: any) {
      console.error(err);
      showNotification("error", err.message || "Fehler beim Laden der Videos");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchVideos();
  }, [fetchVideos]);

  const toggleFavorite = async (videoId: string) => {
    try {
      const res = await fetch(`/api/video-history/${videoId}`, {
        method: "PATCH",
      });
      const data = await res.json();
      if (data.success) {
        setVideos((prev) =>
          prev.map((v) =>
            v._id === videoId ? { ...v, isFavorite: data.data.isFavorite } : v
          )
        );
        showNotification(
          "success",
          data.data.isFavorite ? "Als Favorit markiert" : "Favorit entfernt"
        );
      } else throw new Error(data.message || "Fehler beim Aktualisieren");
    } catch (err: any) {
      console.error(err);
      showNotification("error", err.message);
    }
  };

  const deleteVideo = async (id: string) => {
    if (!confirm("Möchten Sie dieses Video wirklich löschen?")) return;
    try {
      const res = await fetch(`/api/video-history/${id}`, { method: "DELETE" });
      const data = await res.json();
      if (data.success) {
        showNotification("success", "Video gelöscht");
        setVideos(videos.filter((v) => v._id !== id));
      } else throw new Error(data.message || "Löschen fehlgeschlagen");
    } catch (err: any) {
      console.error(err);
      showNotification("error", err.message);
    }
  };

  const downloadVideo = async (url: string, templateName: string) => {
    try {
      const res = await fetch(url);
      const blob = await res.blob();
      const downloadUrl = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = downloadUrl;
      a.download = `hochzeitsvideo-${templateName}-${Date.now()}.mp4`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(downloadUrl);
      document.body.removeChild(a);
      showNotification("success", "Video wird heruntergeladen");
    } catch (err) {
      console.error(err);
      showNotification("error", "Download fehlgeschlagen");
    }
  };

  // Filter videos based on active tab
  const now = new Date();
  const sevenDaysAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);

  const filteredVideos = videos.filter((video) => {
    if (activeTab === "new") {
      const videoDate = new Date(video.createdAt);
      return videoDate >= sevenDaysAgo;
    } else if (activeTab === "favorites") {
      return video.isFavorite === true;
    }
    return true; // "all"
  });

  return (
    <div className="w-full min-h-screen relative overflow-hidden">
      {/* Background */}
      <div
        className="absolute inset-0 bg-cover bg-center bg-no-repeat"
        style={{ backgroundImage: "url('/gallerybanner.png')" }}
      />
      <div className="absolute inset-0 bg-gradient-to-b from-black/50 via-black/30 to-black/70" />

      {/* Notification */}
      <AnimatePresence>
        {notification.type && (
          <motion.div
            initial={{ opacity: 0, y: -50 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -50 }}
            className="fixed top-4 left-1/2 transform -translate-x-1/2 z-50 max-w-md w-full mx-4"
          >
            <div
              className={`flex items-center space-x-3 px-6 py-4 rounded-xl shadow-lg backdrop-blur-sm border ${notification.type === "success"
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

      {/* Content */}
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
            <HiFilm className="inline-block mr-3" />
            Meine Videos
          </h1>
          <p className="text-lg sm:text-xl text-white/90 max-w-3xl mx-auto leading-relaxed drop-shadow-lg">
            Alle Ihre erstellten Hochzeitsvideos an einem Ort
          </p>
        </motion.div>

        {/* Tabs */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.1 }}
          className="flex justify-center mb-8"
        >
          <div className="bg-white/10 backdrop-blur-sm rounded-2xl p-1 border border-white/20 flex gap-1">
            {[
              { key: "all", label: "Alle", count: videos.length },
              {
                key: "new",
                label: "Neu",
                count: videos.filter((v) => new Date(v.createdAt) >= sevenDaysAgo).length,
              },
              {
                key: "favorites",
                label: "Favoriten",
                count: videos.filter((v) => v.isFavorite).length,
              },
            ].map((tab) => (
              <button
                key={tab.key}
                onClick={() => setActiveTab(tab.key as any)}
                className={`px-6 py-3 rounded-xl text-sm font-medium transition-all duration-200 flex items-center gap-2 whitespace-nowrap ${activeTab === tab.key
                    ? "bg-gradient-to-r from-amber-500 to-orange-500 text-white shadow-lg"
                    : "text-white/70 hover:text-white hover:bg-white/10"
                  }`}
              >
                <span>{tab.label}</span>
                {tab.count > 0 && (
                  <span className={`px-2 py-0.5 rounded-full text-xs ${activeTab === tab.key ? "bg-white/20" : "bg-white/10"
                    }`}>
                    {tab.count}
                  </span>
                )}
              </button>
            ))}
          </div>
        </motion.div>

        {/* Loading State */}
        {loading ? (
          <div className="flex flex-col items-center space-y-4 mt-20">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-amber-400"></div>
            <p className="text-center text-white/70">Videos werden geladen...</p>
          </div>
        ) : filteredVideos.length === 0 ? (
          /* Empty State */
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="text-center py-20"
          >
            <HiFilm className="text-7xl text-white/30 mx-auto mb-6" />
            <h2 className="text-2xl font-bold text-white mb-3">
              {activeTab === "favorites"
                ? "Keine Favoriten"
                : activeTab === "new"
                  ? "Keine neuen Videos"
                  : "Noch keine Videos erstellt"}
            </h2>
            <p className="text-white/70 mb-6">
              {activeTab === "favorites"
                ? "Markieren Sie Videos als Favoriten, um sie hier zu sehen"
                : activeTab === "new"
                  ? "Videos aus den letzten 7 Tagen werden hier angezeigt"
                  : "Erstellen Sie Ihr erstes Hochzeitsvideo mit Ihren Fotos"}
            </p>
          </motion.div>
        ) : (
          /* Video Grid */
          <div className="w-full max-w-7xl">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.8 }}
              className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
            >
              <AnimatePresence>
                {filteredVideos.map((video, index) => (
                  <motion.div
                    key={video._id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.8 }}
                    transition={{ duration: 0.6, delay: index * 0.1 }}
                    className="bg-white/10 backdrop-blur-md rounded-2xl overflow-hidden border border-white/20 shadow-xl hover:shadow-2xl hover:scale-105 transition-all duration-300"
                  >
                    {/* Video Preview */}
                    {video.videoUrl ? (
                      <div className="relative aspect-video bg-black">
                        <video
                          src={video.videoUrl}
                          className="w-full h-full object-cover"
                          preload="metadata"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent flex items-center justify-center opacity-0 hover:opacity-100 transition-opacity">
                          <a
                            href={video.videoUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="p-4 bg-white/20 backdrop-blur-sm rounded-full hover:bg-white/30 transition-colors"
                          >
                            <HiPlay className="text-3xl text-white" />
                          </a>
                        </div>
                        {/* Favorite Button */}
                        <motion.button
                          whileHover={{ scale: 1.1 }}
                          whileTap={{ scale: 0.9 }}
                          onClick={(e) => {
                            e.stopPropagation();
                            toggleFavorite(video._id);
                          }}
                          className={`absolute top-2 right-2 p-2 rounded-full backdrop-blur-sm transition-all ${video.isFavorite
                              ? "bg-red-500/80 text-white"
                              : "bg-white/20 text-white/70 hover:bg-white/30"
                            }`}
                        >
                          <HiHeart className={`text-xl ${video.isFavorite ? "fill-current" : ""}`} />
                        </motion.button>
                      </div>
                    ) : (
                      <div className="aspect-video bg-gradient-to-br from-gray-700 to-gray-800 flex items-center justify-center">
                        <HiClock className="text-5xl text-white/40" />
                      </div>
                    )}

                    {/* Card Content */}
                    <div className="p-5">
                      <h3 className="text-xl font-bold text-white mb-2 truncate">
                        {video.templateName}
                      </h3>

                      {/* Status Badge */}
                      <div className="flex items-center gap-2 mb-3">
                        <span
                          className={`px-3 py-1 rounded-full text-xs font-semibold ${video.status === "done"
                              ? "bg-green-500/20 text-green-300 border border-green-500/30"
                              : video.status === "failed"
                                ? "bg-red-500/20 text-red-300 border border-red-500/30"
                                : "bg-yellow-500/20 text-yellow-300 border border-yellow-500/30"
                            }`}
                        >
                          {video.status === "done"
                            ? "Fertig"
                            : video.status === "failed"
                              ? "Fehlgeschlagen"
                              : "In Bearbeitung"}
                        </span>
                      </div>

                      {/* Date */}
                      <div className="flex items-center text-white/60 text-sm mb-4">
                        <HiClock className="mr-2" />
                        {new Date(video.createdAt).toLocaleDateString("de-DE", {
                          day: "2-digit",
                          month: "long",
                          year: "numeric",
                        })}
                      </div>

                      {/* Actions */}
                      <div className="flex gap-2">
                        {video.videoUrl && (
                          <motion.button
                            whileHover={{ scale: 1.05 }}
                            whileTap={{ scale: 0.95 }}
                            onClick={() =>
                              downloadVideo(video.videoUrl!, video.templateName)
                            }
                            className="flex-1 flex items-center justify-center gap-2 px-4 py-2 bg-gradient-to-r from-green-500 to-emerald-500 hover:from-green-600 hover:to-emerald-600 text-white rounded-lg font-medium transition-all shadow-lg"
                          >
                            <HiDownload />
                            <span className="hidden sm:inline">Herunterladen</span>
                          </motion.button>
                        )}
                        <motion.button
                          whileHover={{ scale: 1.05 }}
                          whileTap={{ scale: 0.95 }}
                          onClick={() => deleteVideo(video._id)}
                          className={`${video.videoUrl ? "" : "flex-1"
                            } flex items-center justify-center gap-2 px-4 py-2 bg-red-500/80 hover:bg-red-600 text-white rounded-lg font-medium transition-all`}
                        >
                          <HiTrash />
                          {!video.videoUrl && (
                            <span className="hidden sm:inline">Löschen</span>
                          )}
                        </motion.button>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </AnimatePresence>
            </motion.div>
          </div>
        )}
      </div>
    </div>
  );
};

export default withLayout(VideosGallery);
