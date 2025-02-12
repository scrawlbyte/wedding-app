"use client";

import { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import Loader from "../loader/page";

export default function AlbumGallery() {
  const { data: session, status } = useSession();
  const [albums, setAlbums] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!session || status === "loading") return;

    const fetchAlbums = async () => {
      try {
        const res = await fetch("/api/get-albums");
        const data = await res.json();

        if (res.ok && data.success) {
          setAlbums(data.albums);
        } else {
          setError(data.message || "Failed to load albums");
        }
      } catch (err) {
        setError("Something went wrong");
      } finally {
        setLoading(false);
      }
    };

    fetchAlbums();
  }, [session, status]);

  if (loading) return <Loader />;
  if (error) return <p className="text-red-500">{error}</p>;

  return (
    <div className="container mx-auto p-4">
      <h2 className="text-2xl font-bold text-center">Wedding Albums</h2>
      {albums.length === 0 ? (
        <p className="text-center text-gray-500">No albums available</p>
      ) : (
        albums.map((album) => (
          <div key={album._id} className="my-6 border-b pb-4">
            <h3 className="text-xl font-semibold">{album.albumName}</h3>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-2">
              {album.photos.length > 0 ? (
                album.photos.map((photo) => (
                  <div key={photo._id} className="relative group">
                    <img
                      src={photo.fileURL}
                      alt={photo.fileName}
                      className="w-full h-40 object-cover rounded-md shadow-md"
                    />
                    <a
                      href={photo.fileURL}
                      download
                      className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 bg-black bg-opacity-50 text-white font-bold text-sm rounded-md"
                    >
                      Download
                    </a>
                  </div>
                ))
              ) : (
                <p className="col-span-4 text-gray-500">No photos available</p>
              )}
            </div>
          </div>
        ))
      )}
    </div>
  );
}
