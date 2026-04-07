"use client";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
  HiX,
  HiUser,
  HiHeart,
  HiLogout,
  HiInformationCircle,
  HiShoppingBag,
} from "react-icons/hi";
import { signOut } from "next-auth/react";
import Image from "next/image";
import { useState } from "react";

interface NavbarProps {
  isVisible: boolean;
  onClose: () => void;
}

export default function Navbar({ isVisible, onClose }: NavbarProps) {
  const router = useRouter();
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);

  const handleLogout = () => {
    signOut({ callbackUrl: "/login" });
  };

  const handleLogoutClick = () => {
    setShowLogoutConfirm(true);
  };

  const menuItems = [
    {
      icon: <HiUser className="text-xl" />,
      label: "Profile",
      onClick: () => {
        router.push("/profile");
        onClose();
      },
    },
    {
      icon: <HiHeart className="text-xl" />,
      label: "Wedding Info",
      onClick: () => {
        // TODO: Create wedding info form page
        router.push("/wedding-info");
        onClose();
      },
    },
    {
      icon: <HiShoppingBag className="text-xl" />,
      label: "Meine Käufe",
      onClick: () => {
        router.push("/purchase-history");
        onClose();
      },
    },
    {
      icon: <HiInformationCircle className="text-xl" />,
      label: "Short Notice",
      onClick: () => {
        router.push("/short-notice");
        onClose();
      },
    },
    {
      icon: <HiInformationCircle className="text-xl" />,
      label: "Support & Feedback",
      onClick: () => {
        router.push("/support");
        onClose();
      },
    },
  ];

  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.3 }}
          className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex"
          onClick={onClose}
        >
          {/* Sidebar */}
          <motion.div
            initial={{ x: -300 }}
            animate={{ x: 0 }}
            exit={{ x: -300 }}
            transition={{ duration: 0.3, type: "spring", stiffness: 100 }}
            className="bg-gradient-to-b from-amber-50 to-orange-50 h-screen w-80 relative shadow-2xl border-r border-amber-200/50"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="p-6 border-b border-amber-200/50">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 relative bg-gray-800 rounded-full p-1 shadow-md border border-gray-600">
                    <Image
                      src="/weddingLogo.png"
                      alt="Wedding Logo"
                      fill
                      className="object-contain"
                    />
                  </div>
                  <h2 className="text-xl font-bold bg-gradient-to-r from-amber-700 to-orange-700 bg-clip-text text-transparent">
                    Your Wedding Album
                  </h2>
                </div>
                <motion.button
                  whileHover={{ scale: 1.1, rotate: 90 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={onClose}
                  className="p-2 rounded-full bg-white/80 hover:bg-white shadow-md transition-all duration-200"
                >
                  <HiX className="text-xl text-amber-700" />
                </motion.button>
              </div>
              <p className="text-sm text-amber-600 font-medium">v1.0</p>
            </div>

            {/* Menu Items */}
            <div className="p-4 space-y-2">
              {menuItems.map((item, index) => (
                <motion.div
                  key={item.label}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.1, duration: 0.3 }}
                >
                  <motion.button
                    whileHover={{ scale: 1.02, x: 5 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={item.onClick}
                    className="w-full flex items-center space-x-3 p-4 rounded-xl transition-all duration-200 bg-white/60 hover:bg-white/80 text-amber-700 hover:text-amber-800 hover:shadow-md"
                  >
                    <div className="p-2 rounded-lg bg-amber-100/50">
                      {item.icon}
                    </div>
                    <span className="font-medium">{item.label}</span>
                  </motion.button>
                </motion.div>
              ))}
            </div>

            {/* Logout Button at Bottom */}
            <div className="absolute bottom-16 left-0 right-0 p-4">
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={handleLogoutClick}
                className="w-full flex items-center space-x-3 p-4 rounded-xl transition-all duration-200 bg-red-50 hover:bg-red-100 text-red-600 hover:text-red-700 hover:shadow-md border border-red-200/50"
              >
                <div className="p-2 rounded-lg bg-red-100/50">
                  <HiLogout className="text-xl" />
                </div>
                <span className="font-medium">Logout</span>
              </motion.button>
            </div>

            {/* Logout Confirmation Modal */}
            <AnimatePresence>
              {showLogoutConfirm && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="fixed inset-0 bg-black/50 backdrop-blur-sm z-60 flex items-center justify-center"
                >
                  <motion.div
                    initial={{ scale: 0.9, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    exit={{ scale: 0.9, opacity: 0 }}
                    transition={{ duration: 0.2 }}
                    className="bg-white rounded-2xl shadow-2xl max-w-sm w-full mx-4 p-6 border border-red-100"
                  >
                    <div className="text-center">
                      {/* Icon */}
                      <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
                        <HiLogout className="text-red-600 text-2xl" />
                      </div>

                      {/* Title */}
                      <h3 className="text-lg font-bold text-gray-800 mb-2">
                        Logout Confirmation
                      </h3>

                      {/* Message */}
                      <p className="text-gray-600 text-sm mb-6">
                        Are you sure you want to logout? You&apos;ll need to
                        sign in again to access your account.
                      </p>

                      {/* Buttons */}
                      <div className="flex space-x-3">
                        <motion.button
                          whileHover={{ scale: 1.05 }}
                          whileTap={{ scale: 0.95 }}
                          onClick={() => setShowLogoutConfirm(false)}
                          className="flex-1 py-3 px-4 rounded-xl bg-gray-500 text-white font-semibold hover:bg-gray-600 transition-colors duration-300"
                        >
                          Cancel
                        </motion.button>
                        <motion.button
                          whileHover={{ scale: 1.05 }}
                          whileTap={{ scale: 0.95 }}
                          onClick={handleLogout}
                          className="flex-1 py-3 px-4 rounded-xl bg-red-500 text-white font-semibold hover:bg-red-600 transition-colors duration-300"
                        >
                          Logout
                        </motion.button>
                      </div>
                    </div>
                  </motion.div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Footer */}
            <div className="absolute bottom-0 left-0 right-0 p-4 border-t border-amber-200/50 bg-white/40">
              <div className="flex items-center justify-center space-x-2 text-amber-600">
                <span className="text-sm font-medium">Wedding App v1.0</span>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
