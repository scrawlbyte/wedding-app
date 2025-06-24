"use client";

import { useRouter, usePathname } from "next/navigation";
import { FaHome, FaVideo } from "react-icons/fa";
import { TbPhotoSquareRounded } from "react-icons/tb";
import { FcInvite } from "react-icons/fc";
import { FaRegCircleUser } from "react-icons/fa6";
import { MdOutlineSegment } from "react-icons/md";
import { useState } from "react";

import React from "react";
import Navbar from "./vertical-navbar";

export function withLayout<T extends object>(
  WrappedComponent: React.ComponentType<T>
) {
  const WithLayoutComponent = (props: T) => {
    const router = useRouter();
    const pathname = usePathname();
    const [showNavbar, setShowNavbar] = useState(false);

    const icons = [
      { path: "/home", icon: <FaHome />, label: "Home" },
      { path: "/album", icon: <TbPhotoSquareRounded />, label: "Album" },
      { path: "/videos", icon: <FaVideo />, label: "Videos" },
      { path: "/template", icon: <FcInvite />, label: "Templates" },
    ];

    return (
      <div className="min-h-screen pb-16 relative">
        {/* Top Header */}
        <header className="fixed top-0 left-0 w-full flex justify-between items-center p-4 bg-white z-40 shadow-md">
          <MdOutlineSegment
            className="text-3xl sm:text-4xl cursor-pointer text-gray-700"
            onClick={() => setShowNavbar(true)}
          />
          <FaRegCircleUser
            className="text-2xl sm:text-3xl text-gray-700 cursor-pointer"
            onClick={() => router.push("/profile")}
          />
        </header>

        <Navbar isVisible={showNavbar} onClose={() => setShowNavbar(false)} />

        <main
          className="overflow-hidden"
          style={{ height: "calc(100vh - 68px)" }}
        >
          <WrappedComponent {...props} />
        </main>

        <nav className="fixed bottom-0 left-0 w-full bg-white shadow-md py-2 z-40">
          <div className="flex justify-around">
            {icons.map(({ path, icon, label }) => (
              <button
                key={path}
                onClick={() => router.push(path)}
                className={`flex flex-col items-center text-xs p-2 transition ${
                  pathname === path ? "text-blue-500" : "text-gray-500"
                }`}
              >
                <span className="text-xl">{icon}</span>
                <span>{label}</span>
              </button>
            ))}
          </div>
        </nav>
      </div>
    );
  };

  return WithLayoutComponent;
}
