"use client";
import { useSession } from "next-auth/react";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import axios from "axios";

export default function DashboardPage() {
  const { data: session, status } = useSession();
  const [userData, setUserData] = useState<any | null>(null);
  const router = useRouter();

  useEffect(() => {
    // Fetch User Data
    if (session?.user?.email) {
      axios.get("/api/user")
        .then((res) => setUserData(res.data.user))
        .catch((err) => console.error("Error fetching user data:", err));
    }
  }, [session]);

  if (status === "loading") return <p>Loading...</p>;
  if (!session) return <p>Please log in</p>;

  return (
    <div className="flex h-screen" onClick={() => router.push("/home")}>
  {/* Sidebar - Responsive Width */}
  <div
    className="bg-gray-900 text-white p-6 flex flex-col justify-between md:w-1/5 w-full h-screen relative"
    onClick={(e) => e.stopPropagation()}
  >
    {/* ❌ Close Button (Inside Sidebar) */}
    <div className="flex justify-between items-center">
      <h2 className="text-2xl font-bold">User Info</h2>
      <button
        className="bg-red-500 bg-opacity-40 text-white px-2 rounded-full shadow-lg hover:bg-red-700 transition-all"
        onClick={(e) => {
          e.stopPropagation();
          router.back(); // Pichle page pe jane ke liye
        }}
      >
        X
      </button>
    </div>

    {/* User Info */}
    <div>
      {userData ? (
        <>
          <p>👤 {userData.firstName + " " + userData.lastName}</p>
          <p>📧 {userData.email}</p>
          <p>📅 Joined: {new Date(userData.createdAt).toLocaleDateString()}</p>
          <p>APP version: v1.0</p>
        </>
      ) : (
        <p>Fetching user data...</p>
      )}
    </div>
  </div>
</div>

  );
}
