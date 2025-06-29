"use client";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { HiArrowLeft } from "react-icons/hi";
export default function LoginForm() {
  const [error, setError] = useState("");
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm();

  const router = useRouter();

  const onSubmit = async (data: any) => {
    try {
      setError("");
      const res = await signIn("credentials", {
        email: data.email,
        password: data.password,
        redirect: false,
      });

      if (res?.error) {
        setError("Invalid Credentials");
        throw new Error("Invalid Credentials");
      }
      localStorage.setItem("userEmail", data.email);
      const redirectInviteLink = localStorage.getItem("redirectInviteLink");
      if (redirectInviteLink) {
        router.replace(redirectInviteLink);
      } else {
        router.replace("home");
      }
    } catch (error) {
      console.error(error);
    }
  };

  // Function to clear the error when user types
  const handleInputChange = () => {
    setError("");
  };

  return (
    <div className="flex flex-col items-center justify-center h-screen bg-gray-100">
      <div className="bg-white p-6 rounded-2xl shadow-lg text-center register min-w-[30vw]">
        <div
          className="mt-6 mb-4 flex items-center space-x-2 text-gray-500 cursor-pointer"
          onClick={() => router.push("/")}
        >
          <HiArrowLeft className="text-2xl" />
        </div>
        <h1 className="text-2xl font-bold mb-6">Anmelden</h1>

        <form
          onSubmit={handleSubmit(onSubmit)}
          className="flex items-center flex-col gap-3"
        >
          {/* Email Field */}
          <input
            {...register("email", { required: "Email is required" })}
            type="email"
            placeholder="Email"
            className="border border-black rounded-full py-2 text-sm font-semibold"
            onChange={handleInputChange}
          />
          {errors.email && (
            <p className="text-red-500 text-sm">
              {(errors as any).email.message}
            </p>
          )}

          {/* Password Field */}
          <input
            {...register("password", { required: "Password is required" })}
            type="password"
            placeholder="Passwort"
            className="border border-black rounded-full py-2 text-sm font-semibold"
            onChange={handleInputChange}
          />
          {errors.password && (
            <p className="text-red-500 text-sm">
              {(errors as any).password.message}
            </p>
          )}
          {/* Error Message */}
          {error && (
            <div className="bg-red-500 text-white text-sm py-2 px-3 rounded-md mb-3 text-center">
              {error}
            </div>
          )}

          <p
            className="text-sm text-gray-600  cursor-pointer text-right"
            onClick={() => router.push("/forget-password")}
          >
            Passwort vergessen?
          </p>

          {/* Login Button */}
          <button
            className="login bg-gray-500 text-white font-bold mt-5 py-3 m-auto mb-2 w-[15vw] rounded-full 
             hover:bg-gray-700 hover:scale-105 transition-all duration-300"
          >
            ANMELDEN
          </button>

          {/* Register Link */}
          <Link className="text-sm mt-3 text-right" href="/register">
            Neuen Account erstellen{" "}
          </Link>
        </form>
      </div>
    </div>
  );
}
