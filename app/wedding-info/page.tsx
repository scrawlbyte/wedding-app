"use client";
import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import axios from "axios";
import { withLayout } from "../../components/withLayout";
import { motion } from "framer-motion";
import { HiCalendar, HiMapPin, HiUser } from "react-icons/hi2";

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
  });

  const [exists, setExists] = useState(false);
  const [focusedField, setFocusedField] = useState<string | null>(null);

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
      if (err?.response?.status === 404) {
        setExists(false);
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
        });
        setExists(false);
      } else {
        setErrorMessage(res.data.message);
      }
    } catch (err: any) {
      setErrorMessage(err.response?.data?.message || "Fehler beim Löschen.");
    }
  };

  if (loading)
    return <div className="p-6 font-poiret text-center">Wird geladen...</div>;

  return (
    <div className="max-w-xl mx-auto p-6 py-20 h-full bg-white/95 shadow-xl rounded-2xl border border-amber-100/50">
      <h2 className="text-3xl text-center mb-6 font-bold bg-gradient-to-r from-amber-700 to-orange-700 bg-clip-text text-transparent">
        Hochzeitsinformationen
      </h2>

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

      <form onSubmit={handleSubmit} className="space-y-5">
        {/* Date */}
        <div className="relative">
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
            className={`w-full pl-12 pr-4 py-3 border-2 rounded-xl text-gray-700 placeholder-gray-400 transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-amber-500/20 ${
              focusedField === "date"
                ? "border-amber-500 bg-amber-50/50"
                : "border-gray-200 hover:border-amber-200"
            }`}
          />
        </div>

        {/* Place */}
        <div className="relative">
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
            className={`w-full pl-12 pr-4 py-3 border-2 rounded-xl text-gray-700 placeholder-gray-400 transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-amber-500/20 ${
              focusedField === "place"
                ? "border-amber-500 bg-amber-50/50"
                : "border-gray-200 hover:border-amber-200"
            }`}
          />
        </div>

        {/* Bride Name */}
        <div className="relative">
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
            className={`w-full pl-12 pr-4 py-3 border-2 rounded-xl text-gray-700 placeholder-gray-400 transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-amber-500/20 ${
              focusedField === "brideName"
                ? "border-amber-500 bg-amber-50/50"
                : "border-gray-200 hover:border-amber-200"
            }`}
          />
        </div>

        {/* Groom Name */}
        <div className="relative">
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
            className={`w-full pl-12 pr-4 py-3 border-2 rounded-xl text-gray-700 placeholder-gray-400 transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-amber-500/20 ${
              focusedField === "groomName"
                ? "border-amber-500 bg-amber-50/50"
                : "border-gray-200 hover:border-amber-200"
            }`}
          />
        </div>

        <div className="flex justify-between items-center pt-4">
          <motion.button
            type="submit"
            whileHover={{ scale: 1.02, y: -2 }}
            whileTap={{ scale: 0.98 }}
            className="bg-gradient-to-r from-amber-500 to-orange-500 text-white px-6 py-3 rounded-xl shadow-md hover:from-amber-600 hover:to-orange-600 transition"
          >
            {exists ? "Aktualisieren" : "Erstellen"}
          </motion.button>

          {exists && (
            <motion.button
              type="button"
              onClick={handleDelete}
              whileHover={{ scale: 1.02, y: -2 }}
              whileTap={{ scale: 0.98 }}
              className="bg-red-500 text-white px-6 py-3 rounded-xl shadow-md hover:bg-red-600 transition"
            >
              Löschen
            </motion.button>
          )}
        </div>
      </form>
    </div>
  );
}
export default withLayout(MarriageInfo);
