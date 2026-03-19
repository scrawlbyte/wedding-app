"use client";
import { useRouter } from "next/navigation";
import {
  HiArrowLeft,
  HiUser,
  HiLockClosed,
  HiShieldCheck,
  HiDocumentText,
  HiTrash,
  HiLogout,
} from "react-icons/hi";
import { signOut } from "next-auth/react";
import Image from "next/image";
import { useSession } from "next-auth/react";
import { useEffect, useState } from "react";
import axios from "axios";
import { motion } from "framer-motion";
import Loader from "../../loader/page";

export default function Profile() {
  const [popupVisible, setPopupVisible] = useState(false);
  const [user, setUser] = useState({} as any);
  const { data: session, status } = useSession();
  const router = useRouter();

  useEffect(() => {
    if (status !== "loading" && !session) {
      router.push("/login");
    }
  }, [session, status, router]);

  useEffect(() => {
    const fetchUser = async () => {
      try {
        const response = await axios.get("/api/user");
        setUser(response.data.user);
      } catch (error) {
        console.error("Error fetching user:", error);
      }
    };

    fetchUser(); // Ensuring the promise is handled properly
  }, []);

  const deleteUser = async () => {
    try {
      const resUserDelete = await axios.delete("/api/user", {
        data: { email: user.email },
      });

      if (resUserDelete.status === 200) {
        await signOut({ redirect: false });
        router.push("/");
      }
      setPopupVisible(false);
    } catch (error) {
      console.error("Error deleting user:", error);
      alert("Failed to delete user");
    }
  };

  if (status === "loading") return <Loader />;
  if (!session) return null;

  return (
    <>
      <div className="min-h-screen bg-gradient-to-br from-amber-50 via-orange-50 to-yellow-50 relative overflow-hidden">
        {/* Background decorative elements */}
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute -top-20 md:-top-40 -right-20 md:-right-40 w-40 md:w-80 h-40 md:h-80 bg-amber-100 rounded-full mix-blend-multiply filter blur-xl opacity-20"></div>
          <div className="absolute -bottom-20 md:-bottom-40 -left-20 md:-left-40 w-40 md:w-80 h-40 md:h-80 bg-orange-100 rounded-full mix-blend-multiply filter blur-xl opacity-15"></div>
          <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-48 md:w-96 h-48 md:h-96 bg-yellow-100 rounded-full mix-blend-multiply filter blur-xl opacity-15"></div>
        </div>

        {/* Back button */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.6 }}
          className="back-button-container"
        >
          <motion.div
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.95 }}
            className="bg-white rounded-full p-3 shadow-lg cursor-pointer hover:shadow-xl transition-all duration-300 border border-amber-200"
            onClick={() => router.push("/home")}
          >
            <HiArrowLeft className="text-xl text-amber-700" />
          </motion.div>
        </motion.div>

        {/* Main Content */}
        <div className="relative z-10 flex items-center justify-center min-h-screen p-4 md:p-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="w-full max-w-sm md:max-w-md lg:max-w-lg xl:max-w-xl"
          >
            <div className="bg-white/95 backdrop-blur-lg rounded-2xl md:rounded-3xl shadow-xl p-6 md:p-8 border border-amber-100/50">
              {/* Profile Header */}
              <motion.div
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2, duration: 0.6 }}
                className="text-center mb-8"
              >
                <div className="flex justify-center mb-4">
                  <div className="relative w-24 h-24 md:w-28 md:h-28">
                    <Image
                      className="rounded-full border-4 border-amber-200 object-cover shadow-lg"
                      src={
                        user?.profile && user?.profile !== ""
                          ? user.profile
                          : "/user-picture.png"
                      }
                      alt="User Profile"
                      fill
                    />
                  </div>
                </div>
                <h1 className="text-2xl md:text-3xl font-bold bg-gradient-to-r from-amber-700 to-orange-700 bg-clip-text text-transparent mb-2">
                  {user?.firstName} {user?.lastName}
                </h1>
                <p className="text-gray-600 text-sm md:text-base">
                  {user?.email}
                </p>
              </motion.div>

              {/* Account Settings */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3, duration: 0.6 }}
                className="mb-6"
              >
                <h2 className="text-lg font-semibold text-gray-800 mb-4">
                  Account Settings
                </h2>

                <div className="space-y-3">
                  <motion.div
                    whileHover={{ scale: 1.02, x: 5 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => router.push("/update-profile")}
                    className="flex items-center p-4 bg-gray-50 hover:bg-amber-50 rounded-xl cursor-pointer transition-all duration-300 border border-gray-100 hover:border-amber-200"
                  >
                    <div className="flex-shrink-0 w-10 h-10 bg-amber-100 rounded-full flex items-center justify-center mr-4">
                      <HiUser className="text-amber-600 text-xl" />
                    </div>
                    <div className="flex-1">
                      <p className="font-semibold text-gray-800">
                        Update Profile
                      </p>
                      <p className="text-sm text-gray-500">
                        Update Name & picture
                      </p>
                    </div>
                    <HiArrowLeft className="text-gray-400 transform rotate-180" />
                  </motion.div>

                  <motion.div
                    whileHover={{ scale: 1.02, x: 5 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => router.push("/change-password")}
                    className="flex items-center p-4 bg-gray-50 hover:bg-amber-50 rounded-xl cursor-pointer transition-all duration-300 border border-gray-100 hover:border-amber-200"
                  >
                    <div className="flex-shrink-0 w-10 h-10 bg-amber-100 rounded-full flex items-center justify-center mr-4">
                      <HiLockClosed className="text-amber-600 text-xl" />
                    </div>
                    <div className="flex-1">
                      <p className="font-semibold text-gray-800">
                        Change Password
                      </p>
                      <p className="text-sm text-gray-500">
                        Change your password
                      </p>
                    </div>
                    <HiArrowLeft className="text-gray-400 transform rotate-180" />
                  </motion.div>
                </div>
              </motion.div>

              {/* More Options */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4, duration: 0.6 }}
                className="mb-6"
              >
                <h2 className="text-lg font-semibold text-gray-800 mb-4">
                  More
                </h2>

                <div className="space-y-3">
                  <motion.div
                    whileHover={{ scale: 1.02, x: 5 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => router.push("/data-protection")}
                    className="flex items-center p-4 bg-gray-50 hover:bg-amber-50 rounded-xl cursor-pointer transition-all duration-300 border border-gray-100 hover:border-amber-200"
                  >
                    <div className="flex-shrink-0 w-10 h-10 bg-amber-100 rounded-full flex items-center justify-center mr-4">
                      <HiShieldCheck className="text-amber-600 text-xl" />
                    </div>
                    <div className="flex-1">
                      <p className="font-semibold text-gray-800">
                        Data Protection
                      </p>
                      <p className="text-sm text-gray-500">
                        Data protection rules
                      </p>
                    </div>
                    <HiArrowLeft className="text-gray-400 transform rotate-180" />
                  </motion.div>

                  <motion.div
                    whileHover={{ scale: 1.02, x: 5 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => router.push("/privacy-policy")}
                    className="flex items-center p-4 bg-gray-50 hover:bg-amber-50 rounded-xl cursor-pointer transition-all duration-300 border border-gray-100 hover:border-amber-200"
                  >
                    <div className="flex-shrink-0 w-10 h-10 bg-amber-100 rounded-full flex items-center justify-center mr-4">
                      <HiDocumentText className="text-amber-600 text-xl" />
                    </div>
                    <div className="flex-1">
                      <p className="font-semibold text-gray-800">
                        Privacy Policy
                      </p>
                      <p className="text-sm text-gray-500">
                        Please carefully read
                      </p>
                    </div>
                    <HiArrowLeft className="text-gray-400 transform rotate-180" />
                  </motion.div>

                  <motion.div
                    whileHover={{ scale: 1.02, x: 5 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => router.push("/support")}
                    className="flex items-center p-4 bg-gray-50 hover:bg-amber-50 rounded-xl cursor-pointer transition-all duration-300 border border-gray-100 hover:border-amber-200"
                  >
                    <div className="flex-shrink-0 w-10 h-10 bg-amber-100 rounded-full flex items-center justify-center mr-4">
                      <HiDocumentText className="text-amber-600 text-xl" />
                    </div>
                    <div className="flex-1">
                      <p className="font-semibold text-gray-800">
                        Support & Feedback
                      </p>
                      <p className="text-sm text-gray-500">
                        Help and send feedback
                      </p>
                    </div>
                    <HiArrowLeft className="text-gray-400 transform rotate-180" />
                  </motion.div>

                  <motion.div
                    whileHover={{ scale: 1.02, x: 5 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => setPopupVisible(true)}
                    className="flex items-center p-4 bg-gray-50 hover:bg-red-50 rounded-xl cursor-pointer transition-all duration-300 border border-gray-100 hover:border-red-200"
                  >
                    <div className="flex-shrink-0 w-10 h-10 bg-red-100 rounded-full flex items-center justify-center mr-4">
                      <HiTrash className="text-red-600 text-xl" />
                    </div>
                    <div className="flex-1">
                      <p className="font-semibold text-red-800">
                        Delete Account
                      </p>
                      <p className="text-sm text-red-500">Account delete</p>
                    </div>
                    <HiArrowLeft className="text-red-400 transform rotate-180" />
                  </motion.div>
                </div>
              </motion.div>

              {/* Log Out Button */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.5, duration: 0.6 }}
                className="text-center"
              >
                <motion.button
                  whileHover={{ scale: 1.02, y: -2 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => signOut({ callbackUrl: "/login" })}
                  className="w-full py-4 px-6 rounded-xl font-semibold text-white text-lg shadow-lg transition-all duration-300 bg-gradient-to-r from-gray-500 to-gray-600 hover:from-gray-600 hover:to-gray-700 hover:shadow-xl border border-gray-400"
                >
                  <div className="flex items-center justify-center">
                    <HiLogout className="mr-2 text-xl" />
                    Log Out
                  </div>
                </motion.button>
              </motion.div>
            </div>
          </motion.div>
        </div>

        {/* Delete Account Popup */}
        {popupVisible && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 flex items-center justify-center z-50 backdrop-blur-md"
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="bg-white p-6 rounded-2xl shadow-2xl max-w-sm w-full mx-4 text-center border border-red-100"
            >
              <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <HiTrash className="text-red-600 text-2xl" />
              </div>
              <h3 className="text-lg font-bold text-gray-800 mb-2">
                Delete Account?
              </h3>
              <p className="text-gray-600 text-sm mb-6">
                Are you sure you want to delete your account? This action cannot
                be undone.
              </p>

              <div className="flex space-x-3">
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => setPopupVisible(false)}
                  className="flex-1 py-3 px-4 rounded-xl bg-gray-500 text-white font-semibold hover:bg-gray-600 transition-colors duration-300"
                >
                  Cancel
                </motion.button>
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={deleteUser}
                  className="flex-1 py-3 px-4 rounded-xl bg-red-500 text-white font-semibold hover:bg-red-600 transition-colors duration-300"
                >
                  Delete
                </motion.button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </div>
    </>
  );
}
