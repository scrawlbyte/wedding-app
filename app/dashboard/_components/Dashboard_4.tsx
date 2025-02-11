"use client";
import { useRouter } from "next/navigation";
import { FaRegCircleUser } from "react-icons/fa6";
import { MdOutlineSegment } from "react-icons/md";
import { useSession } from "next-auth/react";
import { useEffect, useState } from "react";
import Loader from "../../loader/page";
import WeddingVideo from "../../../components/WeddingVideo";
import WeddingFotoslide from "../../../components/WeddingFotoslide";

export default function Dashboard_4() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [activeComponent, setActiveComponent] = useState<string | null>(null);

  useEffect(() => {
    if (!session && status !== "loading") {
      router.push("/login");
    }
  }, [session, status, router]);

  if (status === "loading") return <Loader />;
  if (!session) return null;

  return (
    <div
      className="relative w-full h-screen max-h-screen overflow-hidden bg-cover bg-center flex flex-col justify-center items-center text-center px-4 sm:px-8"
      style={{ backgroundImage: "url('/home_4.png')" }}
    >
      {/* Header */}
      <header className="absolute top-0 left-0 w-full flex justify-between items-center p-4">
        <MdOutlineSegment className="text-3xl sm:text-4xl text-white cursor-pointer" onClick={()=> router.push("/vertical-menu")}  />
        <div
          className="text-2xl sm:text-3xl text-gray-500 cursor-pointer"
          onClick={() => router.push("/profile")}
        >
          <FaRegCircleUser />
        </div>
      </header>

      {/* Main Content */}
      <h2 className="text-xl sm:text-2xl lg:text-3xl text-white font-light">4444444444 Your Wedding Video</h2>
      <p className="text-white mt-2 text-sm sm:text-base">Beginner just to become Architecturator</p>

      {/* Buttons Section */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-6 sm:mt-8">
        <button
          className="bg-white bg-opacity-30 text-white p-3 sm:p-4 lg:p-6 rounded-lg hover:bg-opacity-50 transition w-full"
          onClick={() => setActiveComponent("wedding-video")}
        >
          Wedding Video
        </button>

        <button
          className="bg-white bg-opacity-30 text-white p-3 sm:p-4 lg:p-6 rounded-lg hover:bg-opacity-50 transition w-full"
          onClick={() => setActiveComponent("wedding-fotoslide")}
        >
          Wedding Fotoslide
        </button>
      </div>

      {/* Render Selected Component */}
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden">
        {activeComponent === "wedding-video" && <WeddingVideo />}
        {activeComponent === "wedding-fotoslide" && <WeddingFotoslide />}
      </div>


    </div>
  );
}
