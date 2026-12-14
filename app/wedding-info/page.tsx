"use client";
import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import axios from "axios";
import { withLayout } from "../../components/withLayout";
import { motion, AnimatePresence } from "framer-motion";
import { HiCalendar, HiMapPin, HiUser, HiHeart, HiPhoto, HiEye, HiArrowPath, HiXMark } from "react-icons/hi2";
import Image from "next/image";

function MarriageInfo() {
  const { data: session, status } = useSession();
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const [marriageData, setMarriageData] = useState({
    date: "",
    place: "",
    brideName: "",
    groomName: "",
    weddingImageUrl: "",
  });

  const [exists, setExists] = useState(false);
  const [focusedField, setFocusedField] = useState<string | null>(null);
  const [generatingImage, setGeneratingImage] = useState(false);
  const [showImagePreview, setShowImagePreview] = useState(false);

  useEffect(() => {
    if (status === "authenticated" && session) {
      fetchMarriageData();
    }
  }, [status, session]);

  const fetchMarriageData = async () => {
    try {
      const res = await axios.get("/api/user/marriage");
      if (res.data.success) {
        setMarriageData(res.data.data);
        setExists(true);
      }
    } catch (err: any) {
      console.log(err, "err>>>>");
      if (err?.response?.status === 404) {
        // No marriage data exists yet - this is normal, not an error
        setExists(false);
        setErrorMessage(null); // Clear any previous error
      } else {
        setErrorMessage("Fehler beim Laden der Daten.");
      }
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setMarriageData((prev) => ({ ...prev, [name]: value }));
    setErrorMessage(null);
    setSuccessMessage(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setSuccessMessage(null);

    const method = exists ? "put" : "post";

    try {
      const res = await axios[method]("/api/user/marriage", marriageData);
      if (res.data.success) {
        setSuccessMessage(res.data.message);
        await handleGenerateImage();
        setExists(true);
      } else {
        setErrorMessage(res.data.message);
      }
    } catch (err: any) {
      setErrorMessage(
        err.response?.data?.message || "Ein Fehler ist aufgetreten."
      );
    }
  };

  const handleDelete = async () => {
    try {
      const res = await axios.delete("/api/user/marriage");
      if (res.data.success) {
        setSuccessMessage("Hochzeitsinformationen wurden gelöscht.");
        setMarriageData({
          date: "",
          place: "",
          brideName: "",
          groomName: "",
          weddingImageUrl: "",
        });
        setExists(false);
      } else {
        setErrorMessage(res.data.message);
      }
    } catch (err: any) {
      setErrorMessage(err.response?.data?.message || "Fehler beim Löschen.");
    }
  };

  const handleGenerateImage = async () => {
    setGeneratingImage(true);
    setErrorMessage(null);
    setSuccessMessage(null);

    try {
      const res = await axios.post("/api/user/marriage/generate-image");
      if (res.data.success) {
        setMarriageData((prev) => ({
          ...prev,
          weddingImageUrl: res.data.data.weddingImageUrl,
        }));
        setSuccessMessage("Hochzeitsbild wurde erfolgreich erstellt!");
      } else {
        setErrorMessage(res.data.message);
      }
    } catch (err: any) {
      setErrorMessage(
        err.response?.data?.message || "Fehler beim Erstellen des Bildes."
      );
    } finally {
      setGeneratingImage(false);
    }
  };

  if (loading)
    return (
      <div className="w-full min-h-screen relative overflow-hidden flex items-center justify-center">
        {/* Background */}
        <div className="absolute inset-0 bg-gradient-to-br from-amber-50 via-amber-100 to-orange-100" />
        <div className="relative z-10 text-center">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white/80 backdrop-blur-sm rounded-2xl p-8 shadow-xl"
          >
            <div className="w-16 h-16 bg-gradient-to-br from-amber-400 to-amber-600 rounded-full flex items-center justify-center mx-auto mb-4">
              <HiHeart className="w-8 h-8 text-white animate-pulse" />
            </div>
            <p className="font-poiret text-xl text-amber-800">Wird geladen...</p>
          </motion.div>
        </div>
      </div>
    );

  return (
    <div className="w-full min-h-screen relative overflow-hidden">
      {/* Background */}
      <div className="absolute inset-0 bg-gradient-to-br from-amber-50 via-amber-100 to-orange-100" />
      
      {/* Decorative Elements */}
      <div className="absolute top-20 left-10 w-32 h-32 bg-gradient-to-br from-amber-200/30 to-orange-200/30 rounded-full blur-xl" />
      <div className="absolute bottom-20 right-10 w-40 h-40 bg-gradient-to-br from-orange-200/30 to-amber-200/30 rounded-full blur-xl" />
      
      {/* Content */}
      <div className="relative z-10 w-full p-4 sm:p-6 flex flex-col items-center pt-16 sm:pt-20">
        <motion.div
          initial={{ opacity: 0, y: -30, scale: 0.9 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.8, ease: "easeOut" }}
          className="w-full max-w-2xl"
        >
          {/* Header */}
          <div className="text-center mb-4">
            <motion.h1
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2, duration: 0.6 }}
              className="font-poiret text-3xl sm:text-4xl font-bold bg-gradient-to-r from-amber-700 to-orange-700 bg-clip-text text-transparent mb-2"
            >
              Hochzeitsinformationen
            </motion.h1>
            
            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3, duration: 0.6 }}
              className="text-amber-700 text-sm sm:text-base"
            >
              Personalisieren Sie Ihren QR-Code mit Ihren Hochzeitsdetails
            </motion.p>
          </div>

          {/* Form Container */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5, duration: 0.6 }}
            className="bg-white/80 backdrop-blur-sm shadow-xl rounded-2xl border border-amber-200/50 p-6 sm:p-8"
          >

            {errorMessage && (
              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                className="bg-gradient-to-r from-red-400 to-red-500 text-white text-sm py-3 px-4 rounded-xl text-center shadow-lg mb-6"
              >
                {errorMessage}
              </motion.div>
            )}
            {successMessage && (
              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                className="bg-gradient-to-r from-green-400 to-green-500 text-white text-sm py-3 px-4 rounded-xl text-center shadow-lg mb-6"
              >
                {successMessage}
              </motion.div>
            )}

            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Date */}
              <motion.div
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.6, duration: 0.5 }}
                className="relative"
              >
                <HiCalendar
                  className={`absolute left-4 top-1/2 transform -translate-y-1/2 transition-colors duration-300 ${
                    focusedField === "date" ? "text-amber-600" : "text-gray-400"
                  }`}
                />
                <input
                  type="date"
                  name="date"
                  value={marriageData.date?.split("T")[0] || ""}
                  onChange={handleChange}
                  onFocus={() => setFocusedField("date")}
                  onBlur={() => setFocusedField(null)}
                  className={`w-full pl-12 pr-4 py-4 border-2 rounded-xl text-gray-700 placeholder-gray-400 transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-amber-500/20 ${
                    focusedField === "date"
                      ? "border-amber-500 bg-amber-50/50"
                      : "border-gray-200 hover:border-amber-200"
                  }`}
                />
              </motion.div>

              {/* Place */}
              <motion.div
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.7, duration: 0.5 }}
                className="relative"
              >
                <HiMapPin
                  className={`absolute left-4 top-1/2 transform -translate-y-1/2 transition-colors duration-300 ${
                    focusedField === "place" ? "text-amber-600" : "text-gray-400"
                  }`}
                />
                <input
                  type="text"
                  name="place"
                  value={marriageData.place}
                  onChange={handleChange}
                  placeholder="Ort der Hochzeit"
                  onFocus={() => setFocusedField("place")}
                  onBlur={() => setFocusedField(null)}
                  className={`w-full pl-12 pr-4 py-4 border-2 rounded-xl text-gray-700 placeholder-gray-400 transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-amber-500/20 ${
                    focusedField === "place"
                      ? "border-amber-500 bg-amber-50/50"
                      : "border-gray-200 hover:border-amber-200"
                  }`}
                />
              </motion.div>

              {/* Names Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Bride Name */}
                <motion.div
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.8, duration: 0.5 }}
                  className="relative"
                >
                  <HiUser
                    className={`absolute left-4 top-1/2 transform -translate-y-1/2 transition-colors duration-300 ${
                      focusedField === "brideName" ? "text-amber-600" : "text-gray-400"
                    }`}
                  />
                  <input
                    type="text"
                    name="brideName"
                    value={marriageData.brideName}
                    onChange={handleChange}
                    placeholder="Name der Braut"
                    onFocus={() => setFocusedField("brideName")}
                    onBlur={() => setFocusedField(null)}
                    className={`w-full pl-12 pr-4 py-4 border-2 rounded-xl text-gray-700 placeholder-gray-400 transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-amber-500/20 ${
                      focusedField === "brideName"
                        ? "border-amber-500 bg-amber-50/50"
                        : "border-gray-200 hover:border-amber-200"
                    }`}
                  />
                </motion.div>

                {/* Groom Name */}
                <motion.div
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.9, duration: 0.5 }}
                  className="relative"
                >
                  <HiUser
                    className={`absolute left-4 top-1/2 transform -translate-y-1/2 transition-colors duration-300 ${
                      focusedField === "groomName" ? "text-amber-600" : "text-gray-400"
                    }`}
                  />
                  <input
                    type="text"
                    name="groomName"
                    value={marriageData.groomName}
                    onChange={handleChange}
                    placeholder="Name des Bräutigams"
                    onFocus={() => setFocusedField("groomName")}
                    onBlur={() => setFocusedField(null)}
                    className={`w-full pl-12 pr-4 py-4 border-2 rounded-xl text-gray-700 placeholder-gray-400 transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-amber-500/20 ${
                      focusedField === "groomName"
                        ? "border-amber-500 bg-amber-50/50"
                        : "border-gray-200 hover:border-amber-200"
                    }`}
                  />
                </motion.div>
              </div>

              {/* Action Buttons */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 1.0, duration: 0.5 }}
                className="flex flex-col sm:flex-row justify-between items-center pt-6 gap-4"
              >
                <motion.button
                  type="submit"
                  whileHover={{ scale: 1.05, y: -2 }}
                  whileTap={{ scale: 0.95 }}
                  className="bg-gradient-to-r from-amber-500 to-orange-500 text-white px-8 py-4 rounded-xl shadow-lg hover:from-amber-600 hover:to-orange-600 transition-all duration-300 font-poiret text-lg font-semibold flex items-center gap-2"
                >
                  <HiHeart className="w-5 h-5" />
                  {exists ? "Aktualisieren" : "Erstellen"}
                </motion.button>

                {exists && (
                  <motion.button
                    type="button"
                    onClick={handleDelete}
                    whileHover={{ scale: 1.05, y: -2 }}
                    whileTap={{ scale: 0.95 }}
                    className="bg-gradient-to-r from-red-500 to-red-600 text-white px-6 py-3 rounded-xl shadow-lg hover:from-red-600 hover:to-red-700 transition-all duration-300 font-poiret text-base"
                  >
                    Löschen
                  </motion.button>
                )}
              </motion.div>
            </form>

            {/* Wedding Image Section */}
            {exists && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 1.1, duration: 0.5 }}
                className="mt-8 pt-8 border-t border-amber-200"
              >
                <div className="text-center mb-4">
                  <h3 className="font-poiret text-xl font-bold text-amber-800 mb-2">
                    Hochzeitsbild für Videos
                  </h3>
                  <p className="text-amber-600 text-sm">
                    Dieses Bild wird am Anfang und Ende Ihrer Videos angezeigt
                  </p>
                </div>

                {marriageData.weddingImageUrl ? (
                  <div className="space-y-4">
                    {/* Image Preview Thumbnail */}
                    <motion.div
                      whileHover={{ scale: 1.02 }}
                      className="relative w-full aspect-video rounded-xl overflow-hidden shadow-lg cursor-pointer group"
                      onClick={() => setShowImagePreview(true)}
                    >
                      <Image
                        src={marriageData.weddingImageUrl}
                        alt="Wedding Info Image"
                        fill
                        className="object-contain bg-[#F4EFE6]"
                      />
                      <div className="absolute inset-0 bg-black/0 group-hover:bg-black/30 transition-all duration-300 flex items-center justify-center">
                        <HiEye className="w-12 h-12 text-white opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                      </div>
                    </motion.div>

                    {/* Action Buttons */}
                    <div className="flex flex-col sm:flex-row gap-3 justify-center">
                      <motion.button
                        type="button"
                        onClick={() => setShowImagePreview(true)}
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        className="flex items-center justify-center gap-2 px-6 py-3 bg-gradient-to-r from-blue-500 to-blue-600 text-white rounded-xl shadow-lg hover:from-blue-600 hover:to-blue-700 transition-all duration-300"
                      >
                        <HiEye className="w-5 h-5" />
                        Vorschau anzeigen
                      </motion.button>

                      <motion.button
                        type="button"
                        onClick={handleGenerateImage}
                        disabled={generatingImage}
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        className="flex items-center justify-center gap-2 px-6 py-3 bg-gradient-to-r from-purple-500 to-purple-600 text-white rounded-xl shadow-lg hover:from-purple-600 hover:to-purple-700 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        <HiArrowPath className={`w-5 h-5 ${generatingImage ? "animate-spin" : ""}`} />
                        {generatingImage ? "Wird erstellt..." : "Neu erstellen"}
                      </motion.button>
                    </div>
                  </div>
                ) : (
                  <div className="text-center">
                    <div className="w-full aspect-video rounded-xl bg-gradient-to-br from-amber-100 to-orange-100 flex flex-col items-center justify-center mb-4 border-2 border-dashed border-amber-300">
                      <HiPhoto className="w-16 h-16 text-amber-400 mb-3" />
                      <p className="text-amber-600 text-sm">
                        Noch kein Hochzeitsbild erstellt
                      </p>
                    </div>

                    <motion.button
                      type="button"
                      onClick={handleGenerateImage}
                      disabled={generatingImage}
                      whileHover={{ scale: 1.05, y: -2 }}
                      whileTap={{ scale: 0.95 }}
                      className="flex items-center justify-center gap-2 mx-auto px-8 py-4 bg-gradient-to-r from-purple-500 to-pink-500 text-white rounded-xl shadow-lg hover:from-purple-600 hover:to-pink-600 transition-all duration-300 font-poiret text-lg font-semibold disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      <HiPhoto className={`w-6 h-6 ${generatingImage ? "animate-pulse" : ""}`} />
                      {generatingImage ? "Bild wird erstellt..." : "Hochzeitsbild erstellen"}
                    </motion.button>
                  </div>
                )}
              </motion.div>
            )}
          </motion.div>
        </motion.div>
      </div>

      {/* Image Preview Modal */}
      <AnimatePresence>
        {showImagePreview && marriageData.weddingImageUrl && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/90"
            onClick={() => setShowImagePreview(false)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="relative w-full max-w-5xl"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Close Button */}
              <motion.button
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.9 }}
                onClick={() => setShowImagePreview(false)}
                className="absolute -top-12 right-0 p-2 text-white hover:text-amber-400 transition-colors"
              >
                <HiXMark className="w-8 h-8" />
              </motion.button>

              {/* Image */}
              <div className="relative w-full aspect-video rounded-xl overflow-hidden shadow-2xl">
                <Image
                  src={marriageData.weddingImageUrl}
                  alt="Wedding Info Image Preview"
                  fill
                  className="object-contain bg-[#F4EFE6]"
                  priority
                />
              </div>

              {/* Info Text */}
              <div className="text-center mt-4">
                <p className="text-white/80 text-sm">
                  Dieses Bild wird am Anfang und Ende Ihrer Videos angezeigt
                </p>
                <p className="text-amber-400 text-xs mt-1">
                  Klicken Sie außerhalb des Bildes oder auf X, um zu schließen
                </p>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
export default withLayout(MarriageInfo);
