"use client";
import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import axios from "axios";
import { useSession } from "next-auth/react";
import Image from "next/image";
import { CiCamera } from "react-icons/ci";
export default function UserProfile() {
  const [profilePic, setProfilePic] = useState(false);
  const [user, setUser] = useState({
    firstName: "",
    lastName: "",
    email: "",

  });

  const inputRef = useRef<any>(null);
  const [loading, setLoading] = useState(true);  // Loading state
  const { data: session, status } = useSession();
  const router = useRouter();

  useEffect(() => {
    if (status !== "loading" && !session) {
      router.push("/login");
    }
  }, [session, status, router]);

  useEffect(() => {
    if (status === "authenticated" && session) {
      getUser();
    }
  }, [session]);

  const userExist = async () => {
    const resUserExists = await axios.post("/api/userExists", {
      email: session?.user?.email,
    });
    return resUserExists;
  };

  const getUser = async () => {
    const userData = await userExist();
    setUser(userData.data.user);  // Set user directly from the response
    setLoading(false);  // Set loading to false once user data is fetched
  };

  const handleInputChange = (e: any) => {
    const { name, value } = e.target;
    setUser({ ...user, [name]: value });
  };

  const handleSubmit = async (e: any) => {
    e.preventDefault();
    try {
      await axios.post("/api/updateUser", user);
      alert("User profile updated successfully!");
    } catch (error) {
      alert("Error updating user profile.");
    }
  };

  if (!session || loading) return <div>Loading...</div>;  // Show loading until data is fetched
  console.log(user)

  function uploadProfilePicture() {
    alert("click on profile")
    setProfilePic(true)
    document.getElementById("profilePicInput")?.click();
  }

  return (
    <>
      <input ref={inputRef} className="hidden" type="file" onChange={(e) =>{ console.log(e)

      }
      } name="profilePic" id="profilePicInput" />


      <div className="flex flex-col items-center justify-center h-screen bg-white text-black p-6">
        <div className="flex relative">
          <div className="relative w-24 h-24 border-3 border-red-600">
            <Image
              className="rounded-full border-2 object-cover border-gray-600"
              src="/salman.jpeg"
              alt="User Profile"
              fill

            />
          </div>
          <div className="absolute top-0 right-0  ">
            <CiCamera className="m-0 mt-14 bg-slate-400 text-3xl rounded-full p-1 cursor-pointer" onClick={() => inputRef.current.click()} />
          </div>

        </div>
        <h5 className="font-bold mt-2">{user.firstName} {user.lastName}</h5>
        <p className="text-md my-2 text-gray-400">{user.email}</p>

        <form onSubmit={handleSubmit}>
          <div>
            <div className="p-3 mx-3 flex justify-center align-baseline">
              <input
                type="text"
                name="firstName"
                className="rounded-2xl shadow-lg"
                value={user.firstName || ""}  // Default empty string if no value
                onChange={handleInputChange}
              />
            </div>
            <div className="p-3 mx-3 flex justify-center align-baseline">
              <input
                type="text"
                name="lastName"
                className="rounded-2xl shadow-lg"
                value={user.lastName || ""}  // Default empty string if no value
                onChange={handleInputChange}
              />
            </div>
            <div className="p-3 mx-3 flex justify-center align-baseline">
              <input
                type="text"
                name="email"
                className="rounded-2xl shadow-lg text-gray-500"
                value={user.email}  // Default empty string if no value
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
