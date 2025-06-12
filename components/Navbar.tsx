"use client";

import { FaHome, FaUser, FaVideo, FaCog } from "react-icons/fa";
import { TbPhotoSquareRounded } from "react-icons/tb";
import { FcInvite } from "react-icons/fc";
interface NavbarProps {
  activeDashboard: number;
  setActiveDashboard: (id: number) => void;
}

export default function 
Navbar({ activeDashboard, setActiveDashboard }: NavbarProps) {
  const icons = [
    { id: 1, icon: <FaHome />, label: "Home" },
    { id: 2, icon: <TbPhotoSquareRounded />, label: "Album" },
    { id: 3, icon: <FaVideo />, label: "Videos" },
    { id: 4, icon: <FcInvite />, label: "Collaboration" },
  ];

  return (
    <div className="fixed bottom-0 left-0 w-full bg-white shadow-md py-2">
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
  );
}
