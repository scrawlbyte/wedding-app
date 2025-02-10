"use client";
import { useState, useEffect, lazy, Suspense } from "react";
import { FaHome, FaUser, FaVideo, FaImages, FaMusic, FaCog, FaHeart } from "react-icons/fa"; // Icons
import Loader from "../loader/page"; // Loader component

export default function DashboardPage() {
  const [activeDashboard, setActiveDashboard] = useState<number>(1);
  const [DashboardComponent, setDashboardComponent] = useState<React.ComponentType | null>(null);

  // Dynamically import dashboard component
  useEffect(() => {
    import(`./_components/Dashboard_${activeDashboard}`)
      .then((comp) => setDashboardComponent(() => comp.default))
      .catch((error) => console.error("Component load error:", error));
  }, [activeDashboard]);

  // Icons List
  const icons = [
    { id: 1, icon: <FaHome />, label: "Home" },
    { id: 2, icon: <FaUser />, label: "Profile" },
    { id: 3, icon: <FaVideo />, label: "Videos" },
    { id: 4, icon: <FaCog />, label: "Settings" },
  ];

  return (
    <div className="w-full h-screen flex flex-col justify-center items-center text-center relative">
      {/* Render Active Dashboard */}
      <div className="w-full h-full flex justify-center items-center">
        <Suspense fallback={<Loader />}>
          {DashboardComponent ? <DashboardComponent /> : <Loader />}
        </Suspense>
      </div>

      {/* Bottom Navigation Bar */}
      <div className="absolute bottom-0 left-0 w-full bg-white shadow-md py-2">
        <div className="flex justify-around">
          {icons.map(({ id, icon, label }) => (
            <button
              key={id}
              className={`flex flex-col items-center text-xs p-2 transition ${
                activeDashboard === id ? "text-blue-500" : "text-gray-500"
              }`}
              onClick={() => setActiveDashboard(id)}
            >
              <span className="text-xl">{icon}</span>
              <span>{label}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
