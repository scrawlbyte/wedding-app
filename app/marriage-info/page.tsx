"use client";
import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import axios from "axios";
import { withLayout } from "../../components/withLayout";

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

  const [exists, setExists] = useState(false); // Track if marriage info exists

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
    <div className="max-w-xl mx-auto p-6 py-20 h-full bg-white shadow-xl rounded-xl font-poiret">
      <h2 className="text-3xl text-center mb-6">Hochzeitsinformationen</h2>

      {errorMessage && (
        <p className="text-red-600 mb-4 text-center font-medium">
          {errorMessage}
        </p>
      )}
      {successMessage && (
        <p className="text-green-600 mb-4 text-center font-medium">
          {successMessage}
        </p>
      )}

      <form onSubmit={handleSubmit} className="space-y-5">
        <div>
          <label className="block text-sm mb-1">Datum</label>
          <input
            type="date"
            name="date"
            value={marriageData.date?.split("T")[0] || ""}
            onChange={handleChange}
            className="w-full border border-gray-300 rounded-xl p-2 focus:outline-none focus:ring-2 focus:ring-[#333333]"
          />
        </div>

        <div>
          <label className="block text-sm mb-1">Ort</label>
          <input
            type="text"
            name="place"
            value={marriageData.place}
            onChange={handleChange}
            placeholder="Ort der Hochzeit"
            className="w-full border border-gray-300 rounded-xl p-2 focus:outline-none focus:ring-2 focus:ring-[#333333]"
          />
        </div>

        <div>
          <label className="block text-sm mb-1">Name der Braut</label>
          <input
            type="text"
            name="brideName"
            value={marriageData.brideName}
            onChange={handleChange}
            placeholder="Vorname der Braut"
            className="w-full border border-gray-300 rounded-xl p-2 focus:outline-none focus:ring-2 focus:ring-[#333333]"
          />
        </div>

        <div>
          <label className="block text-sm mb-1">Name des Bräutigams</label>
          <input
            type="text"
            name="groomName"
            value={marriageData.groomName}
            onChange={handleChange}
            placeholder="Vorname des Bräutigams"
            className="w-full border border-gray-300 rounded-xl p-2 focus:outline-none focus:ring-2 focus:ring-[#333333]"
          />
        </div>

        <div className="flex justify-between items-center pt-4">
          <button
            type="submit"
            className="bg-[#333333] text-white px-6 py-2 rounded-xl hover:bg-black transition"
          >
            {exists ? "Aktualisieren" : "Erstellen"}
          </button>

          {exists && (
            <button
              type="button"
              onClick={handleDelete}
              className="bg-red-500 text-white px-6 py-2 rounded-xl hover:bg-red-600 transition"
            >
              Löschen
            </button>
          )}
        </div>
      </form>
    </div>
  );
}
export default withLayout(MarriageInfo);
