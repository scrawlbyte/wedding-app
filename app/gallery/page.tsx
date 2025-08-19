"use client";
import { useState, useEffect } from "react";
import { useSearchParams } from "next/navigation";
import { withLayout } from "../../components/withLayout";

type GalleryImage = {
  id: string;
  imagePath: string;
};

function Gallery() {
  const [activeTab, setActiveTab] = useState<"album" | "stock">("album");
  const [images, setImages] = useState<GalleryImage[]>([]);
  const [loading, setLoading] = useState(true);

  const searchParams = useSearchParams();
  const templateId = searchParams.get("templateId") || "defaultTemplate";
  const userId = searchParams.get("userId") || "";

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

  return (
    <div
      className="relative min-h-screen w-full bg-cover bg-center bg-no-repeat flex flex-col items-center"
      style={{ backgroundImage: "url('/gallerybanner.png')" }}
    >
      {/* Overlay blur */}
      <div className="absolute inset-0 bg-white/40 backdrop-blur-md"></div>

      {/* Content */}
      <div className="relative z-10 w-full max-w-md flex flex-col">
        {/* Toggle Buttons */}
        <div className="flex justify-center mt-20 mb-6 space-x-4">
          <button
            className={`px-6 py-2 rounded-full font-medium shadow-md transition ${
              activeTab === "album"
                ? "bg-[#7A1C2D] text-white"
                : "bg-white/50 text-gray-400"
            }`}
            onClick={() => setActiveTab("album")}
          >
            Album
          </button>
        </div>

        <div className="flex-1 overflow-y-auto mb-24 px-4 pb-6 max-h-[70vh]">
          {loading ? (
            <p className="text-center text-gray-500">Loading...</p>
          ) : images.length > 0 ? (
            <div className="flex flex-col items-center space-y-6">
              {images.map((img) => (
                <img
                  key={img.id}
                  src={`${process.env.NEXT_PUBLIC_BASE_URL}${img.imagePath}`}
                  alt={`gallery-${img.id}`}
                  className="w-60 h-40 rounded-lg shadow-lg object-cover"
                />
              ))}
            </div>
          ) : (
            <p className="text-center text-gray-400">No images found</p>
          )}
        </div>
      </div>
    </div>
  );
}

export default withLayout(Gallery);
