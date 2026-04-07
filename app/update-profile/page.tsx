"use client";
import { HiArrowLeft, HiUser, HiMail, HiCamera } from "react-icons/hi";
import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import axios from "axios";
import { useSession } from "next-auth/react";
import Image from "next/image";
import { motion } from "framer-motion";
import Loader from "../loader/page";

export default function UserProfile() {
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [focusedField, setFocusedField] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [user, setUser] = useState({
    firstName: "",
    lastName: "",
    email: "",
    profile: "",
  });

  const inputRef = useRef<HTMLInputElement | null>(null);
  const [loading, setLoading] = useState(true);
  const { data: session, status } = useSession();
  const router = useRouter();

  /** Reset file input so the picker opens again (same file re-select works; fixes return navigation). */
  const resetFileInput = () => {
    if (inputRef.current) {
      inputRef.current.value = "";
    }
  };

  const openProfileFilePicker = () => {
    resetFileInput();
    inputRef.current?.click();
  };

  const previewRef = useRef<string | null>(null);
  useEffect(() => {
    previewRef.current = preview;
  }, [preview]);

  useEffect(() => {
    resetFileInput();
  }, []);

  useEffect(() => {
    return () => {
      const url = previewRef.current;
      if (url?.startsWith("blob:")) {
        URL.revokeObjectURL(url);
      }
    };
  }, []);

  // Define userExist function before using it
  const userExist = async () => {
    const resUserExists = await axios.get("/api/user", {});
    return resUserExists;
  };

  useEffect(() => {
    if (status !== "authenticated" && session) {
      router.push("/update-profile");
    }
  }, [session, status, router]);

  useEffect(() => {
    const getUser = async () => {
      const userData = await userExist();
      setUser(userData.data.user);
      setLoading(false);
    };

    if (status === "authenticated" && session) {
      getUser();
    }
  }, [session, status]);


  // Show loader until both session and user data are ready
  if (status === "loading" || loading || !user?.firstName) {
    return <Loader />;
  }

  // Redirect if not authenticated
  if (!session) {
    router.push("/login");
    return null;
  }

  const handleInputChange = (e: any) => {
    const { name, value } = e.target;
    setUser({ ...user, [name]: value });
    setErrorMessage(null);
    setSuccessMessage(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setSuccessMessage(null);
    setIsSubmitting(true);

    try {
      const formData = new FormData();
      formData.append("firstName", user.firstName);
      formData.append("lastName", user.lastName);
      formData.append("email", user.email);
      if (file) {
        formData.append("file", file);
      }

      const res = await axios.put("/api/user", formData, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      });

      if (res.data.success) {
        setSuccessMessage("Profile updated successfully!");
        setTimeout(() => {
          router.push("/profile");
        }, 2000);
      } else {
        setErrorMessage(res.data.message);
      }
    } catch (error: any) {
      console.error("❌ Error:", error);
      if (error.response) {
        setErrorMessage(
          error.response.data.message || "Unknown error occurred"
        );
      } else {
        setErrorMessage("Network error. Please try again.");
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  function uploadProfilePicture(e: React.ChangeEvent<HTMLInputElement>) {
    const selectedFile = e.target.files?.[0];

    if (selectedFile) {
      const maxSize = 5 * 1024 * 1024; // 5MB
      const allowedTypes = ["image/jpeg", "image/png", "image/gif"];

      if (!allowedTypes.includes(selectedFile.type)) {
        setErrorMessage("Invalid file type! Only JPG, PNG, and GIF allowed.");
        resetFileInput();
        return;
      }
      if (selectedFile.size > maxSize) {
        setErrorMessage(
          `File size too large! Max: 5MB, Uploaded: ${(
            selectedFile.size /
            1024 /
            1024
          ).toFixed(2)}MB`
        );
        resetFileInput();
        return;
      }

      setPreview((prev) => {
        if (prev?.startsWith("blob:")) URL.revokeObjectURL(prev);
        return URL.createObjectURL(selectedFile);
      });
      setFile(selectedFile);
      setErrorMessage(null);
      setSuccessMessage(null);
    }
    // Allow choosing the same file again next time
    resetFileInput();
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.3 }}
      className="min-h-screen bg-gradient-to-br from-amber-50 via-orange-50 to-yellow-50 relative overflow-hidden"
    >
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
          onClick={() => router.push("/profile")}
        >
          <HiArrowLeft className="text-xl text-amber-700" />
        </motion.div>
      </motion.div>

      {/* Hidden file input — no `capture` so mobile can pick from gallery or files */}
      <input
        ref={inputRef}
        className="hidden"
        type="file"
        onChange={uploadProfilePicture}
        name="profilePic"
        id="profilePicInput"
        accept="image/jpeg,image/png,image/gif,.jpg,.jpeg,.png,.gif"
      />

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
              {/* <div className="flex justify-center mb-4">
                <div className="w-16 h-16 bg-amber-100 rounded-full flex items-center justify-center">
                  <HiUser className="text-amber-600 text-3xl" />
                </div>
              </div> */}
              <h1 className="text-2xl md:text-3xl font-bold bg-gradient-to-r from-amber-700 to-orange-700 bg-clip-text text-transparent mb-2">
                Update Profile
              </h1>
              <p className="text-gray-600 text-sm md:text-base">Update your name and profile picture</p>
            </motion.div>

            {/* Profile Picture Section */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3, duration: 0.6 }}
              className="text-center mb-8"
            >
              <div className="relative inline-block">
                <button
                  type="button"
                  className="relative w-24 h-24 md:w-28 md:h-28 rounded-full border-4 border-amber-200 shadow-lg overflow-hidden cursor-pointer focus:outline-none focus:ring-2 focus:ring-amber-500 focus:ring-offset-2"
                  onClick={openProfileFilePicker}
                  aria-label="Choose profile picture from files or gallery"
                >
                  {preview ? (
                    <Image
                      src={preview}
                      alt="Preview"
                      fill
                      className="object-cover"
                      sizes="(max-width: 768px) 96px, 112px"
                    />
                  ) : (
                    <Image
                      className="object-cover"
                      src={user?.profile && user?.profile !== "" ? `${process.env.NEXT_PUBLIC_BASE_URL}${user?.profile}` :  "/user-picture.png"}
                      alt="User Profile"
                      fill
                      sizes="(max-width: 768px) 96px, 112px"
                    />
                  )}
                </button>
                <motion.button
                  type="button"
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.95 }}
                  className="absolute -bottom-2 -right-2 w-10 h-10 bg-amber-500 rounded-full flex items-center justify-center shadow-lg hover:bg-amber-600 transition-colors duration-300 z-10"
                  onClick={(e) => {
                    e.stopPropagation();
                    openProfileFilePicker();
                  }}
                  aria-label="Change profile picture"
                >
                  <HiCamera className="text-white text-xl" />
                </motion.button>
              </div>
              <p className="text-sm text-gray-500 mt-2">
                Tap the photo or camera to choose an image from your files or gallery
              </p>
              <button
                type="button"
                onClick={openProfileFilePicker}
                className="mt-2 text-sm font-semibold text-amber-700 hover:text-amber-800 underline"
              >
                Choose photo from files
              </button>
            </motion.div>

            {/* Messages */}
            {errorMessage && (
              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                className="bg-gradient-to-r from-red-400 to-red-500 text-white text-sm py-3 px-4 rounded-xl text-center shadow-lg mb-4"
              >
                {errorMessage}
              </motion.div>
            )}

            {successMessage && (
              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                className="bg-gradient-to-r from-green-400 to-green-500 text-white text-sm py-3 px-4 rounded-xl text-center shadow-lg mb-4"
              >
                {successMessage}
              </motion.div>
            )}

            {/* Form */}
            <motion.form
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4, duration: 0.6 }}
              onSubmit={handleSubmit}
              className="space-y-5 md:space-y-4"
            >
              {/* First Name */}
              <div className="relative">
                <HiUser className={`absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 transition-colors duration-300 ${focusedField === 'firstName' ? 'text-amber-600' : 'text-gray-400'
                  }`} />
                <input
                  type="text"
                  name="firstName"
                  placeholder="First Name"
                  value={user?.firstName || ""}
                  onChange={handleInputChange}
                  className={`w-full pl-12 pr-4 py-4 md:py-3 border-2 rounded-xl text-gray-700 placeholder-gray-400 transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-amber-500/20 ${focusedField === 'firstName'
                      ? 'border-amber-500 bg-amber-50/50'
                      : 'border-gray-200 hover:border-amber-200'
                    }`}
                  onFocus={() => setFocusedField('firstName')}
                  onBlur={() => setFocusedField(null)}
                />
              </div>

              {/* Last Name */}
              <div className="relative">
                <HiUser className={`absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 transition-colors duration-300 ${focusedField === 'lastName' ? 'text-amber-600' : 'text-gray-400'
                  }`} />
                <input
                  type="text"
                  name="lastName"
                  placeholder="Last Name"
                  value={user?.lastName || ""}
                  onChange={handleInputChange}
                  className={`w-full pl-12 pr-4 py-4 md:py-3 border-2 rounded-xl text-gray-700 placeholder-gray-400 transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-amber-500/20 ${focusedField === 'lastName'
                      ? 'border-amber-500 bg-amber-50/50'
                      : 'border-gray-200 hover:border-amber-200'
                    }`}
                  onFocus={() => setFocusedField('lastName')}
                  onBlur={() => setFocusedField(null)}
                />
              </div>

              {/* Email (Disabled) */}
              <div className="relative">
                <HiMail className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400" />
                <input
                  type="email"
                  name="email"
                  placeholder="Email"
                  value={user?.email || ""}
                  disabled
                  className="w-full pl-12 pr-4 py-4 md:py-3 border-2 rounded-xl text-gray-500 bg-gray-100 border-gray-200 cursor-not-allowed"
                />
              </div>

              {/* Submit Button */}
              <motion.button
                type="submit"
                disabled={isSubmitting}
                whileHover={{ scale: 1.02, y: -2 }}
                whileTap={{ scale: 0.98 }}
                className={`w-full py-4 md:py-3 px-6 md:px-6 rounded-xl font-semibold text-white text-lg md:text-lg shadow-lg transition-all duration-300 ${isSubmitting
                    ? 'bg-gray-400 cursor-not-allowed'
                    : 'bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 hover:shadow-xl border border-amber-400'
                  }`}
              >
                {isSubmitting ? (
                  <div className="flex items-center justify-center">
                    <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2"></div>
                    Updating...
                  </div>
                ) : (
                  'Update Profile'
                )}
              </motion.button>
            </motion.form>
          </div>
        </motion.div>
      </div>
    </motion.div>
  );
}
