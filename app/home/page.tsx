"use client";
import { useState } from "react";
import Loader from "../loader/page";
import Home_1 from "./_components/home_1";
import Dashboard_2 from "../album/page";
import Home_2 from "./_components/home_2";
import UserAlbums from "../collaboration/page";
import Navbar from "../../components/Navbar";
import VideosGallery from "../videos/page";

export default function DashboardPage() {
  const [activeDashboard, setActiveDashboard] = useState<number>(1);

  // Dashboard Mapping
  const renderDashboard = () => {
    switch (activeDashboard) {
      case 1:
        return <Home_1 />;
      case 2:
        return <Dashboard_2 />;
      case 3:
        return <VideosGallery />;
      case 4:
        return <UserAlbums />;
      default:
        return <Loader />;
    }
  };

  return (
    <div className="relative w-full min-h-screen  bg-cover bg-center flex flex-col justify-center items-center text-center"
    style={{ backgroundImage: "url('/home_1.png')" }}>
      {/* Render Active Dashboard */}
      <div className="w-full h-full flex justify-center items-center">
        {renderDashboard()}
      </div>

      {/* Sticky Navbar */}
      <Navbar activeDashboard={activeDashboard} setActiveDashboard={setActiveDashboard} />
    </div>
  );
}
