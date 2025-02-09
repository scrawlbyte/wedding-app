"use client";
import { HiArrowLeft } from "react-icons/hi";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import axios from "axios";
import { useSession } from "next-auth/react";
import Loader from "../loader/page";
import Error from "next/error";

export default function ChangePassword() {
  const [popupVisible, setPopupVisible] = useState(false);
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
      console.log("Response is success ",res.data)
      if (res.data.success) {
        setPopupVisible(true);
        setTimeout(() => {
          setPopupVisible(false);
          router.push("/profile");
        }, 3000)
      } else {
        setError(res.data.message || "❌ Failed to change password.");
      }
      return;
    } catch (error:any) {
      if (error.response) {
        setError(error.response.data.message || "❌ Invalid credentials.");
      } else {
        setError("❌ Something went wrong. Please try again.");
      }
    }
    setLoading(false);
  };

  return (
    <>
      {popupVisible && (
        <div className="fixed inset-0 flex items-center justify-center z-50 backdrop-blur-md">
           <div onClick={()=> setPopupVisible(false)} className="bg-gray-500 text-yello p-6 rounded-lg shadow-lg max-w-sm w-full text-center">
           <p className="font-bold">Password Updated</p>
           </div>
         
        </div>
      )}

      <div className="mt-10 ms-7 text-gray-400">
        <p onClick={() => router.push("/profile")} className="inline-block cursor-pointer">
          <HiArrowLeft className="text-xl" />
        </p>
      </div>

      <div className="flex flex-col items-center justify-center h-screen bg-white text-black p-6">
        <form onSubmit={handleSubmit} className="w-full max-w-md">
          <div className="p-3">
            <label htmlFor="oldPassword" className="mb-2 block">Enter your old password</label>
            <input
              id="oldPassword"
              type="password"
              name="oldPassword"
              value={passwords.oldPassword}
              onChange={handleInputChange}
              placeholder="Enter your old password"
              className="w-full rounded-2xl shadow-lg p-2 border border-gray-300 focus:outline-none focus:ring-2 focus:ring-gray-500"
            />
          </div>

          <div className="p-3">
            <label htmlFor="newPassword" className="mb-2 block">Enter New Password</label>
            <input
              id="newPassword"
              type="password"
              name="newPassword"
              value={passwords.newPassword}
              onChange={handleInputChange}
              placeholder="Enter New Password"
              className="w-full rounded-2xl shadow-lg p-2 border border-gray-300 focus:outline-none focus:ring-2 focus:ring-gray-500"
            />
          </div>

          <div className="p-3">
            <label htmlFor="confirmPassword" className="mb-2 block">Re-enter New Password</label>
            <input
              id="confirmPassword"
              type="password"
              name="confirmPassword"
              value={passwords.confirmPassword}
              onChange={handleInputChange}
              placeholder="Re-enter New Password"
              className="w-full rounded-2xl shadow-lg p-2 border border-gray-300 focus:outline-none focus:ring-2 focus:ring-gray-500"
            />
          </div>

          {error && <p className="text-red-500 text-sm text-center mt-2">{error}</p>}

          <div className="flex justify-center">
            <button
              type="submit"
              disabled={loading}
              className={`rounded-2xl bg-gray-500 text-white font-bold px-6 py-2 mt-3 transition-all duration-300 ${loading ? "opacity-50 cursor-not-allowed" : "hover:bg-gray-700 hover:shadow-lg hover:scale-105"
                }`}
            >
              {loading ? <Loader /> : "Change Password"}
            </button>
          </div>
        </form>
      </div>
    </>
  );
}
