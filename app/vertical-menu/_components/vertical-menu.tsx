"use client";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import Loader from "../../loader/page";
import { useSession } from "next-auth/react";

export default function RegisterForm() {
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


     
   
}
