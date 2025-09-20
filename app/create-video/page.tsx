"use client";
import { useState, useEffect, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { withLayout } from "../../components/withLayout";
import { motion } from "framer-motion";
import { HiPhotograph, HiCollection, HiSparkles } from "react-icons/hi";
import Image from "next/image";

type GalleryImage = {
  id: string;
  imagePath: string;
};

function CreateVideoContent() {
  const [activeTab, setActiveTab] = useState<"album" | "stock">("album");
  const [images, setImages] = useState<GalleryImage[]>([]);
  const [loading, setLoading] = useState(true);
  const [rendering, setRendering] = useState(false);
  const [videoUrl, setVideoUrl] = useState<string | null>(null);

  const searchParams = useSearchParams();
  const templateId = searchParams.get("templateId") || "defaultTemplate";
  const userId = searchParams.get("userId") || "";

  // Fetch images
  useEffect(() => {
    const fetchImages = async () => {
      try {
        const res = await fetch(`/api/gallery/${templateId}/${userId}`);
        const data = await res.json();
        setImages(data.images || []);
      } catch (err) {
        console.error("Error fetching images:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchImages();
  }, [templateId, userId]);

  const handleCreateVideo = async () => {
    try {
      setRendering(true);
      setVideoUrl(null);

      const fileUrls = images.map((img) => img.imagePath);

      // 1. Start render
      const res = await fetch("/api/create-video", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ files: fileUrls, templateId }),
      });

      const data = await res.json();
      if (!data.success)
        throw new Error(data.message || "Error creating video");

      const renderId = data.data?.response?.id;

      if (!renderId) throw new Error("No renderId returned from Shotstack");

      let status = "queued";
      let url = null;

      while (status !== "done" && status !== "failed") {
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
        } else if (status === "failed") {
          throw new Error("Video rendering failed");
        }

        await new Promise((r) => setTimeout(r, 5000)); // wait 5s
      }
    } catch (err) {
      console.error("Video creation error:", err);
    } finally {
      setRendering(false);
    }
  };

  return (
    <div className="w-full min-h-screen relative overflow-hidden">
      {/* Background Image */}
      <div
        className="absolute inset-0 bg-cover bg-center bg-no-repeat"
        style={{ backgroundImage: "url('/gallerybanner.png')" }}
      />
      {/* Gradient Overlay */}
      <div className="absolute inset-0 bg-gradient-to-b from-black/50 via-black/20 to-black/70" />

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
            Eure Galerie
          </h1>
          <p className="text-lg sm:text-xl text-white/90 max-w-3xl mx-auto leading-relaxed drop-shadow-lg">
            Entdeckt die schönsten Momente, gesammelt in eurem persönlichen
            Album
          </p>
        </motion.div>

        {/* Tabs */}
        <div className="flex space-x-4 mb-12">
          {[
            { key: "album", label: "Album", icon: <HiPhotograph /> },
            { key: "stock", label: "Stock", icon: <HiCollection /> },
          ].map((tab) => (
            <motion.button
              key={tab.key}
              onClick={() => setActiveTab(tab.key as "album" | "stock")}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className={`flex items-center space-x-2 px-6 py-3 rounded-xl font-semibold transition-all duration-300 shadow-md ${
                activeTab === tab.key
                  ? "bg-gradient-to-r from-amber-500 to-orange-500 text-white shadow-lg"
                  : "bg-white/20 backdrop-blur-sm text-white/70 hover:bg-white/30"
              }`}
            >
              {tab.icon}
              <span>{tab.label}</span>
            </motion.button>
          ))}
        </div>

        {/* Gallery */}
        <div className="w-full max-w-6xl">
          {loading ? (
            <p className="text-center text-white/70 animate-pulse">
              Lade Bilder...
            </p>
          ) : images.length > 0 ? (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.8 }}
              className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-6"
            >
              {images.map((img, index) => (
                <motion.div
                  key={img.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.6, delay: index * 0.05 }}
                  whileHover={{ scale: 1.05 }}
                  className="relative rounded-xl overflow-hidden shadow-lg group"
                >
                  <Image
                    src={`${process.env.NEXT_PUBLIC_BASE_URL}${img.imagePath}`}
                    alt={`gallery-${img.imagePath.split("/").pop()}`}
                    width={300}
                    height={192}
                    className="w-full h-48 object-cover transform group-hover:scale-110 transition duration-300"
                  />
                </motion.div>
              ))}
            </motion.div>
          ) : (
            <p className="text-center text-white/70">Keine Bilder gefunden</p>
          )}
        </div>

        {/* Create Video Button */}
        <button
          onClick={handleCreateVideo}
          disabled={rendering || images.length === 0}
          className="mt-8 px-6 py-3 bg-gradient-to-r from-amber-500 to-orange-500 text-white rounded-xl shadow-lg hover:scale-105 transition-all"
        >
          {rendering ? "Video wird erstellt..." : "Video erstellen"}
        </button>

        {/* Video Preview */}
        {videoUrl && (
          <div className="mt-8 w-full max-w-2xl">
            <video controls className="w-full rounded-xl shadow-lg">
              <source src={videoUrl} type="video/mp4" />
            </video>
          </div>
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
    <Suspense fallback={<div className="w-full min-h-screen flex items-center justify-center"><div className="text-white text-xl">Loading...</div></div>}>
      <CreateVideoContent />
    </Suspense>
  );
}

export default withLayout(CreateVideo);
