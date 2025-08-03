"use client";
import { useRouter } from "next/navigation";
import { FaCircle } from "react-icons/fa";
import { FaGreaterThan } from "react-icons/fa6";
import { signOut } from "next-auth/react";
import Image from "next/image";
import { useSession } from "next-auth/react";
import { useEffect, useState } from "react";
import axios from "axios";
import { HiArrowLeft } from "react-icons/hi";
import Loader from "../../loader/page";

export default function Profile() {
  const [popupVisible, setPopupVisible] = useState(false);
  const [loader, setLoader] = useState(false);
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
      <div className="mt-10 ms-7 text-gray-400">
        <p
          onClick={() => {
            router.push("/home");
          }}
          className="inline-block"
        >
          <HiArrowLeft className="text-xl" />
        </p>
      </div>
      {popupVisible && (
        <div className="fixed inset-0 flex items-center justify-center z-50 backdrop-blur-md">

          <div className="bg-gray-500 text-yello p-6 rounded-lg shadow-lg max-w-sm w-full text-center">
            <p className="text-l font-semibold">
              Are you sure delete your account ?
            </p>

            <div className="mt-5 flex justify-center align-baseline m-auto">
              <button
                onClick={() => setPopupVisible(false)}
                className="m-auto rounded-2xl bg-green-500 text-white font-bold px-6 py-2 hover:bg-green-600 transition"
                type="button"
              >
                Cancel
              </button>

              <button
                onClick={() => deleteUser()}
                type="button"
                className="m-auto  rounded-2xl bg-red-500 text-white font-bold px-6 py-2
              hover:bg-red-600 transition "
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
      <div className="flex flex-col items-center justify-center h-screen bg-white text-black p-6">
        <div className="flex relative">
          <div className="relative w-24 h-24 ">
            <Image
              className="rounded-full border-2 object-cover border-gray-600"
              src={user?.profile || "/user-picture.png"}
              alt="User Profile"
              fill
            />
          </div>
        </div>
        <h5 className="font-bold mt-2">
          {user?.firstName} {user?.lastName}
        </h5>
        <p className="text-md my-2  text-gray-400 "> {user?.email}</p>

        <div className="">
          <div className="border-1 rounded-md shadow-lg">
            <div
              onClick={() => {
                router.push("/update-profile");
              }}
              className="p-3 mx-3 flex justify-center align-baseline cursor-pointer"
            >
              <div className="m-auto mx-2 text-gray-300 text-2xl flex justify-center align-baseline">
                <FaCircle />
              </div>
              <div className="m-auto mx-13">
                <p> Update Profile </p>
                <p className="text-xs  text-gray-400 ">Update Name & picture</p>
              </div>
              <div className="m-auto mx-2  text-gray-400">
                <FaGreaterThan />
              </div>
            </div>

            <div
              onClick={() => router.push("/change-password")}
              className="p-3 mx-3 flex justify-center align-baseline cursor-pointer"
            >
              <div className="m-auto mx-2 text-gray-300 text-2xl  flex justify-center align-baseline">
                <FaCircle />
              </div>
              <div className="m-auto mx-12">
                <p>Change password</p>
                <p className="text-xs  text-gray-400">Change your password.</p>
              </div>
              <div className="m-auto mx-2  text-gray-400">
                <FaGreaterThan />
              </div>
            </div>
          </div>
          <div className="justify-start my-2 ">
            <span className="text-left   text-xs font-light">More</span>
          </div>
          <div className="mt-2 border-1 rounded-md shadow-lg">
            <div
              onClick={() => {
                router.push("/data-protection");
              }}
              className="p-3 mx-3 flex justify-center  align-baseline cursor-pointer"
            >
              <div className=" m-auto mx-2 text-gray-300 text-2xl  flex justify-center align-baseline">
                <FaCircle />
              </div>
              <div className="m-auto mx-12">
                <p> Data Protection </p>
                <p className="text-xs  text-gray-400">Data protection rules</p>
              </div>
              <div className="m-auto mx-2  text-gray-400">
                <FaGreaterThan />
              </div>
            </div>
            <div
              onClick={() => {
                router.push("/privacy-policy");
              }}
              className="p-3 mx-3 flex justify-center align-baseline cursor-pointer"
            >
              <div className="m-auto mx-2 mr-3 text-gray-300 text-2xl  flex justify-center align-baseline">
                <FaCircle />
              </div>
              <div className="m-auto mx-11 ">
                <p>Privacy Policy</p>
                <p className="text-xs  text-gray-400">Please carefully read</p>
              </div>
              <div className="m-auto mx-2  text-gray-400">
                <FaGreaterThan />
              </div>
            </div>
            <div
              onClick={() => setPopupVisible(true)}
              className="p-3 mx-3 flex justify-center align-baseline cursor-pointer"
            >
              <div className="m-auto mx-2  mr-3 text-gray-300 text-2xl  flex justify-center align-baseline">
                <FaCircle />
              </div>
              <div className="m-auto mx-11">
                {" "}
                <p> Delete Account </p>
                <p className="text-xs  text-gray-400">Account delete</p>
              </div>
              <div className="m-auto mx-2  text-gray-400 ">
                <FaGreaterThan />
              </div>
            </div>
          </div>
          <div className="flex justify-center">
            <button
              onClick={() => signOut({ callbackUrl: "/login" })}
              className="rounded-2xl bg-gray-500 text-white font-bold px-6 py-2 mt-3 
             hover:bg-gray-700 hover:scale-105 transition-all duration-300"
            >
              Log Out
            </button>
          </div>
        </div>
      </div>{" "}
    </>
  );
}
