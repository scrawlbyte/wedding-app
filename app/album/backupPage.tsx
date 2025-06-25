"use client";
import { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import Loader from "../loader/page";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { HiArrowLeft } from "react-icons/hi";
import { withLayout } from "../../components/withLayout";

function AlbumGallery() {
  const router = useRouter();
  const { data: session, status } = useSession();
  const [albums, setAlbums] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedAlbum, setSelectedAlbum] = useState<any | null>(null);

  useEffect(() => {
    if (!session) return router.push("/login");

    const fetchAlbums = async () => {
      try {
        const res = await fetch("/api/album");
        const data = await res.json();

        if (res.ok && data.success) {
          setAlbums(data.albums);
          router.replace("/album");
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
    <>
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
          <h2 className="text-2xl font-bold text-center">Wedding Albums</h2>
          {albums.length === 0 ? (
            <p className="text-center text-gray-500">No albums available</p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-6">
              {albums.map((album: any) => (
                <div
                  key={album._id}
                  className="bg-white shadow-lg rounded-lg overflow-hidden cursor-pointer hover:shadow-xl transition-transform duration-300 hover:scale-105"
                  onClick={() => setSelectedAlbum(album)}
                >
                  {/* ✅ Album Thumbnail */}
                  {album.photos.length > 0 && (
                    <Image
                      src={album.photos[0].fileURL}
                      alt={album.albumName}
                      width={400}
                      height={250}
                      className="w-full h-48 object-cover"
                    />
                  )}
                  <div className="p-4">
                    <h3 className="text-lg font-semibold">{album.albumName}</h3>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* ✅ Album Modal (Iframe Style) */}
      {selectedAlbum && (
        <div className="fixed inset-0 bg-black bg-opacity-60 flex overflow-auto justify-center items-center p-4 z-50">
          <div className="bg-white p-6 rounded-lg shadow-lg max-w-4xl w-full max-h-[80vh] overflow-y-auto relative">
            {/* ❌ Close Button */}
            <button
              className="absolute top-2 font-bold right-3 text-gray-500 hover:text-gray-700"
              onClick={() => setSelectedAlbum(null)}
            >
              X
            </button>

            <h2 className="text-xl font-bold mb-4">
              {selectedAlbum.albumName}
            </h2>

            <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
              {selectedAlbum.photos.map((photo: any) => (
                <div key={photo._id} className="relative group">
                  {/* ✅ Image */}
                  <Image
                    src={photo.fileURL}
                    alt={photo.fileName}
                    width={200}
                    height={200}
                    className="w-full h-32 object-cover rounded-lg"
                  />

                  {/* ✅ Hover par Download Button Show */}
                  <a
                    href={photo.fileURL}
                    download={photo.fileName}
                    className="absolute inset-0 flex items-center justify-center bg-black bg-opacity-50 text-white font-semibold rounded-lg opacity-0 group-hover:opacity-100 transition-opacity"
                  >
                    Download
                  </a>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </>
  );
}

export default withLayout(AlbumGallery);
