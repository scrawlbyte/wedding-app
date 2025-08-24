"use client";
import { HiArrowLeft, HiLockClosed, HiEye, HiEyeOff } from "react-icons/hi";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import axios from "axios";
import { useSession } from "next-auth/react";
import { motion } from "framer-motion";
import Loader from "../loader/page";

export default function ChangePassword() {
  const [popupVisible, setPopupVisible] = useState(false);
  const [showOldPassword, setShowOldPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [focusedField, setFocusedField] = useState<string | null>(null);

  const { data: session, status } = useSession();
  const router = useRouter();

  // 🛠 State for password fields & error handling
  const [passwords, setPasswords] = useState({
    oldPassword: "",
    newPassword: "",
    confirmPassword: "",
  });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  // ✅ Redirect if not authenticated
  useEffect(() => {
    if (status !== "authenticated") {
      router.push("/login");
    }
  }, [status, router]);

  if (status === "loading") return <Loader />;

  // 🛠 Handle input changes
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setPasswords({ ...passwords, [e.target.name]: e.target.value });
    setError(""); // Clear error on change
  };

  // ✅ Form validation
  const validateForm = () => {
    const { oldPassword, newPassword, confirmPassword } = passwords;

    if (!oldPassword || !newPassword || !confirmPassword) {
      return "All fields are required.";
    }
    if (newPassword.length < 6) {
      return "New password must be at least 6 characters.";
    }
    if (newPassword !== confirmPassword) {
      return "New passwords do not match.";
    }
    return "";
  };

  // 🛠 Handle form submission
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const validationError = validateForm();
    if (validationError) {
      setError(validationError);
      return;
    }

    setLoading(true);
    try {
      const res = await axios.post("api/change-password", {
        email: session?.user?.email,
        oldPassword: passwords.oldPassword,
        newPassword: passwords.newPassword,
      });
      if (res.data.success) {
        setPopupVisible(true);
        setTimeout(() => {
          setPopupVisible(false);
          router.push("/profile");
        }, 3000);
      } else {
        setError(res.data.message || "❌ Failed to change password.");
      }
      return;
    } catch (error: any) {
      if (error.response) {
        setError(error.response.data.message || "❌ Invalid credentials.");
      } else {
        setError("❌ Something went wrong. Please try again.");
      }
    }
    setLoading(false);
  };

  return (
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
        className="absolute top-6 left-6 z-20"
      >
        <motion.div
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.95 }}
          className="bg-white rounded-full p-3 shadow-lg cursor-pointer hover:shadow-xl transition-all duration-300 border border-amber-200"
          onClick={() => router.push("/profile")}
        >
          <HiArrowLeft className="text-xl text-amber-700" />
        </motion.div>
      </motion.div>

      {/* Success Popup */}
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
            className="bg-white p-6 rounded-2xl shadow-2xl max-w-sm w-full mx-4 text-center border border-green-100"
          >
            <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <HiLockClosed className="text-green-600 text-2xl" />
            </div>
            <h3 className="text-lg font-bold text-gray-800 mb-2">
              Password Updated!
            </h3>
            <p className="text-gray-600 text-sm mb-4">
              Your password has been successfully changed. Redirecting to
              profile...
            </p>
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => setPopupVisible(false)}
              className="px-6 py-2 bg-green-500 text-white font-semibold rounded-xl hover:bg-green-600 transition-colors duration-300"
            >
              OK
            </motion.button>
          </motion.div>
        </motion.div>
      )}

      {/* Main Content */}
      <div className="relative z-10 flex items-center justify-center min-h-screen p-4 md:p-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="w-full max-w-sm md:max-w-md lg:max-w-lg xl:max-w-xl"
        >
          <div className="bg-white/95 backdrop-blur-lg rounded-2xl md:rounded-3xl shadow-xl p-6 md:p-8 border border-amber-100/50">
            {/* Header */}
            <motion.div
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2, duration: 0.6 }}
              className="text-center mb-8"
            >
              <div className="flex justify-center mb-4">
                <div className="w-16 h-16 bg-amber-100 rounded-full flex items-center justify-center">
                  <HiLockClosed className="text-amber-600 text-3xl" />
                </div>
              </div>
              <h1 className="text-2xl md:text-3xl font-bold bg-gradient-to-r from-amber-700 to-orange-700 bg-clip-text text-transparent mb-2">
                Change Password
              </h1>
              <p className="text-gray-600 text-sm md:text-base">
                Update your password to keep your account secure
              </p>
            </motion.div>

            {/* Error Message */}
            {error && (
              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                className="bg-gradient-to-r from-red-400 to-red-500 text-white text-sm py-3 px-4 rounded-xl text-center shadow-lg mb-6"
              >
                {error}
              </motion.div>
            )}

            {/* Form */}
            <motion.form
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3, duration: 0.6 }}
              onSubmit={handleSubmit}
              className="space-y-5 md:space-y-4"
            >
              {/* Old Password */}
              <div className="relative">
                <HiLockClosed
                  className={`absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 transition-colors duration-300 ${
                    focusedField === "oldPassword"
                      ? "text-amber-600"
                      : "text-gray-400"
                  }`}
                />
                <input
                  type={showOldPassword ? "text" : "password"}
                  name="oldPassword"
                  placeholder="Enter your old password"
                  value={passwords.oldPassword}
                  onChange={handleInputChange}
                  className={`w-full pl-12 pr-12 py-4 md:py-3 border-2 rounded-xl text-gray-700 placeholder-gray-400 transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-amber-500/20 ${
                    focusedField === "oldPassword"
                      ? "border-amber-500 bg-amber-50/50"
                      : "border-gray-200 hover:border-amber-200"
                  }`}
                  onFocus={() => setFocusedField("oldPassword")}
                  onBlur={() => setFocusedField(null)}
                />
                <motion.button
                  type="button"
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.95 }}
                  className="absolute right-4 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-amber-600 transition-colors duration-300"
                  onClick={() => setShowOldPassword(!showOldPassword)}
                >
                  {showOldPassword ? (
                    <HiEyeOff className="text-xl" />
                  ) : (
                    <HiEye className="text-xl" />
                  )}
                </motion.button>
              </div>

              {/* New Password */}
              <div className="relative">
                <HiLockClosed
                  className={`absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 transition-colors duration-300 ${
                    focusedField === "newPassword"
                      ? "text-amber-600"
                      : "text-gray-400"
                  }`}
                />
                <input
                  type={showNewPassword ? "text" : "password"}
                  name="newPassword"
                  placeholder="Enter new password"
                  value={passwords.newPassword}
                  onChange={handleInputChange}
                  className={`w-full pl-12 pr-12 py-4 md:py-3 border-2 rounded-xl text-gray-700 placeholder-gray-400 transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-amber-500/20 ${
                    focusedField === "newPassword"
                      ? "border-amber-500 bg-amber-50/50"
                      : "border-gray-200 hover:border-amber-200"
                  }`}
                  onFocus={() => setFocusedField("newPassword")}
                  onBlur={() => setFocusedField(null)}
                />
                <motion.button
                  type="button"
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.95 }}
                  className="absolute right-4 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-amber-600 transition-colors duration-300"
                  onClick={() => setShowNewPassword(!showNewPassword)}
                >
                  {showNewPassword ? (
                    <HiEyeOff className="text-xl" />
                  ) : (
                    <HiEye className="text-xl" />
                  )}
                </motion.button>
              </div>

              {/* Confirm Password */}
              <div className="relative">
                <HiLockClosed
                  className={`absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 transition-colors duration-300 ${
                    focusedField === "confirmPassword"
                      ? "text-amber-600"
                      : "text-gray-400"
                  }`}
                />
                <input
                  type={showConfirmPassword ? "text" : "password"}
                  name="confirmPassword"
                  placeholder="Re-enter new password"
                  value={passwords.confirmPassword}
                  onChange={handleInputChange}
                  className={`w-full pl-12 pr-12 py-4 md:py-3 border-2 rounded-xl text-gray-700 placeholder-gray-400 transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-amber-500/20 ${
                    focusedField === "confirmPassword"
                      ? "border-amber-500 bg-amber-50/50"
                      : "border-gray-200 hover:border-amber-200"
                  }`}
                  onFocus={() => setFocusedField("confirmPassword")}
                  onBlur={() => setFocusedField(null)}
                />
                <motion.button
                  type="button"
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.95 }}
                  className="absolute right-4 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-amber-600 transition-colors duration-300"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                >
                  {showConfirmPassword ? (
                    <HiEyeOff className="text-xl" />
                  ) : (
                    <HiEye className="text-xl" />
                  )}
                </motion.button>
              </div>

              {/* Submit Button */}
              <motion.button
                type="submit"
                disabled={loading}
                whileHover={{ scale: 1.02, y: -2 }}
                whileTap={{ scale: 0.98 }}
                className={`w-full py-4 md:py-3 px-6 md:px-6 rounded-xl font-semibold text-white text-lg md:text-lg shadow-lg transition-all duration-300 ${
                  loading
                    ? "bg-gray-400 cursor-not-allowed"
                    : "bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 hover:shadow-xl border border-amber-400"
                }`}
              >
                {loading ? (
                  <div className="flex items-center justify-center">
                    <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2"></div>
                    Updating...
                  </div>
                ) : (
                  "Change Password"
                )}
              </motion.button>
            </motion.form>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
