"use client";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { HiCamera, HiPhotograph, HiShare, HiUpload, HiCheckCircle, HiX, HiVideoCamera } from "react-icons/hi";
import { FaInstagram } from "react-icons/fa";
import { withLayout } from "../../components/withLayout";
import Image from "next/image";

function UploadGallery() {
  const router = useRouter();
  const { data: session, status } = useSession();
  const [albums, setAlbums] = useState<{ albumName: string; inviteLink: string }[]>([]);
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [showSuccess, setShowSuccess] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const cameraInputRef = useRef<HTMLInputElement>(null);

  const handleGalleryClick = () => {
    fileInputRef.current?.click();
  };

  const handleCameraClick = () => {
    cameraInputRef.current?.click();
  };

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files;
    if (files) {
      const newFiles = Array.from(files);
      setSelectedFiles(prev => [...prev, ...newFiles]);
    }
  };

  const handleCameraCapture = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files;
    if (files) {
      const newFiles = Array.from(files);
      setSelectedFiles(prev => [...prev, ...newFiles]);
    }
  };

  const removeFile = (index: number) => {
    setSelectedFiles(prev => prev.filter((_, i) => i !== index));
  };

  const handleUpload = async () => {
    if (selectedFiles.length === 0) return;

    setIsUploading(true);
    setUploadProgress(0);

    // Simulate upload progress
    const interval = setInterval(() => {
      setUploadProgress(prev => {
        if (prev >= 90) {
          clearInterval(interval);
          return 90;
        }
        return prev + 10;
      });
    }, 200);

    try {
      // Simulate upload delay
      await new Promise(resolve => setTimeout(resolve, 2000));

      setUploadProgress(100);
      setShowSuccess(true);
      setSelectedFiles([]);

      setTimeout(() => setShowSuccess(false), 3000);
    } catch (error) {
      console.error('Upload failed:', error);
    } finally {
      setIsUploading(false);
      setUploadProgress(0);
    }
  };

  useEffect(() => {
    if (!session && status !== "loading") {
      router.push("/login");
    } else if (session) {
      fetchAlbums();
    }
  }, [session, status, router]);

  if (!session) return null;

  const fetchAlbums = async () => {
    const res = await fetch("/api/album");
    const data = await res.json();
    if (data.success) {
      setAlbums(data.albums);
    }
  };

  return (
    <div className="w-full min-h-screen relative overflow-hidden">
      {/* Background with responsive images */}
      <div className="absolute inset-0">
        {/* Mobile Background */}
        <div className="block sm:hidden w-full h-full">
          <Image 
            src="/uploadGallaryMobileBG.jpg" 
            alt="Upload Gallery Mobile Background" 
            width={800}
            height={1200}
            className="w-full h-full object-cover"
          />
        </div>
        {/* Web Background */}
        <div className="hidden sm:block w-full h-full">
          <Image 
            src="/uploadGallaryWebBG.jpg" 
            alt="Upload Gallery Web Background" 
            width={1920}
            height={1080}
            className="w-full h-full object-cover"
          />
        </div>
        {/* Overlay for better text readability */}
        <div className="absolute inset-0 bg-black/30 backdrop-blur-[2px]" />
      </div>

      {/* Content */}
      <div className="relative z-10 w-full p-4 sm:p-6 flex flex-col items-center justify-center pt-20 sm:pt-16">
        {/* Header with enhanced animations */}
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
            Foto- & Video-Upload ✨
          </motion.h1>
          <motion.p 
            className="text-lg sm:text-xl text-white/90 max-w-2xl mx-auto leading-relaxed px-4 drop-shadow-lg"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.2 }}
          >
            Teile deine schönsten Hochzeitsfotos und Videos mit der Braut und dem Bräutigam.
            Wähle aus deiner Galerie oder mache ein neues Foto oder Video!
          </motion.p>
        </motion.div>

        {/* Upload Options with enhanced interactivity */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.4 }}
          className="w-full max-w-4xl space-y-5 sm:space-y-6 px-4"
        >
          {/* Gallery Upload - Enhanced Big Button */}
          <motion.div
            whileHover={{ 
              scale: 1.02, 
              y: -3,
              boxShadow: "0 20px 40px -12px rgba(0, 0, 0, 0.4)"
            }}
            whileTap={{ scale: 0.98 }}
            onClick={handleGalleryClick}
            className="group bg-gradient-to-r from-white/20 to-white/10 backdrop-blur-md p-6 sm:p-8 rounded-3xl shadow-xl hover:shadow-2xl transition-all duration-500 border-2 border-white/30 hover:border-white/50 cursor-pointer overflow-hidden relative"
          >
            {/* Animated background effect */}
            <div className="absolute inset-0 bg-gradient-to-r from-amber-400/20 to-orange-400/20 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
            
            <div className="relative flex items-center space-x-5 sm:space-x-6">
              <motion.div 
                className="w-16 h-16 sm:w-20 sm:h-20 bg-gradient-to-br from-amber-500 to-orange-600 rounded-full flex items-center justify-center border-2 border-white/40 shadow-lg group-hover:shadow-xl transition-all duration-300"
                whileHover={{ rotate: 360 }}
                transition={{ duration: 0.6 }}
              >
                <HiPhotograph className="text-3xl sm:text-4xl text-white drop-shadow-lg" />
              </motion.div>
              <div className="flex-1">
                <h3 className="text-xl sm:text-2xl font-bold text-white mb-2 leading-tight drop-shadow-lg group-hover:text-amber-100 transition-colors duration-300">
                  Aus Galerie auswählen
                </h3>
                <p className="text-white/90 text-base sm:text-lg leading-tight drop-shadow-md">
                  Wähle Fotos und Videos aus deiner Galerie aus
                </p>
              </div>
            </div>
          </motion.div>

          {/* Instagram and Camera in one row - Enhanced */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 sm:gap-6">
            {/* Instagram Upload */}
            <motion.div
              whileHover={{ 
                scale: 1.03, 
                y: -2,
                boxShadow: "0 15px 30px -12px rgba(0, 0, 0, 0.3)"
              }}
              whileTap={{ scale: 0.98 }}
              className="group bg-gradient-to-r from-pink-500/20 to-purple-500/20 backdrop-blur-md p-4 sm:p-6 rounded-2xl shadow-lg hover:shadow-xl transition-all duration-500 border-2 border-pink-300/30 hover:border-pink-300/50 cursor-not-allowed opacity-80 hover:opacity-90 overflow-hidden relative"
            >
              {/* Animated background effect */}
              <div className="absolute inset-0 bg-gradient-to-r from-pink-400/10 to-purple-400/10 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
              
              <div className="relative flex items-center space-x-4">
                <motion.div 
                  className="w-14 h-14 sm:w-16 sm:h-16 bg-gradient-to-br from-pink-500 to-purple-600 rounded-full flex items-center justify-center border-2 border-white/40 shadow-lg"
                  whileHover={{ scale: 1.1, rotate: 5 }}
                  transition={{ duration: 0.3 }}
                >
                  <FaInstagram className="text-2xl sm:text-3xl text-white drop-shadow-lg" />
                </motion.div>
                <div className="flex-1">
                  <h3 className="text-base sm:text-lg font-bold text-white mb-1 leading-tight drop-shadow-lg group-hover:text-pink-100 transition-colors duration-300">
                    Von Instagram importieren
                  </h3>
                  <p className="text-white/90 text-sm leading-tight drop-shadow-md">
                    Importiere Fotos und Videos von Instagram
                  </p>
                </div>
              </div>
            </motion.div>

            {/* Camera Upload */}
            <motion.div
              whileHover={{ 
                scale: 1.03, 
                y: -2,
                boxShadow: "0 15px 30px -12px rgba(0, 0, 0, 0.3)"
              }}
              whileTap={{ scale: 0.98 }}
              onClick={handleCameraClick}
              className="group bg-gradient-to-r from-blue-500/20 to-teal-500/20 backdrop-blur-md p-4 sm:p-6 rounded-2xl shadow-lg hover:shadow-xl transition-all duration-500 border-2 border-blue-300/30 hover:border-blue-300/50 cursor-pointer overflow-hidden relative"
            >
              {/* Animated background effect */}
              <div className="absolute inset-0 bg-gradient-to-r from-blue-400/10 to-teal-400/10 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
              
              <div className="relative flex items-center space-x-4">
                <motion.div 
                  className="w-14 h-14 sm:w-16 sm:h-16 bg-gradient-to-br from-blue-500 to-teal-600 rounded-full flex items-center justify-center border-2 border-white/40 shadow-lg group-hover:shadow-xl transition-all duration-300"
                  whileHover={{ scale: 1.1, rotate: -5 }}
                  transition={{ duration: 0.3 }}
                >
                  <HiVideoCamera className="text-2xl sm:text-3xl text-white drop-shadow-lg" />
                </motion.div>
                <div className="flex-1">
                  <h3 className="text-base sm:text-lg font-bold text-white mb-1 leading-tight drop-shadow-lg group-hover:text-blue-100 transition-colors duration-300">
                    Foto/Video aufnehmen
                  </h3>
                  <p className="text-white/90 text-sm leading-tight drop-shadow-md">
                    Mache ein neues Foto oder Video mit deiner Kamera
                  </p>
                </div>
              </div>
            </motion.div>
          </div>
        </motion.div>

        {/* Selected Files Preview */}
        {selectedFiles.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.4 }}
            className="w-full max-w-4xl mt-8"
          >
            <h3 className="text-xl font-semibold text-gray-800 mb-4 text-center">
              Ausgewählte Fotos und Videos ({selectedFiles.length})
            </h3>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
              {selectedFiles.map((file, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.3, delay: index * 0.1 }}
                  className="relative group"
                >
                  <div className="aspect-square bg-gray-200 rounded-lg overflow-hidden">
                    <Image
                      src={URL.createObjectURL(file)}
                      alt={`Selected ${index + 1}`}
                      width={200}
                      height={200}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <button
                    onClick={() => removeFile(index)}
                    className="absolute -top-2 -right-2 w-6 h-6 bg-red-500 text-white rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-200 hover:bg-red-600"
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
              className="w-full mt-6 py-4 bg-amber-500 hover:bg-amber-600 disabled:bg-amber-400 text-white text-lg font-semibold rounded-2xl shadow-lg hover:shadow-xl transition-all duration-200 flex items-center justify-center space-x-3"
            >
              {isUploading ? (
                <>
                  <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-white"></div>
                  <span>Wird hochgeladen... {uploadProgress}%</span>
                </>
              ) : (
                <>
                  <HiUpload className="text-2xl" />
                  <span>Fotos und Videos hochladen</span>
                </>
              )}
            </motion.button>

            {/* Upload Progress */}
            {isUploading && (
              <div className="w-full mt-4 bg-gray-200 rounded-full h-2">
                <motion.div
                  className="bg-amber-500 h-2 rounded-full"
                  initial={{ width: 0 }}
                  animate={{ width: `${uploadProgress}%` }}
                  transition={{ duration: 0.3 }}
                />
              </div>
            )}
          </motion.div>
        )}

        {/* Hidden Inputs */}
        <input
          type="file"
          accept="image/*"
          multiple
          ref={fileInputRef}
          onChange={handleFileChange}
          style={{ display: "none" }}
        />
        <input
          type="file"
          accept="image/*"
          capture="environment"
          ref={cameraInputRef}
          onChange={handleCameraCapture}
          style={{ display: "none" }}
        />
      </div>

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
                    <span className="hidden sm:inline">Lädt... {uploadProgress}%</span>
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
    </div>
  );
}

export default withLayout(UploadGallery);
