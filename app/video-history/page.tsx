"use client";

import { useState, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  HiDownload,
  HiTrash,
  HiExclamationCircle,
  HiCheckCircle,
  HiPlay,
  HiClock,
  HiFilm,
} from "react-icons/hi";
import { withLayout } from "../../components/withLayout";
import { useSession } from "next-auth/react";

type VideoRender = {
  _id: string;
  userId: string;
  templateName: string;
  renderId: string;
  status: string;
  videoUrl?: string;
  createdAt: string;
};

function VideoRendersPage() {
  const { data: session } = useSession();
  const [renders, setRenders] = useState<VideoRender[]>([]);
  const [loading, setLoading] = useState(true);
  const [notification, setNotification] = useState<{
    type: "success" | "error" | null;
    message: string;
  }>({ type: null, message: "" });

  const showNotification = (type: "success" | "error", message: string) => {
    setNotification({ type, message });
    setTimeout(() => setNotification({ type: null, message: "" }), 5000);
  };

  const fetchRenders = useCallback(async () => {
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
      if (data.success) setRenders(data.data);
      else throw new Error(data.message || "Fehler beim Laden der Videos");
    } catch (err: any) {
      console.error(err);
      showNotification("error", err.message || "Fehler beim Laden der Videos");
    } finally {
      setLoading(false);
    }
  }, []);

  const deleteRender = async (id: string) => {
    if (!confirm("Möchten Sie dieses Video wirklich löschen?")) return;
    try {
      const res = await fetch(`/api/video-history/${id}`, { method: "DELETE" });
      const data = await res.json();
      if (data.success) {
        showNotification("success", "Video gelöscht");
        setRenders(renders.filter((r) => r._id !== id));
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

  useEffect(() => {
    fetchRenders();
  }, [fetchRenders]);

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

        {/* Loading State */}
        {loading ? (
          <div className="flex flex-col items-center space-y-4 mt-20">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-amber-400"></div>
            <p className="text-center text-white/70">Videos werden geladen...</p>
          </div>
        ) : renders.length === 0 ? (
          /* Empty State */
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="text-center py-20"
          >
            <HiFilm className="text-7xl text-white/30 mx-auto mb-6" />
            <h2 className="text-2xl font-bold text-white mb-3">
              Noch keine Videos erstellt
            </h2>
            <p className="text-white/70 mb-6">
              Erstellen Sie Ihr erstes Hochzeitsvideo mit Ihren Fotos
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
                {renders.map((render, index) => (
                  <motion.div
                    key={render._id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.8 }}
                    transition={{ duration: 0.6, delay: index * 0.1 }}
                    className="bg-white/10 backdrop-blur-md rounded-2xl overflow-hidden border border-white/20 shadow-xl hover:shadow-2xl hover:scale-105 transition-all duration-300"
                  >
                    {/* Video Preview */}
                    {render.videoUrl ? (
                      <div className="relative aspect-video bg-black">
                        <video
                          src={render.videoUrl}
                          className="w-full h-full object-cover"
                          preload="metadata"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent flex items-center justify-center opacity-0 hover:opacity-100 transition-opacity">
                          <a
                            href={render.videoUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="p-4 bg-white/20 backdrop-blur-sm rounded-full hover:bg-white/30 transition-colors"
                          >
                            <HiPlay className="text-3xl text-white" />
                          </a>
                        </div>
                      </div>
                    ) : (
                      <div className="aspect-video bg-gradient-to-br from-gray-700 to-gray-800 flex items-center justify-center">
                        <HiClock className="text-5xl text-white/40" />
                      </div>
                    )}

                    {/* Card Content */}
                    <div className="p-5">
                      <h3 className="text-xl font-bold text-white mb-2 truncate">
                        {render.templateName}
                      </h3>
                      
                      {/* Status Badge */}
                      <div className="flex items-center gap-2 mb-3">
                        <span
                          className={`px-3 py-1 rounded-full text-xs font-semibold ${
                            render.status === "done"
                              ? "bg-green-500/20 text-green-300 border border-green-500/30"
                              : render.status === "failed"
                              ? "bg-red-500/20 text-red-300 border border-red-500/30"
                              : "bg-yellow-500/20 text-yellow-300 border border-yellow-500/30"
                          }`}
                        >
                          {render.status === "done"
                            ? "Fertig"
                            : render.status === "failed"
                            ? "Fehlgeschlagen"
                            : "In Bearbeitung"}
                        </span>
                      </div>

                      {/* Date */}
                      <div className="flex items-center text-white/60 text-sm mb-4">
                        <HiClock className="mr-2" />
                        {new Date(render.createdAt).toLocaleDateString("de-DE", {
                          day: "2-digit",
                          month: "long",
                          year: "numeric",
                        })}
                      </div>

                      {/* Actions */}
                      <div className="flex gap-2">
                        {render.videoUrl && (
                          <motion.button
                            whileHover={{ scale: 1.05 }}
                            whileTap={{ scale: 0.95 }}
                            onClick={() =>
                              downloadVideo(render.videoUrl!, render.templateName)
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
                          onClick={() => deleteRender(render._id)}
                          className={`${
                            render.videoUrl ? "" : "flex-1"
                          } flex items-center justify-center gap-2 px-4 py-2 bg-red-500/80 hover:bg-red-600 text-white rounded-lg font-medium transition-all`}
                        >
                          <HiTrash />
                          {!render.videoUrl && (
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
}

export default withLayout(VideoRendersPage);
