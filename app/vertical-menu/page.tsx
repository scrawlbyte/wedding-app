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
      axios.post("/api/user-exists", { email: session.user.email })
        .then((res) => setUserData(res.data.user))
        .catch((err) => console.error("Error fetching user data:", err));
    }
  }, [session]);

  if (status === "loading") return <p>Loading...</p>;
  if (!session) return <p>Please log in</p>;

  return (
    <div className="flex h-screen" onClick={() => router.push("/dashboard")}> 
      {/* Sidebar - Responsive Width */}
      <div 
        className="bg-gray-900 text-white p-6 flex flex-col justify-between md:w-1/5 w-full h-screen" 
        onClick={(e) => e.stopPropagation()}
      >
        {/* User Info */}
        <div>
          <h2 className="text-2xl font-bold">User Info</h2>
          {userData ? (
            <>
              <p>👤 {userData.firstName + " " + userData.lastName}</p>
              <p>📧 {userData.email}</p>
              <p>📅 Joined: {new Date(userData.createdAt).toLocaleDateString()}</p>
              <p>APP version: 1.0</p>
            </>
          ) : (
            <p>Fetching user data...</p>
          )}
        </div>
      </div>
    </div>
  );
}
