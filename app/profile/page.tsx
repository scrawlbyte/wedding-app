/* eslint-disable @next/next/no-img-element */
"use client";
import { useRouter } from "next/navigation";
import { FaRegCircleUser } from "react-icons/fa6";
import { signOut } from "next-auth/react";
export default function UserProfile() {
  const router = useRouter(); // 🔹 Back to Home

  return (
    <div className="flex flex-col items-center justify-center h-screen bg-white text-black p-6">
      <p>
        <img className="w-32 h-32 rounded-full" src="./home_1.jpg" alt="" />
      </p>
      <h5 className="font-bold mt-2">Name</h5>
      <p className="text-md mt-2">Lorem Ipsum</p>
      <div className="border-1 rounded-md shadow-lg px-10">
        <div className="p-3 mx-3">Account verwalten</div>
        <div className="p-3 mx-3">Account löschen</div>
        <div className="p-3 mx-3">Lorem ipsum</div>
      </div>
      <p className="text-left mt-2 border-black-2">More</p>
      <div className="mt-2 border-1 rounded-md shadow-lg px-10">
        <div className="p-3 mx-3">Datenschutz</div>
        <div className="p-3 mx-3">Impressum</div>
      </div>
      <button
        className="bg-gray-500 text-white font-bold mt-5 py-3 mb-6 w-[15vw] rounded-full"
        onClick={() => signOut()}
      >
        Log Out
      </button>
    </div>
  );
}
