"use client";
import { withLayout } from "../../components/withLayout";
import { useEffect, useState } from "react";

function HomePage() {
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const checkDevice = () => {
      setIsMobile(window.innerWidth < 768);
    };

    // Check on mount
    checkDevice();

    // Check on resize
    window.addEventListener('resize', checkDevice);
    return () => window.removeEventListener('resize', checkDevice);
  }, []);

  // Different background images for web and mobile
  const backgroundImage = isMobile ? '/homebanner.png' : '/home-bg.jpg';

  return (
    <div className="w-full min-h-screen relative overflow-hidden flex items-center justify-center">
      {/* Background Image */}
      <div
        className={`absolute inset-0 ${isMobile ? 'home-bg-mobile' : 'home-bg-web'}`}
        style={{
          backgroundImage: `url('${backgroundImage}')`,
          backgroundPosition: isMobile ? 'center center' : 'center 25%' // Move image up on web to show more of the top
        }}
      />

      {/* Overlay for better text readability */}
      <div className="absolute inset-0 bg-black/20 sm:bg-black/25" />

      {/* Content */}
      <div className="relative z-10 w-full max-w-5xl px-6 text-center">
        <h2 className="font-poiret text-2xl sm:text-3xl md:text-4xl lg:text-5xl xl:text-6xl font-bold text-white leading-tight mb-4 sm:mb-6 drop-shadow-2xl" style={{ fontFamily: "'Poiret One', cursive" }}>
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
    </div>
  );
}

export default withLayout(HomePage);
