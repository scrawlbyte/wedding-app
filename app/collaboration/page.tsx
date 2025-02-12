"use client";
import { useState, useEffect } from "react";
import Loader from "../loader/page";
export default function UserAlbums() {
  const [albums, setAlbums] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchUserAlbums = async () => {
      const res = await fetch("/api/collaborator");
      const data = await res.json();
      if (data.success) {
        setAlbums(data.albums);
      }
      setLoading(false);
    };
    fetchUserAlbums();
  }, []);

  return (
    <div
      className="w-full h-screen bg-cover bg-center flex flex-col items-center justify-center text-center sm:px-8"
      style={{ backgroundImage: "url('/home_3.png')" }}
    >
      <h2 className="text-2xl font-bold mb-4">Your Collaborated Albums</h2>

      {loading ? (
       <Loader/>
      ) : albums.length > 0 ? (
        <div className="bg-white bg-opacity-80 p-2  hover:bg-opacity-50 rounded-md shadow-md">
          {albums.map((album:any) => (
            <div key={album._id} className="px-2">
              <a
                href={`${album.inviteLink}`}
                className=""
              >
                {album.albumName}
              </a>
            </div>
           
          ))}
        </div>
      ) : (
        <p className="text-white">No albums found.</p>
      )}
    </div>
  );
}
 