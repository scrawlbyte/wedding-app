"use client";
import { useRouter } from "next/navigation";
import { FaRegCircleUser } from "react-icons/fa6";
import { MdOutlineSegment } from "react-icons/md";
import { useSession } from "next-auth/react";
import { useEffect, useState } from "react";
import Loader from "../../loader/page";
import Imageban  from 'next/image';
import Navbar from "../../../components/vertical-navbar"
import html2canvas from 'html2canvas';
import Shot from 'next/image';
import Insta from 'next/image';
import Galleryico from 'next/image';
const takeScreenshot = () => {
  const element = document.getElementById('capture');
  if (!element) return; // Prevent null error

  html2canvas(element).then((canvas) => {
    const imgData = canvas.toDataURL('image/png');
    const link = document.createElement('a');
    link.download = 'screenshot.png';
    link.href = imgData;
    link.click();
  });
};
export default function UploadGallery() {
  const router = useRouter();
  const { data: session, status } = useSession();
  const [albumName, setAlbumName] = useState("");
  const [inviteLink, setInviteLink] = useState("");
  const [showNavbar, setShowNavbar] = useState(false);  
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

    const response = await fetch("/api/invite", {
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
    <div className="w-full min-h-screen bg-cover bg-center flex flex-col items-center  overflow-auto"
   
  >
    {/* Fixed Header */}
    <header className=" left-0 w-full flex justify-between items-center p-4 z-50">
        {/* Toggle Button */}
        <MdOutlineSegment
          className="text-3xl sm:text-4xl cursor-pointer text-gray-700"
          onClick={() => setShowNavbar(true)} // ✅ Navbar open karega
        />
        <FaRegCircleUser
          className="text-2xl sm:text-3xl text-gray-700 cursor-pointer"
          onClick={() => router.push("/profile")}
        />
      </header>

      

      {/* ✅ Navbar with Close Function */}
      <Navbar isVisible={showNavbar} onClose={() => setShowNavbar(false)} />
    {/* Main Content */}
  <div className="homebanner w-full min-h-screen bg-cover bg-center flex flex-col items-center sm:px-8 overflow-auto"  style={{ backgroundImage: "url('/gallerybanner.png')", backgroundPosition:"center" }}>
    <div className="mt-24 w-full max-w-4xl text-center home-content px-4" id="capture">
      <div className="grid grid-cols-1 gap-4 w-full insert-gallery">
          <Galleryico src="/galleryicon.png" 
            alt="shots" 
            width={40} 
            height={40}
          />   Import from gallery
      </div>
      <div className="grid grid-cols-2 gap-6">
           <div className="black-box w-full">
              <Insta src="/instagram.png" 
            alt="shots" 
            width={35} 
            height={35}
          /> 
            <p>Import from instagram</p></div> 
           <div className="black-box w-full">
          <button  onClick={takeScreenshot}>  <Shot src="/shot.png" 
            alt="shots" 
            width={32} 
            height={27}
          /> </button>
          <p>Take Screenshot</p>
          </div>
      </div>
    {/* Album Input */}
    {/* <div className="mt-6 sm:mt-8  mx-auto flex flex-col items-center gap-3 w-full max-w-md">
          <input
            type="text"
            placeholder="Enter album name"
            value={albumName}
            onChange={(e) => setAlbumName(e.target.value)}
            className="p-3 sm:p-4 w-full border rounded-md text-center "
          />
          {error && <p className="text-red-500">{error}</p>}

          {/* Invite Button */}
          {/* <button
            className="bg-white bg-opacity-80 text-gray-800 p-3 sm:p-4 w-full rounded-md hover:bg-opacity-50 transition text-lgv "
            onClick={generateInvite}
          >
            Create Album & Invite
          </button> */}
        {/* </div> } */}
      {/* Scrollable Albums List */}
      {/* <div className="mt-6 w-full max-w-lg mx-auto overflow-y-auto max-h-[calc(75vh-200px)]">
        <h3 className="text-lg font-semibold mb-2">Your Albums</h3>
  
        <div className="overflow-x-auto  rounded-lg p-4">
          <table className="w-full border-collapse border border-gray-400">
            <thead>
              <tr className="bg-gray-200 text-sm sm:text-base">
                <th className="border border-gray-400 p-2">Album Name</th>
                <th className="border border-gray-400 p-2">Invite Link</th>
                <th className="border border-gray-400 p-2">Copy</th>
              </tr>
            </thead>
            <tbody>
              {albums.map((album, index) => (
                <tr key={index} className="bg-white text-sm sm:text-base">
                  <td className="border border-gray-400 p-2">{album.albumName}</td>
                  <td className="border border-gray-400 p-2">
                    <a href={album.inviteLink} className="text-blue-600 underline break-all">{album.inviteLink}</a>
                  </td>
                  <td className="border border-gray-400 p-2 text-center">
                    <button onClick={() => copyToClipboard(album.inviteLink, index)}
                      className="bg-gray-400 text-white px-2 py-1 rounded">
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
      </div> */}
    </div>
  </div>
  </div>  

  );
}
