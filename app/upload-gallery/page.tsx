"use client";
import { useState } from "react";
import Loader from "../loader/page";
import UploadGallery from "./_components/gallery";
import Dashboard_2 from "../album/page";
import UserAlbums from "../collaboration/page";
import Navbar from "../../components/Navbar";

export default function DashboardPage() {
  const [activeDashboard, setActiveDashboard] = useState<number>(1);

  // Dashboard Mapping
  const renderDashboard = () => {
    switch (activeDashboard) {
      case 1:
        return <UploadGallery />;
      case 2:
        return <Dashboard_2 />;
      case 3:
        return <UserAlbums />;
      default:
        return <Loader />;
    }
  };

  return (
    <div className="relative w-full   bg-cover bg-center flex flex-col justify-center items-center text-center"
    >
      {/* Render Active Dashboard */}
      <div className="w-full h-full flex justify-center items-center">
        {renderDashboard()}
      </div>

      {/* Sticky Navbar */}
      <Navbar activeDashboard={activeDashboard} setActiveDashboard={setActiveDashboard} />
    </div>
  );
}
