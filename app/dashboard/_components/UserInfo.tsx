"use client";
import { useRouter } from "next/navigation"; // ✅ Import Router
import { FaRegCircleUser } from "react-icons/fa6";
import { Swiper, SwiperSlide } from "swiper/react";
import { Pagination, Autoplay } from "swiper/modules";
import "swiper/css";
import "swiper/css/pagination";

const slides = [
  { src: "/home_1.jpg", title: "Your Wedding Video", subtitle: "Beginne jetzt mit deinem Architektur" },
  { src: "/home_2.jpg", title: "Templates", subtitle: "Wedding Video - Wedding Fotostile" },
  { src: "/home_3.jpg", title: "Hochladen", subtitle: "Fotomediathek" },
  { src: "/home_4.jpg", title: "Vorschau", subtitle: "Soll fertig gestellt werden" },
  { src: "/home_5.jpg", title: "Export", subtitle: "Wähle dein Format aus", formats: ["Kino Format 16:9", "Reel Format 9:16"] },
];

export default function WeddingCarousel() {
  const router = useRouter(); // ✅ Router for navigation

  return (
    <div className="relative w-full h-screen">
      {/* 🔹 User Icon (Click to Navigate to Profile Page) */}
      <div
        className="absolute top-4 right-4 z-50 cursor-pointer text-3xl text-white"
        onClick={() => router.push("/profile")} // ✅ Navigate to Profile Page
      >
        <FaRegCircleUser />
      </div>

      {/* 🔹 Swiper Carousel */}
      <Swiper modules={[Pagination, Autoplay]} pagination={{ clickable: true }} autoplay={{ delay: 3000 }} loop className="w-full h-full">
        {slides.map((slide, index) => (
          <SwiperSlide key={index} className="relative w-full h-full">
            <div className="absolute inset-0 bg-cover bg-center blur-md" style={{ backgroundImage: `url(${slide.src})` }}></div>
            <div className="absolute inset-0 bg-white/20 backdrop-blur-md flex flex-col items-center justify-center text-black text-center p-8 rounded-xl mx-4">
              <h2 className="text-3xl font-semibold">{slide.title}</h2>
              <p className="text-lg mt-2">{slide.subtitle}</p>
              {slide.formats && (
                <div className="mt-4">
                  {slide.formats.map((format, i) => (
                    <p key={i} className="text-md font-medium">{format}</p>
                  ))}
                </div>
              )}
            </div>
          </SwiperSlide>
        ))}
      </Swiper>
    </div>
  );
}
