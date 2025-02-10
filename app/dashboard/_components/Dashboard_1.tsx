"use client";
import { useRouter } from "next/navigation"; 
import { FaRegCircleUser } from "react-icons/fa6";
import { MdOutlineSegment } from "react-icons/md";
import { useSession } from "next-auth/react";
import { useEffect, useState } from "react";
import Loader from "../../loader/page";
import WeddingVideo from "../../../components/WeddingVideo";
import WeddingFotoslide from "../../../components/WeddingFotoslide";

export default function Dashboard_1() {
 
  const router = useRouter();

  const { data: session, status } = useSession();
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
      className="relative w-full h-screen max-h-screen  bg-cover bg-center flex flex-col justify-center items-center text-center px-4 sm:px-8"
      style={{ backgroundImage: "url('/home_1.png')" }}
    >
      {/* Header */}
      <header className="absolute  top-0 left-0 w-full flex justify-between items-center p-4 ">
       <div>
       <MdOutlineSegment className="text-3xl sm:text-4xl cursor-pointer text-gray-700" onClick={()=> router.push("/vertical-menu")} />
       </div>
        <div
          className="text-2xl sm:text-3xl text-gray-700 cursor-pointer"
          onClick={() =>{
            router.push("/profile")}}
        >
          <FaRegCircleUser />
        </div>
      </header>

      {/* Main Content */}
      <h2 className="text-xl sm:text-2xl lg:text-3xl text-black font-light">Your Wedding Video</h2>
      <p className="text-black mt-2 text-sm sm:text-base">Beginner just to become Architecturator</p>

      {/* Buttons Section */}
      <div className=" mt-6 sm:mt-8">
        <button 
          className="bg-white  m-auto text-gray-800 p-3 sm:p-4 lg:p-6 rounded-lg hover:bg-opacity-30 transition w-full"
          onClick={() => setActiveComponent("wedding-video")}
        >
          Invite Your Friends
        </button>
      </div>

      

     
    </div>
  );
}
