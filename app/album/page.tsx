"use client";
import { useRouter, useSearchParams } from "next/navigation";
import { withLayout } from "../../components/withLayout";
import { motion, AnimatePresence } from "framer-motion";
import { HiPhotograph, HiUpload, HiSparkles, HiHeart, HiX, HiCheckCircle } from "react-icons/hi";
import { useState, useRef, useEffect, Suspense } from "react";
import Image from "next/image";

function AlbumPageContent() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const [isUploading, setIsUploading] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [uploadedMedia, setUploadedMedia] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAllMediaModal, setShowAllMediaModal] = useState(false);
  const [deleteConfirm, setDeleteConfirm] = useState<{ show: boolean; mediaId: string | null }>({
    show: false,
    mediaId: null,
  });

  const fileInputRef = useRef<HTMLInputElement>(null);

  // For personal uploads: use only userId (no templateId needed)
  // For shared albums: use inviteId from URL if available
  const inviteId = searchParams.get("inviteId") || "";
  const userId = searchParams.get("userId") || localStorage.getItem("userId") || "";
  
  // Use inviteId as templateId for shared albums, or "personal" for personal uploads
  const templateId = inviteId || "personal";

  useEffect(() => {
    if (userId) localStorage.setItem("userId", userId);
    if (inviteId) localStorage.setItem("inviteId", inviteId);
    fetchMedia();
  }, [templateId, userId, inviteId]);

  const fetchMedia = async () => {
    if (!userId && !inviteId) {
      setLoading(false);
      return;
    }
    try {
      setLoading(true);
      // For personal uploads: use userId with "personal" templateId
      // For shared albums: use inviteId as templateId
      const uploadUserId = userId || "guest";
      const res = await fetch(`/api/gallery/${templateId}/${uploadUserId}`);
      const data = await res.json();
      if (data.success) {
        setUploadedMedia(data.images || []);
      }
    } catch (err) {
      console.error("Error fetching media:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleNavigate = () => {
    router.push("/template");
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
    // For personal uploads, userId is required. For shared albums via invite, inviteId is used as templateId
    if (!userId && !inviteId) {
      setError("Benutzer-ID nicht gefunden. Bitte melden Sie sich erneut an.");
      return;
    }

    setIsUploading(true);
    setError(null);

    try {
      const formData = new FormData();
      selectedFiles.forEach((file) => formData.append("files", file));

      // Use userId if available, otherwise use "guest" for shared album uploads
      const uploadUserId = userId || "guest";
      const res = await fetch(`/api/gallery/${templateId}/${uploadUserId}`, {
        method: "POST",
        body: formData,
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Upload fehlgeschlagen");

      setSelectedFiles([]);
      setShowSuccess(true);
      fetchMedia(); // Refresh the media list

      setTimeout(() => setShowSuccess(false), 3000);
    } catch (err: any) {
      console.error("Upload error:", err);
      setError(err.message || "Etwas ist beim Hochladen schief gelaufen.");
    } finally {
      setIsUploading(false);
    }
  };

  const handleDeleteClick = (mediaId: string) => {
    setDeleteConfirm({ show: true, mediaId });
  };

  const confirmDelete = async () => {
    if (!deleteConfirm.mediaId) return;
    
    try {
      const uploadUserId = userId || "guest";
      const res = await fetch(`/api/gallery/${templateId}/${uploadUserId}/${deleteConfirm.mediaId}`, {
        method: "DELETE",
      });
      const data = await res.json();
      if (data.success) {
        fetchMedia(); // Refresh the media list
        setShowSuccess(true);
        setTimeout(() => setShowSuccess(false), 2000);
        // Close modal if open
        if (uploadedMedia.length <= 9) {
          setShowAllMediaModal(false);
        }
      }
    } catch (err) {
      console.error("Error removing media:", err);
      setError("Fehler beim Entfernen der Datei");
    } finally {
      setDeleteConfirm({ show: false, mediaId: null });
    }
  };

  const cancelDelete = () => {
    setDeleteConfirm({ show: false, mediaId: null });
  };

  const features = [
    {
      icon: <HiPhotograph className="text-3xl" />,
      title: "QR Code Sharing",
      description: "Eure Gäste teilen Fotos über QR-Codes"
    },
    {
      icon: <HiUpload className="text-3xl" />,
      title: "Einfacher Upload",
      description: "Schnell und einfach Fotos hochladen"
    },
    {
      icon: <HiSparkles className="text-3xl" />,
      title: "Automatische Erinnerung",
      description: "Alle Momente werden automatisch gesammelt"
    },
    {
      icon: <HiHeart className="text-3xl" />,
      title: "Einzigartige Erinnerung",
      description: "Ein unvergessliches Album für eure Hochzeit"
    }
  ];

  return (
    <div className="w-full min-h-screen relative overflow-hidden">
      {/* Background Image with Overlay */}
      <div 
        className="absolute inset-0 bg-cover bg-center bg-no-repeat"
        style={{ backgroundImage: "url('/album.png')" }}
      />
      
      {/* Gradient Overlay */}
      <div className="absolute inset-0 bg-gradient-to-b from-black/40 via-black/20 to-black/60" />
      
      {/* Content */}
      <div className="relative z-10 w-full min-h-screen flex flex-col items-center justify-center px-6 py-20">
        {/* Main Heading */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="text-center mb-8"
        >
          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-poiret font-bold text-white mb-6 drop-shadow-2xl" style={{ fontFamily: "'Poiret One', cursive" }}>
            Euer Hochzeitsalbum
          </h1>
          <p className="text-lg sm:text-xl lg:text-2xl text-white/90 max-w-4xl mx-auto leading-relaxed drop-shadow-lg mb-8">
            Spart euch den Fotografen – eure Gäste halten die schönsten Momente fest, 
            per QR Code vereint in einer einzigartigen Erinnerung und ein unvergessliches Videoclip
          </p>
          
          {/* Upload Section */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.3 }}
            className="text-center mb-8 w-full max-w-4xl"
          >
            {/* Single Upload Button */}
            <motion.button
              onClick={handleGalleryClick}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className="group bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-white font-semibold text-xl px-12 py-5 rounded-2xl transition-all duration-300 shadow-lg hover:shadow-2xl flex items-center space-x-4 mx-auto mb-6"
            >
              <HiUpload className="text-2xl group-hover:rotate-12 transition-transform duration-300" />
              <span>Fotos und Videos hochladen</span>
              {/* Jetzt hochladen */}
              <HiPhotograph className="text-2xl group-hover:scale-110 transition-transform duration-300" />
            </motion.button>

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
                  {isUploading ? "Wird hochgeladen..." : "Jetzt hochladen "}
                </motion.button>
              </motion.div>
            )}

            {/* Error Message */}
            {error && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-red-500/90 text-white px-4 py-2 rounded-lg mb-4"
              >
                {error}
              </motion.div>
            )}
          </motion.div>
        </motion.div>

        {/* Uploaded Media Gallery */}
        {userId && (
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.4 }}
            className="w-full max-w-6xl mb-12"
          >
            <h2 className="text-2xl font-bold text-white mb-6 text-center">
              Meine Galerie ({uploadedMedia.length})
            </h2>
            {loading ? (
              <div className="flex justify-center">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-amber-400"></div>
              </div>
            ) : uploadedMedia.length > 0 ? (
              <>
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4 mb-4">
                  {uploadedMedia.slice(0, 8).map((media) => (
                    <motion.div
                      key={media._id}
                      initial={{ opacity: 0, scale: 0.8 }}
                      animate={{ opacity: 1, scale: 1 }}
                      className="relative group aspect-square rounded-lg overflow-hidden"
                    >
                      {media.mediaType === "video" ? (
                        <video
                          src={media.mediaPath || media.imagePath}
                          className="w-full h-full object-cover"
                          muted
                        />
                      ) : (
                        <Image
                          src={media.mediaPath || media.imagePath}
                          alt="Gallery media"
                          width={200}
                          height={200}
                          className="w-full h-full object-cover"
                        />
                      )}
                      <button
                        onClick={() => handleDeleteClick(media._id)}
                        className="absolute top-2 right-2 w-8 h-8 bg-red-500/80 hover:bg-red-600 text-white rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                      >
                        <HiX className="text-lg" />
                      </button>
                    </motion.div>
                  ))}
                </div>
                {uploadedMedia.length > 8 && (
                  <div className="text-center">
                    <motion.button
                      onClick={() => setShowAllMediaModal(true)}
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      className="bg-white/20 hover:bg-white/30 text-white font-semibold px-6 py-3 rounded-xl backdrop-blur-sm border border-white/30 transition-all"
                    >
                      Alle anzeigen ({uploadedMedia.length})
                    </motion.button>
                  </div>
                )}
              </>
            ) : (
              <div className="text-center text-white/70 py-8">
                <HiPhotograph className="text-5xl mx-auto mb-4 opacity-50" />
                <p>Noch keine Fotos oder Videos hochgeladen</p>
              </div>
            )}
          </motion.div>
        )}

        {/* Features Grid */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.2 }}
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12 max-w-6xl w-full"
        >
          {features.map((feature, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.3 + index * 0.1 }}
              whileHover={{ scale: 1.05, y: -5 }}
              className="bg-white/10 backdrop-blur-sm rounded-2xl p-6 text-center border border-white/20 hover:bg-white/20 transition-all duration-300 group"
            >
              <div className="text-white/90 group-hover:text-white transition-colors duration-300 mb-4">
                {feature.icon}
              </div>
              <h3 className="text-lg font-semibold text-white mb-2 group-hover:text-amber-300 transition-colors duration-300">
                {feature.title}
              </h3>
              <p className="text-white/80 text-sm leading-relaxed">
                {feature.description}
              </p>
            </motion.div>
          ))}
        </motion.div>

        {/* Hidden File Input */}
        <input
          type="file"
          accept="image/*,video/*"
          multiple
          ref={fileInputRef}
          onChange={handleFileChange}
          style={{ display: "none" }}
        />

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
              <span className="font-medium">Fotos und Videos erfolgreich hochgeladen!</span>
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

        {/* All Media Modal */}
        <AnimatePresence>
          {showAllMediaModal && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4"
              onClick={() => setShowAllMediaModal(false)}
            >
              <motion.div
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.9, opacity: 0 }}
                className="bg-gradient-to-br from-amber-50 to-orange-50 rounded-2xl shadow-2xl w-full max-w-6xl max-h-[90vh] overflow-hidden"
                onClick={(e) => e.stopPropagation()}
              >
                {/* Modal Header */}
                <div className="flex items-center justify-between p-6 border-b border-amber-200 bg-white/50 backdrop-blur-sm">
                  <h2 className="text-2xl font-bold text-gray-800">
                    Alle Medien ({uploadedMedia.length})
                  </h2>
                  <button
                    onClick={() => setShowAllMediaModal(false)}
                    className="p-2 hover:bg-gray-200 rounded-lg transition-colors"
                  >
                    <HiX className="text-2xl text-gray-600" />
                  </button>
                </div>

                {/* Modal Content */}
                <div className="p-6 overflow-y-auto max-h-[calc(90vh-120px)]">
                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
                    {uploadedMedia.map((media) => (
                      <motion.div
                        key={media._id}
                        initial={{ opacity: 0, scale: 0.8 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className="relative group aspect-square rounded-lg overflow-hidden"
                      >
                        {media.mediaType === "video" ? (
                          <video
                            src={media.mediaPath || media.imagePath}
                            className="w-full h-full object-cover"
                            muted
                          />
                        ) : (
                          <Image
                            src={media.mediaPath || media.imagePath}
                            alt="Gallery media"
                            width={200}
                            height={200}
                            className="w-full h-full object-cover"
                          />
                        )}
                        <button
                          onClick={() => handleDeleteClick(media._id)}
                          className="absolute top-2 right-2 w-8 h-8 bg-red-500/80 hover:bg-red-600 text-white rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                        >
                          <HiX className="text-lg" />
                        </button>
                      </motion.div>
                    ))}
                  </div>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Decorative Elements */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 1, delay: 0.8 }}
          className="absolute bottom-8 left-8 text-white/30"
        >
          <HiHeart className="text-2xl animate-pulse" />
        </motion.div>
        
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 1, delay: 1 }}
          className="absolute bottom-8 right-8 text-white/30"
        >
          <HiSparkles className="text-2xl animate-pulse" />
        </motion.div>
      </div>
    </div>
  );
}

function AlbumPage() {
  return (
    <Suspense
      fallback={
        <div className="w-full min-h-screen flex items-center justify-center">
          <div className="text-white text-xl">Loading...</div>
        </div>
      }
    >
      <AlbumPageContent />
    </Suspense>
  );
}

export default withLayout(AlbumPage);
