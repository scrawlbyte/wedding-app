"use client";

import { useState, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  HiDownload,
  HiTrash,
  HiExclamationCircle,
  HiCheckCircle,
} from "react-icons/hi";
import { withLayout } from "../../components/withLayout";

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
        showNotification("error", "User ID not found in local storage");
        setLoading(false);
        return;
      }

      const res = await fetch(`/api/video-history?userId=${userId}`);
      const data = await res.json();
      if (data.success) setRenders(data.data);
      else throw new Error(data.message || "Failed to fetch renders");
    } catch (err: any) {
      console.error(err);
      showNotification("error", err.message || "Failed to fetch renders");
    } finally {
      setLoading(false);
    }
  }, []);

  const deleteRender = async (id: string) => {
    if (!confirm("Are you sure you want to delete this render?")) return;
    try {
      const res = await fetch(`/api/video-history/${id}`, { method: "DELETE" });
      const data = await res.json();
      if (data.success) {
        showNotification("success", "Render deleted");
        setRenders(renders.filter((r) => r._id !== id));
      } else throw new Error(data.message || "Delete failed");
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
      a.download = `wedding-video-${templateName}-${Date.now()}.mp4`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(downloadUrl);
      document.body.removeChild(a);
    } catch (err) {
      console.error(err);
      showNotification("error", "Download failed");
    }
  };

  useEffect(() => {
    fetchRenders();
  }, [fetchRenders]);

  return (
    <div className="min-h-screen p-6 bg-white/80 text-white">
      {/* Notification */}
      <AnimatePresence>
        {notification.type && (
          <motion.div
            initial={{ opacity: 0, y: -50 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -50 }}
            className={`fixed top-4 left-1/2 transform -translate-x-1/2 z-50 max-w-md w-full mx-4 px-6 py-4 rounded-xl shadow-lg ${
              notification.type === "success"
                ? "bg-green-500/90 text-white"
                : "bg-red-500/90 text-white"
            }`}
          >
            {notification.type === "success" ? (
              <HiCheckCircle className="inline mr-2" />
            ) : (
              <HiExclamationCircle className="inline mr-2" />
            )}
            {notification.message}
          </motion.div>
        )}
      </AnimatePresence>

      <h1 className="text-3xl font-bold mb-6 text-black">Video List</h1>

      {loading ? (
        <p>Loading...</p>
      ) : renders.length === 0 ? (
        <p>No video renders found.</p>
      ) : (
        <div className="overflow-x-auto">
          <table className="min-w-full bg-gray-800 capitalize rounded-xl overflow-hidden">
            <thead className="bg-gray-700">
              <tr>
                <th className="px-4 py-2 text-left">Template Name</th>
                <th className="px-4 py-2 text-left">Status</th>
                <th className="px-4 py-2 text-left">Video URL</th>
                <th className="px-4 py-2 text-left">Created At</th>
                <th className="px-4 py-2 text-center">Actions</th>
              </tr>
            </thead>
            <tbody>
              {renders.map((r) => (
                <tr
                  key={r._id}
                  className="border-b border-gray-700 hover:bg-gray-700/50 transition"
                >
                  <td className="px-4 py-3">{r.templateName}</td>
                  <td className="px-4 py-3">{r.status}</td>
                  <td className="px-4 py-3 break-all">
                    {r.videoUrl ? (
                      <a
                        href={r.videoUrl}
                        target="_blank"
                        className="text-blue-400 underline"
                      >
                        View Link
                      </a>
                    ) : (
                      "N/A"
                    )}
                  </td>
                  <td className="px-4 py-3">
                    {new Date(r.createdAt).toLocaleString()}
                  </td>
                  <td className="px-4 py-3 flex justify-center gap-2">
                    {r.videoUrl && (
                      <button
                        onClick={() =>
                          downloadVideo(r.videoUrl!, r.templateName)
                        }
                        className="px-3 py-1 bg-green-500 rounded-lg hover:bg-green-600 flex items-center gap-1"
                        title="Download Video"
                      >
                        <HiDownload />
                      </button>
                    )}
                    <button
                      onClick={() => deleteRender(r._id)}
                      className="px-3 py-1 bg-red-500 rounded-lg hover:bg-red-600 flex items-center gap-1"
                      title="Delete Render"
                    >
                      <HiTrash />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

export default withLayout(VideoRendersPage);
