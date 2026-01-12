"use client";

import { useRouter, usePathname } from "next/navigation";
import { FaRegCircleUser } from "react-icons/fa6";
import { MdOutlineSegment } from "react-icons/md";
import {
  HiHome,
  HiPhotograph,
  HiVideoCamera,
  HiTemplate,
} from "react-icons/hi";
import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import Image from "next/image";
import { useSession } from "next-auth/react";
import axios from "axios";
import React from "react";
import Navbar from "./vertical-navbar";

export function withLayout<T extends object>(
  WrappedComponent: React.ComponentType<T>
) {
  const WithLayoutComponent = (props: T) => {
    const router = useRouter();
    const pathname = usePathname();
    const [showNavbar, setShowNavbar] = useState(false);
    const [user, setUser] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const { data: session } = useSession();

    // Fetch user data for profile picture
    useEffect(() => {
      const fetchUser = async () => {
        if (session) {
          try {
            const response = await axios.get("/api/user");
            localStorage.setItem("userId", response.data.user._id);
            setUser(response.data.user);
          } catch (error) {
            console.error("Error fetching user:", error);
          } finally {
            setLoading(false);
          }
        } else {
          setLoading(false);
        }
      };

      fetchUser();
    }, [session]);

    const icons = [
      {
        path: "/home",
        icon: <HiHome className="text-2xl" />,
        label: "Home",
        activeIcon: <HiHome className="text-2xl" />,
      },
      {
        path: "/album",
        icon: <HiPhotograph className="text-2xl" />,
        label: "Album",
        activeIcon: <HiPhotograph className="text-2xl" />,
      },
      {
        path: "/template",
        icon: <HiTemplate className="text-2xl" />,
        label: "Templates",
        activeIcon: <HiTemplate className="text-2xl" />,
      },
      {
        path: "/videos",
        icon: <HiVideoCamera className="text-2xl" />,
        label: "Videos",
        activeIcon: <HiVideoCamera className="text-2xl" />,
      },
    ];

    // Guest-only pages: hide navigation elements
    const guestOnlyPages = ["/upload-photos", "/create-video"];
    const isGuestPage = guestOnlyPages.some(page => pathname.startsWith(page));

    return (
      <div className={`min-h-screen relative bg-gray-50 ${!isGuestPage ? "pb-20" : ""}`}>
        {/* Top Header - Hidden for guest pages */}
        {!isGuestPage && (
          <motion.header
            initial={{ y: -100, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ duration: 0.6, type: "spring", stiffness: 100 }}
            className="fixed top-0 left-0 w-full flex justify-between items-center p-2 z-40 bg-gradient-to-r from-amber-50 to-orange-50 backdrop-blur-sm shadow-sm border-b border-amber-200/50"
          >
            {/* Menu Button */}
            <motion.div
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className="relative p-2 cursor-pointer"
              onClick={() => setShowNavbar(true)}
            >
              <MdOutlineSegment className="text-xl sm:text-2xl text-amber-700 hover:text-amber-800 transition-colors duration-200" />
            </motion.div>

            {/* Profile Picture */}
            <motion.div
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className="relative cursor-pointer p-2"
              onClick={() => router.push("/profile")}
            >
              <div className="w-8 h-8 rounded-full border-2 border-amber-200 shadow-sm overflow-hidden bg-gradient-to-br from-amber-100 to-orange-100">
                {!loading && user?.profile ? (
                  <Image
                    src={`${user.profile}`}
                    alt="Profile"
                    fill
                    className="object-cover rounded-full"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center">
                    <FaRegCircleUser className="text-sm text-amber-600" />
                  </div>
                )}
              </div>
            </motion.div>
          </motion.header>
        )}

        {!isGuestPage && <Navbar isVisible={showNavbar} onClose={() => setShowNavbar(false)} />}

        <main
          className={`overflow-hidden ${!isGuestPage ? "pt-16" : ""}`}
          style={{ minHeight: isGuestPage ? "100vh" : "calc(100vh - 80px)" }}
        >
          <WrappedComponent {...props} />
        </main>

        {/* Bottom Navigation - Hidden for guest pages */}
        {!isGuestPage && (
          <motion.nav
            initial={{ y: 100, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{
              duration: 0.6,
              type: "spring",
              stiffness: 100,
              delay: 0.1,
            }}
            className="fixed bottom-0 left-0 w-full bg-gradient-to-r from-amber-50 to-orange-50 backdrop-blur-sm shadow-sm border-t border-amber-200/50 py-1.5 sm:py-2 z-50"
          >
            <div className="flex justify-around px-2 sm:px-4">
              {icons.map(({ path, icon, label }) => {
                const isActive = pathname === path;
                return (
                  <motion.button
                    key={path}
                    onClick={() => router.push(path)}
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.98 }}
                    className={`flex flex-col items-center text-xs p-1.5 sm:p-2 transition-all duration-200 relative group min-w-[50px] sm:min-w-[70px] ${
                      isActive ? "bg-amber-100/50 rounded-xl" : ""
                    }`}
                  >
                    {/* Active indicator dot - only on desktop */}
                    {isActive && (
                      <motion.div
                        layoutId="activeTab"
                        className="absolute -top-0.5 sm:-top-1 left-1/2 transform -translate-x-1/2 w-1 h-1 sm:w-1.5 sm:h-1.5 bg-amber-500 rounded-full"
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        transition={{ duration: 0.2 }}
                      />
                    )}

                    {/* Icon */}
                    <motion.div
                      animate={{
                        scale: isActive ? 1.15 : 1,
                      }}
                      transition={{ duration: 0.2 }}
                      className={`text-xl sm:text-2xl transition-colors duration-200 ${
                        isActive
                          ? "text-amber-500"
                          : "text-gray-500 group-hover:text-gray-700"
                      }`}
                    >
                      {icon}
                    </motion.div>

                    {/* Label - Hidden on mobile, visible on sm+ */}
                    <motion.span
                      className={`mt-0.5 sm:mt-1.5 text-[10px] sm:text-xs font-medium transition-colors duration-200 ${
                        isActive
                          ? "text-amber-500 font-semibold"
                          : "text-gray-500 group-hover:text-gray-700"
                      }`}
                    >
                      {label}
                    </motion.span>
                  </motion.button>
                );
              })}
            </div>
          </motion.nav>
        )}
      </div>
    );
  };

  return WithLayoutComponent;
}
