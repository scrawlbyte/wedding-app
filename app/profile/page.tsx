"use client";
import { useRouter } from "next/navigation";
import { FaCircle } from "react-icons/fa";
import { FaGreaterThan } from "react-icons/fa6";
import { signOut } from "next-auth/react";
import Image from "next/image";
import { useSession } from "next-auth/react";
import { useEffect, useState } from "react";
import axios from 'axios';
import { CiCamera } from "react-icons/ci";


export default function UserProfile() {
  const [user, setUser] = useState({} as any);
  const { data: session, status } = useSession();
  const router = useRouter();
  useEffect(() => {
    if (status !== "loading" && !session) {
      router.push("/login");
    }
  }, [session, status, router]);
  useEffect(() => {
    if (session) {
      getUser();
    }
  }, [session]);
  if (status === "loading") return <p>Loading...</p>;

  if (!session) return null;



  const userExist = async () => {

    const resUserExists = await axios.post("/api/userExists", {
      email: session.user?.email
    });
    //  console.log(resUserExists.data);
    return (resUserExists)
  }
  const getUser = async () => {
    const userData = await userExist();
    setUser(userData.data)
  };
  console.log("user object in ", user?.user?.firstName);

  return (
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
         </div>
      <h5 className="font-bold mt-2">{user?.user?.firstName} {user?.user?.lastName} </h5>
      <p className="text-md my-2  text-gray-400 ">Lorem ipsum {user?.user?.email}</p>

      <div className="">
        <div className="border-1 rounded-md shadow-lg">
          <div  onClick={() => {
            router.push("/updateUserProfile")}} className="p-3 mx-3 flex justify-center align-baseline">
            <div className="m-auto mx-2 text-gray-300 text-2xl"><FaCircle /></div>
            <div className="m-auto mx-10"><p>Account verwalten</p>
              <p className="text-xs  text-gray-400 ">Lorem, ipsum dolor</p>
            </div>
            <div className="m-auto mx-2  text-gray-400"><FaGreaterThan /></div>
          </div>
          <div className="p-3 mx-3 flex justify-center align-baseline">
            <div className="m-auto mx-2 text-gray-300 text-2xl"><FaCircle /></div>
            <div className="m-auto mx-10"><p>Account verwalten</p>
              <p className="text-xs">Lorem, ipsum dolor.</p>
            </div>
            <div className="m-auto mx-2  text-gray-400"><FaGreaterThan /></div>
          </div>  <div className="p-3 mx-3 flex justify-center align-baseline">
            <div className="m-auto mx-2 text-gray-300 text-2xl"><FaCircle /></div>
            <div className="m-auto mx-10"><p>Account verwalten</p>
              <p className="text-xs">Lorem, ipsum dolor.</p>
            </div>
            <div className="m-auto mx-2  text-gray-400"><FaGreaterThan /></div>
          </div>
        </div>
        <div className="justify-start my-2 ">
          <span className="text-left   text-xs font-light">More</span>
        </div>
        <div className="mt-2 border-1 rounded-md shadow-lg">
          <div className="p-3 mx-3 flex justify-center align-baseline">
            <div className="m-auto mx-2 text-gray-300 text-2xl"><FaCircle /></div>
            <div className="m-auto mx-10"><p>Account verwalten</p>
              <p className="text-xs">Lorem, ipsum dolor.</p>
            </div>
            <div className="m-auto mx-2  text-gray-400"><FaGreaterThan /></div>
          </div>
          <div className="p-3 mx-3 flex justify-center align-baseline">
            <div className="m-auto mx-2 text-gray-300 text-2xl"><FaCircle /></div>
            <div className="m-auto mx-10"><p>Account verwalten</p>
              <p className="text-xs">Lorem, ipsum dolor.</p>
            </div>
            <div className="m-auto mx-2  text-gray-400"><FaGreaterThan /></div>
          </div>      </div>
        <div className="flex justify-center">
          <button
            onClick={() => signOut({ callbackUrl: "/" })}
            className=" rounded-2xl bg-gray-500 text-white font-bold px-6 py-2 mt-3 "
          >
            Log Out
          </button>
        </div>
      </div>
    </div>
  );
}