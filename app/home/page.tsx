"use client";
import axios from "axios";
import { withLayout } from "../../components/withLayout";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

function HomePage() {
  const router = useRouter();

  const handleNavigate = () => {
    router.push("/marriage-info");
  };

  const [exists, setExists] = useState(false); // to track if marriage info exists
  const [marriageData, setMarriageData] = useState({
    date: "",
    place: "",
    brideName: "",
    groomName: "",
  });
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
      }
    }
  };

  useEffect(() => {
    fetchMarriageData();
  }, []);
  return (
    <>
      {!exists && (
        <div className="w-full absolute text-center py-20 px-4">
          <button
            onClick={handleNavigate}
            className="bg-[#333333] text-white font-poiret text-lg px-8 py-3 rounded-xl  transition"
          >
            Hochzeit hinzufügen
          </button>
        </div>
      )}

      <div
        className="w-full h-full bg-cover bg-center flex items-end justify-center text-center"
        style={{ backgroundImage: "url('/homebanner.png')" }}
      >
        <div className="w-full max-w-4xl px-4 pb-12">
          <h2 className="font-poiret text-xl sm:text-2xl lg:text-3xl font-normal text-white leading-relaxed">
            Hochzeitsfotos aus jedem
            <br /> Blickwinkel – direkt von euren
            <br /> Gästen
          </h2>
        </div>
      </div>
    </>
  );
}

export default withLayout(HomePage);
