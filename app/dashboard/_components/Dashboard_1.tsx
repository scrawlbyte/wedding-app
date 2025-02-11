"use client";
import { useRouter } from "next/navigation";
import { FaRegCircleUser } from "react-icons/fa6";
import { MdOutlineSegment } from "react-icons/md";
import { useSession } from "next-auth/react";
import { useEffect, useState } from "react";
import Loader from "../../loader/page";

export default function Dashboard_1() {
  const router = useRouter();
  const { data: session, status } = useSession();
  const [albumName, setAlbumName] = useState("");
  const [inviteLink, setInviteLink] = useState("");
  const [albums, setAlbums] = useState<{ albumName: string; inviteLink: string }[]>([]);
  const [error, setError] = useState("");
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null); // ✅ Clipboard Copy State

  useEffect(() => {
    if (!session && status !== "loading") {
      router.push("/login");
    } else if (session) {
      fetchAlbums();
    }
  }, [session, status, router]);

  if (status === "loading") return <Loader />;
  if (!session) return null;

  // ✅ Fetch user's albums
  const fetchAlbums = async () => {
    const res = await fetch("/api/album");
    const data = await res.json();
    if (data.success) {
      setAlbums(data.albums);
    }
  };

  // ✅ Invite Generate Function
  const generateInvite = async () => {
    setError("");
    if (!albumName.trim()) {
      setError("Album name cannot be empty!");
      return;
    }

    const response = await fetch("/api/invite-link-genrate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ albumName }),
    });

    const data = await response.json();
    if (data.success) {
      const newLink = `${window.location.origin}${data.inviteLink}`;
      setInviteLink(newLink);
      setAlbums([...albums, { albumName, inviteLink: newLink }]);
      setAlbumName("");
    } else {
      setError(data.error || "Something went wrong!");
    }
  };

  // ✅ Copy to Clipboard Function
  const copyToClipboard = async (link: string, index: number) => {
    try {
      await navigator.clipboard.writeText(link);
      setCopiedIndex(index);
      setTimeout(() => setCopiedIndex(null), 2000);
    } catch (err) {
      console.error("Failed to copy:", err);
    }
  };

  return (
    <div
      className="relative w-full h-screen max-h-screen bg-cover bg-center flex flex-col justify-center items-center text-center px-4 sm:px-8"
      style={{ backgroundImage: "url('/home_1.png')" }}
    >
      {/* Header */}
      <header className="absolute top-0 left-0 w-full flex justify-between items-center p-4">
        <MdOutlineSegment
          className="text-3xl sm:text-4xl cursor-pointer text-gray-700"
          onClick={() => router.push("/vertical-menu")}
        />
        <FaRegCircleUser
          className="text-2xl sm:text-3xl text-gray-700 cursor-pointer"
          onClick={() => router.push("/profile")}
        />
      </header>

      {/* Main Content */}
      <h2 className="text-xl sm:text-2xl lg:text-3xl text-black font-light">Your Wedding Video</h2>
      <p className="text-black mt-2 text-sm sm:text-base">Beginner just to become Architecturator</p>

      {/* Album Input */}
      <div className="mt-6 sm:mt-8">
        <input
          type="text"
          placeholder="Enter album name"
          value={albumName}
          onChange={(e) => setAlbumName(e.target.value)}
          className="p-3 sm:p-4 border rounded-md w-full"
        />
        {error && <p className="text-red-500 mt-2">{error}</p>}

        {/* Invite Button */}
        <button
          className="bg-white text-gray-800 p-3 sm:p-4 lg:p-6 rounded-lg hover:bg-opacity-30 transition w-full mt-3"
          onClick={generateInvite}
        >
          Create Album & Invite
        </button>
      </div>

      {/* Album List Table */}
      <div className="mt-6 w-full max-w-lg">
        <h3 className="text-lg font-semibold mb-2">Your Albums</h3>
        <table className="w-full border-collapse border border-gray-400">
          <thead>
            <tr className="bg-gray-200">
              <th className="border border-gray-400 p-2">Album Name</th>
              <th className="border border-gray-400 p-2">Invite Link</th>
              <th className="border border-gray-400 p-2">Copy</th>
            </tr>
          </thead>
          <tbody>
            {albums.map((album, index) => (
              <tr key={index} className="bg-white">
                <td className="border border-gray-400 p-2">{album.albumName}</td>
                <td className="border border-gray-400 p-2">
                  <a href={album.inviteLink} className="text-blue-600 underline">
                    {album.inviteLink}
                  </a>
                </td>
                <td className="border border-gray-400 p-2 text-center">
                  <button
                    onClick={() => copyToClipboard(album.inviteLink, index)}
                    className="bg-gray-400 text-white  rounded"
                  >
                    {copiedIndex === index ? "✔ Copied!" : "📋 Copy"}
                  </button>
                </td>
              </tr>
            ))}
            {albums.length === 0 && (
              <tr>
                <td colSpan={3} className="text-center text-gray-500 p-3">No albums found</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
