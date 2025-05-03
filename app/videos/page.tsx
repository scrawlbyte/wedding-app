"use client";
import React from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { HiArrowLeft } from "react-icons/hi";

const VideosGallery = () => {
  const searchParams = useSearchParams();
  const router = useRouter();
  const videoUrl = searchParams.get("url");

  if (!videoUrl) {
    return <p className="text-center mt-10">No video URL found 😢</p>;
  }

  return (
    <div
      className="w-full h-screen bg-cover bg-center justify-center items-center sm:px-8"
      style={{ backgroundImage: "url('/home_3.png')" }}
    >
      <p
        onClick={() => router.push("/home")}
        className="inline-block pt-4 text-gray-500 cursor-pointer"
      >
        <HiArrowLeft className="text-xl" />
      </p>

      <div className="container mx-auto p-4">
        <h2 className="text-2xl font-bold text-center">Video Gallery</h2>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <div className="bg-white rounded-xl shadow-md overflow-hidden hover:shadow-xl transition duration-300">
            <video controls className="w-full h-64 object-cover">
              <source src={videoUrl} type="video/mp4" />
              Your browser does not support the video tag.
            </video>
            <div className="p-4">
              <h2 className="text-lg font-semibold text-gray-700 break-all">
                {videoUrl}
              </h2>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default VideosGallery;
