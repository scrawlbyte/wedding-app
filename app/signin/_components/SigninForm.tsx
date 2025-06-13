"use client";
import Link from "next/link";
import User from 'next/image';
import { useRouter } from "next/navigation";
import { HiArrowLeft } from "react-icons/hi";
export default function SigninForm() {

const router = useRouter();
  return (
    <div className="flex flex-col items-center justify-center h-screen bg-gray-100">
      <div className="bg-white p-6 rounded-2xl shadow-lg text-center min-w-[30vw] signin-form">
         <div className="mt-6 mb-4 flex items-center space-x-2 text-gray-500 cursor-pointer" onClick={() => router.back()}>
                      <HiArrowLeft className="text-2xl" />
                    </div>
        <form  className="sign-in flex flex-col gap-3">
          {/* Email Field */}
              <User src="/user.png" 
             alt="user" 
             width={142} 
             height={142}
           />


          {/* Login Button */}
          <Link href="/login">
          <button
            className="login mt-5 py-3 m-auto bg-gray-500 text-white font-bold py-2 w-[15vw] rounded-full mb-4 
             hover:bg-gray-700 hover:scale-105 transition-all duration-300"
          >
            SIGN IN
          </button>
          </Link>


          {/* Register Link */}
          <Link className="text-sm mt-3 text-center" href="/register">
            Create new account{" "}
            
          </Link>
        </form>
      </div>
    </div>
  );
}
