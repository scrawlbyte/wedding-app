"use client";
import { useRouter } from "next/navigation"; 
import { FaRegCircleUser } from "react-icons/fa6";
import { Swiper, SwiperSlide } from "swiper/react";
import { Pagination, Autoplay } from "swiper/modules";
import Home from "../../../components/Home"
import "swiper/css";
import "swiper/css/pagination";
import { useSession } from "next-auth/react";
import { useEffect } from "react";
import Loader from "../../loader/page";

const slides = [
  { src: "/home_1.jpg", title: "Your Wedding Video", subtitle: "Beginne jetzt mit deinem Architektur" },
  { src: "/home_2.jpg", title: "Templates", subtitle: "Wedding Video - Wedding Fotostile" },
  { src: "/home_3.jpg", title: "Hochladen", subtitle: "Fotomediathek" },
  { src: "/home_4.jpg", title: "Vorschau", subtitle: "Soll fertig gestellt werden" },
  { src: "/home_5.jpg", title: "Export", subtitle: "Wähle dein Format aus", formats: ["Kino Format 16:9", "Reel Format 9:16"] },
];

export default function WeddingCarousel() {
  const { data: session, status } = useSession();
   const router = useRouter();
  
   useEffect(() => {
    if (status !== "loading" && !session) {
      router.push("/login");
    }
  }, [session, status, router]); 
  
  if (status === "loading") return (<>
    <Loader/>
    </>);
   if (!session) return null;
  return (
    <div className="relative w-full h-screen">
      <Home></Home>
       <div
        className="absolute top-4 right-4 z-50 cursor-pointer text-3xl text-gray-700"
        onClick={() => router.push("/profile")}  
      >
        <FaRegCircleUser />
      </div>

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

