"use client";
import { useState } from "react";
import Loader from "../loader/page";
 
// Direct Imports
import Dashboard_1 from "./_components/Dashboard_1";
import Dashboard_2 from "../album/page";
import Dashboard_3 from "./_components/Dashboard_4";
import UserAlbums from "../collaboration/page";
import Navbar from "../../components/Navbar";

export default function DashboardPage() {
  const [activeDashboard, setActiveDashboard] = useState<number>(1);

  // Dashboard Mapping
  const renderDashboard = () => {
    switch (activeDashboard) {
      case 1:
        return <Dashboard_1 />;
      case 2:
        return <Dashboard_2 />;
      case 3:
        return <Dashboard_3 />;
      case 4:
        return <UserAlbums />;
      default:
        return <Loader />;
    }
  };

  return (
    <div className="w-full h-screen flex flex-col justify-center items-center text-center relative">
      {/* Render Active Dashboard */}
      <div className="w-full h-full flex justify-center items-center">
        {renderDashboard()}
      </div>

      {/* Sticky Navbar */}
      <Navbar activeDashboard={activeDashboard} setActiveDashboard={setActiveDashboard} />
    </div>
  );
}
