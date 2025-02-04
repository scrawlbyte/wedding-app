"use client";
import { useRouter } from "next/navigation";
import { FaRegCircleUser } from "react-icons/fa6";
import { signOut } from "next-auth/react";
export default function UserProfile() {
  const router = useRouter(); // 🔹 Back to Home

  return (
    <div className="flex flex-col items-center justify-center h-screen bg-white text-black p-6">
       <p><img className="w-32 rounded-full" src="./home_1.jpg" alt="" /></p>
      <h5 className="font-bold mt-2">Name</h5>
      <p className="text-md mt-2">email</p>
      <div className="border-1 rounded-md shadow-lg px-10">
            <div className="p-3 mx-3">Account 1</div>
            <div className="p-3 mx-3">Account 2</div>
            <div className="p-3 mx-3">Account 3</div>
      </div>
      <p className="text-left mt-2 border-black-2">More</p>
      <div className="mt-2 border-1 rounded-md shadow-lg px-10">
            <div className="p-3 mx-3">Account 1</div>
            <div className="p-3 mx-3">Account 2</div>
       </div>
      <button
          onClick={() => signOut()}
          className="rounded-2xl bg-red-500 text-white font-bold px-6 py-2 mt-3"
        >
          Log Out
        </button>
    </div>
  );
}
