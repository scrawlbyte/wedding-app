"use client";
import { useState, useEffect } from "react";
import Loader from "../loader/page";
import { HiArrowLeft } from "react-icons/hi";
import { useRouter } from "next/navigation";
import Image from "next/image";
export default function UserAlbums() {
  const [albums, setAlbums] = useState([]);
  const [imagePath, setImagePath] = useState([]);
  const [loading, setLoading] = useState(true);
  const router = useRouter();
  useEffect(() => {
    const fetchUserAlbums = async () => {
      router.replace("/collaboration");
      const res = await fetch("/api/collaborator");
      const data = await res.json();
      if (data.success) {
        setAlbums(data.albums);
        setImagePath(data.imagePath);
      }
      setLoading(false);
    };
    fetchUserAlbums();
  }, [router]);

  return (
    <div
      className="w-full h-screen bg-cover bg-center   items-center justify-center text-center sm:px-8 p-3"
      style={{ backgroundImage: "url('/home_4.png')" }}
    >
      <div className="text-start">
        <p
          onClick={() => {
            router.push("/home");
          }}
          className="inline-block pt-4 text-gray-500"
        >
          <HiArrowLeft className="text-xl" />
        </p>
      </div>

      <h2 className="text-2xl font-bold mb-4">Your Collaborated Albums</h2>

      <div>
        {loading ? (
          <Loader />
        ) : albums.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
            {albums.map((album: any, index) => (
              <a
                key={album._id}
                href={album.inviteLink}
                className="block rounded-lg shadow-lg overflow-hidden hover:shadow-xl transition-transform transform hover:scale-105"
              >
                {/* Image */}
                <div className="relative">
                  <Image
                    src={imagePath[index] || "/default_album.png"}
                    alt={album.albumName}
                    width={192}
                    height={192}
                    className="w-full h-48 object-cover"
                  />
                  {/* Overlay Text */}
                  <div className="absolute bottom-0 w-full bg-black bg-opacity-60 text-white text-center p-2">
                    <h3 className="text-lg font-semibold">{album.albumName}</h3>
                  </div>
                </div>
              </a>
            ))}
          </div>
        ) : (
          <p className="text-white">No albums found.</p>
        )}
      </div>
    </div>
  );
}
