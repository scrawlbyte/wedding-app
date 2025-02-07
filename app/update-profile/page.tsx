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

  const [user, setUser] = useState({
    firstName: "",
    lastName: "",
    email: "",
    profile: ""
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

  useEffect(() => {
    if (status === "authenticated" && session) {
      getUser();
    }
  }, [session]);
if (status === "loading") return (<>
  <Loader/>
  </>);

  const userExist = async () => {
    const resUserExists = await axios.post("/api/user-exists", {
      email: session?.user?.email,
    });
    return resUserExists;
  };

  const getUser = async () => {
    const userData = await userExist();
    setUser(userData.data.user);   
    setLoading(false);   
  };

  const handleInputChange = (e: any) => {
    const { name, value } = e.target;
    setUser({ ...user, [name]: value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const formData = new FormData();
      formData.append("firstName", user.firstName);
      formData.append("lastName", user.lastName);
      formData.append("email", user.email);
      if (file) {
        formData.append("file", file);
      }
  
      const res = await axios.put("/api/update-user", formData, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      });
  
      if (res.data.success) {
        alert("User profile updated successfully!");
      } else {
        alert("Error updating user profile.");
      }
    } catch (error) {
      console.error("❌ Error:", error);
      alert("Error updating user profile.");
    }
  };
  
  if (!session || loading) return <div>Loading...</div>; 
  console.log(user)

  function uploadProfilePicture(e: React.FormEvent) {
    alert("click on profile")
    const selectedFile = e.target.files?.[0];
    if (selectedFile) {
      setFile(selectedFile);
      setPreview(URL.createObjectURL(selectedFile));  
    }

  }

  return (
    <>
    <div className="mt-10 ms-7 text-gray-400">
          
          <p onClick={() => {
                router.push("/profile")}} className="inline-block">
          <HiArrowLeft className="text-xl" />
          </p>
          </div>
      <input ref={inputRef} className="hidden" type="file" onChange={(e) => {
        console.log(e)
        uploadProfilePicture(e);
      }} name="profilePic" id="profilePicInput" />



      <div className="flex flex-col items-center justify-center h-screen bg-white text-black p-6">
        <div className="flex relative">
          <div className="relative w-24 h-24 border-3 border-red-600">
            {preview ? <Image src={ preview } alt="Preview" fill className="rounded-full border-2 object-cover border-gray-600"/> : 
             <Image
              className="rounded-full border-2 object-cover border-gray-600"
              src={user?.profile || "/user-picture.png"}
              alt="User Profile"
              fill
            />}
          </div>
          <div className="absolute top-0 right-0  ">
            <CiCamera className="m-0 mt-14 bg-slate-400 text-3xl rounded-full p-1 cursor-pointer" onClick={() => inputRef.current.click()} />
          </div>

        </div>
        <h5 className="font-bold mt-2">{user?.firstName || ""} {user?.lastName || ""}</h5>
        <p className="text-md my-2 text-gray-400">{user?.email || ""}</p>

        <form onSubmit={handleSubmit}>
          <div>
            <div className="p-3 mx-3 flex justify-center align-baseline">
              <input
                type="text"
                name="firstName"
                className="rounded-2xl shadow-lg"
                value={user?.firstName || ""}  
                onChange={handleInputChange}
              />
            </div>
            <div className="p-3 mx-3 flex justify-center align-baseline">
              <input
                type="text"
                name="lastName"
                className="rounded-2xl shadow-lg"
                value={user?.lastName || ""}  
                onChange={handleInputChange}
              />
            </div>
            <div className="p-3 mx-3 flex justify-center align-baseline">
              <input
                type="text"
                name="email"
                className="rounded-2xl shadow-lg text-gray-500"
                value={user?.email || ""}  
                disabled
                onChange={handleInputChange}
              />
            </div>

            <div className="flex justify-center">
              <button
                type="submit"
                className="rounded-2xl bg-gray-500 text-white font-bold px-6 py-2 mt-3"
              >
                Update
              </button>
            </div>
          </div>
        </form>
      </div></>
  );
}