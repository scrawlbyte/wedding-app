"use client";
import { HiArrowLeft } from "react-icons/hi";
import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import axios from "axios";
import { useSession } from "next-auth/react";
import Image from "next/image";
import { CiCamera } from "react-icons/ci";
import Loader from "../loader/page";

export default function UserProfile() {
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const [user, setUser] = useState({
    firstName: "",
    lastName: "",
    email: "",
    profile: "",
  });

  const inputRef = useRef<any>(null);
  const [loading, setLoading] = useState(true);
  const { data: session, status } = useSession();
  const router = useRouter();

  useEffect(() => {
    if (status !== "authenticated" && session) {
      router.push("/update-profile");
    }
  }, [session, status, router]);

  const getUser = async () => {
    const userData = await userExist();
    setUser(userData.data.user);
    setLoading(false);
  };

  useEffect(() => {
    if (status === "authenticated" && session) {
      getUser();
    }
  }, [session, status]);

  if (status === "loading") return <Loader />;

  const userExist = async () => {
    const resUserExists = await axios.get("/api/user", {});
    return resUserExists;
  };

  const handleInputChange = (e: any) => {
    const { name, value } = e.target;
    setUser({ ...user, [name]: value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null); // Reset error message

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
        router.push("/profile");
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
    }
  };

  function uploadProfilePicture(e: React.ChangeEvent<HTMLInputElement>) {
    const selectedFile = e.target.files?.[0];

    if (selectedFile) {
      const maxSize = 5 * 1024 * 1024; // 5MB
      const allowedTypes = ["image/jpeg", "image/png", "image/gif"];

      if (!allowedTypes.includes(selectedFile.type)) {
        setErrorMessage("Invalid file type! Only JPG, PNG, and GIF allowed.");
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
        return;
      }

      setFile(selectedFile);
      setPreview(URL.createObjectURL(selectedFile));
      setErrorMessage(null); // Reset error if file is valid
    }
  }

  if (!session || loading) return <div>Loading...</div>;

  return (
    <>
      <div className="mt-10 ms-7 text-gray-400">
        <p
          onClick={() => router.push("/profile")}
          className="inline-block cursor-pointer"
        >
          <HiArrowLeft className="text-xl" />
        </p>
      </div>

      <input
        ref={inputRef}
        className="hidden"
        type="file"
        onChange={uploadProfilePicture}
        name="profilePic"
        id="profilePicInput"
      />

      <div className="flex flex-col items-center justify-center h-screen bg-white text-black p-6">
        <div className="flex relative">
          <div className="relative w-24 h-24 border-3 border-red-600">
            {preview ? (
              <Image
                src={preview}
                alt="Preview"
                fill
                className="rounded-full border-2 object-cover border-gray-600"
              />
            ) : (
              <Image
                className="rounded-full border-2 object-cover border-gray-600"
                src={user?.profile || "/user-picture.png"}
                alt="User Profile"
                fill
              />
            )}
          </div>
          <div className="absolute top-0 right-0">
            <CiCamera
              className="m-0 mt-14 bg-slate-400 text-3xl rounded-full p-1 cursor-pointer"
              onClick={() => inputRef.current.click()}
            />
          </div>
        </div>

        <h5 className="font-bold mt-2">
          {user?.firstName || ""} {user?.lastName || ""}
        </h5>
        <p className="text-md my-2 text-gray-400">{user?.email || ""}</p>

        {errorMessage && (
          <p className="text-red-500 font-semibold my-2">{errorMessage}</p>
        )}

        <form onSubmit={handleSubmit}>
          <div>
            <div className="p-3 mx-3 flex justify-center">
              <input
                type="text"
                name="firstName"
                className="rounded-2xl shadow-lg"
                value={user?.firstName || ""}
                onChange={handleInputChange}
              />
            </div>
            <div className="p-3 mx-3 flex justify-center">
              <input
                type="text"
                name="lastName"
                className="rounded-2xl shadow-lg"
                value={user?.lastName || ""}
                onChange={handleInputChange}
              />
            </div>
            <div className="p-3 mx-3 flex justify-center">
              <input
                type="text"
                name="email"
                className="rounded-2xl shadow-lg text-gray-500"
                value={user?.email || ""}
                disabled
              />
            </div>

            <div className="flex justify-center">
              <button
                type="submit"
                className="rounded-2xl bg-gray-500 text-white font-bold px-6 py-2 mt-3 
             hover:bg-gray-700 hover:scale-105 transition-all duration-300"
              >
                Update
              </button>
            </div>
          </div>
        </form>
      </div>
    </>
  );
}
