"use client";
import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { HiArrowLeft } from "react-icons/hi";
import { withLayout } from "../../components/withLayout";

interface VideoData {
  _id: string;
  fileURL: string;
  fileName: string;
  uploadedByUserId: { email: string };
  createdAt: string;
}

const VideosGallery = () => {
  const [videos, setVideos] = useState<VideoData[]>([]);
  const router = useRouter();

  useEffect(() => {
    const fetchVideos = async () => {
      try {
        const res = await fetch("/api/get-videos");
        const data = await res.json();
        if (data.success) {
          setVideos(data.videos);
        } else {
          console.log("Failed to fetch videos");
        }
      } catch (err) {
        console.error("Error fetching videos:", err);
      }
    };

    fetchVideos();
  }, []);

  return (
    <div
      className="w-full min-h-screen bg-cover bg-center justify-center items-center p-4 sm:px-8"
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
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 p-4">
          {videos.map((video) => (
            <div key={video._id} className="bg-white p-2 shadow rounded">
              <h3 className="text-lg font-semibold">{video.fileName}</h3>
              <p className="text-sm text-gray-600">
                Uploaded by: {video.uploadedByUserId?.email}
              </p>
              <video
                src={video.fileURL}
                controls
                className="w-full mt-2 rounded"
              />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default withLayout(VideosGallery);
