"use client";
import axios from "axios";
import { withLayout } from "../../components/withLayout";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

function HomePage() {
  const router = useRouter();
  const [isMobile, setIsMobile] = useState(false);

  const handleNavigate = () => {
    router.push("/wedding-info");
  };

  const [loading, setLoading] = useState(true); // Don't show warning until we check
  const [exists, setExists] = useState(false); // to track if marriage info exists
  const [marriageData, setMarriageData] = useState({
    date: "",
    place: "",
    brideName: "",
    groomName: "",
  });
  
  const fetchMarriageData = async () => {
    try {
      setLoading(true);
      const res = await axios.get("/api/user/marriage");
      if (res.data.success && res.data.data) {
        // Check if we actually have meaningful data (at least bride or groom name)
        const data = res.data.data;
        const hasData = data.brideName || data.groomName || data.date || data.place;
        setMarriageData(data);
        setExists(hasData);
      } else {
        setExists(false);
      }
    } catch (err: any) {
      // 404 means no marriage info exists yet
      setExists(false);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMarriageData();
  }, []);
  useEffect(() => {
    const checkDevice = () => {
      setIsMobile(window.innerWidth < 768);
    };

    // Check on mount
    checkDevice();

    // Check on resize
    window.addEventListener("resize", checkDevice);
    return () => window.removeEventListener("resize", checkDevice);
  }, []);

  // Different background images for web and mobile
  const backgroundImage = isMobile ? "/homebanner.png" : "/home-bg.jpg";

  return (
    <div className="w-full min-h-screen relative overflow-hidden flex items-center justify-center">
      {/* Background Image */}
      <div
        className={`absolute inset-0 ${
          isMobile ? "home-bg-mobile" : "home-bg-web"
        }`}
        style={{
          backgroundImage: `url('${backgroundImage}')`,
          backgroundPosition: isMobile ? "center center" : "center 25%", // Move image up on web to show more of the top
        }}
      />

      {/* Only show warning after loading is complete AND no marriage info exists */}
      {!loading && !exists && (
        <div className="w-full absolute z-20 top-8 sm:top-16 text-center px-4">
          <div className="bg-gradient-to-br from-amber-50 to-amber-100 backdrop-blur-sm border border-amber-200 rounded-xl p-4 mx-auto max-w-sm shadow-lg">
            {/* Icon */}
            <div className="w-12 h-12 bg-gradient-to-br from-amber-400 to-amber-600 rounded-full flex items-center justify-center mx-auto mb-3">
              <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z" />
              </svg>
            </div>
            
            {/* Title */}
            <h3 className="font-poiret text-lg font-bold text-amber-800 mb-2">
              Hochzeitsinformationen hinzufügen
            </h3>
            
            {/* Description */}
            <p className="text-amber-700 text-sm mb-3">
              Personalisieren Sie Ihren QR-Code
            </p>
            
            {/* Action Button */}
            <button
              onClick={handleNavigate}
              className="bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-white font-poiret text-base px-6 py-2 rounded-lg transition-all duration-300 transform hover:scale-105 shadow-md hover:shadow-lg"
            >
              Jetzt hinzufügen
            </button>
          </div>
        </div>
      )}

      {/* Overlay for better text readability */}
      <div className="absolute inset-0 bg-black/20 sm:bg-black/25" />

      {/* Content */}
      <div className="relative z-10 w-full max-w-5xl px-6 text-center">
        <h2
          className="font-poiret text-2xl sm:text-3xl md:text-4xl lg:text-5xl xl:text-6xl font-bold text-white leading-tight mb-4 sm:mb-6 drop-shadow-2xl"
          style={{ fontFamily: "'Poiret One', cursive" }}
        >
          Hochzeitsfotos aus jedem
          <br className="hidden sm:block" /> Blickwinkel – direkt von euren
          <br className="hidden sm:block" /> Gästen
        </h2>

        {/* Subtitle */}
        <p className="text-white/95 text-base sm:text-lg md:text-xl lg:text-2xl font-medium mb-6 sm:mb-8 drop-shadow-lg max-w-3xl mx-auto leading-relaxed px-2">
          Erleben Sie Ihre Hochzeit aus einer neuen Perspektive
        </p>

        {/* Optional: Add a decorative element */}
        <div className="w-16 sm:w-24 h-0.5 sm:h-1 bg-white/60 mx-auto rounded-full"></div>
      </div>

      {/* Test Music Picker Link */}
      {/* <button
        onClick={() => router.push("/music-picker-test")}
        className="fixed bottom-24 right-6 z-[100] group flex items-center gap-2 bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 text-white font-semibold px-4 py-3 rounded-full shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-105"
        title="Test Music Picker"
      >
        <span className="text-xl">🎵</span>
        <span className="hidden sm:inline">Music Test</span>
      </button> */}
    </div>
  );
}

export default withLayout(HomePage);
