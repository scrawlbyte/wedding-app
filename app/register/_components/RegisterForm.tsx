"use client";

import Link from "next/link";
import { useForm } from "react-hook-form";
import { useRouter } from "next/navigation";
import { useState } from "react";

export default function RegisterForm() {
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    reset,
  } = useForm();

  const [serverError, setServerError] = useState("");
  const router = useRouter();

  const onSubmit = async (data:any) => {
    try {
      // Check if user already exists
      const resUserExists = await fetch("/api/userExists", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: data.email }),
      });

      const { user } = await resUserExists.json();
      if (user) {
        setServerError("User already exists.");
        return;
      }

      // Register user
      const res = await fetch("/api/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });

      console.log("registerrr res", res);

      if (res.ok) {
        reset();
        router.push("/");
      } else {
        setServerError("User registration failed.");
      }
    } catch (error) {
      setServerError("Error during registration. Try again.");
    }
  };

  return (
    <div className="flex flex-col items-center justify-center h-screen bg-gray-10">
      <div className="bg-white p-6 rounded-2xl shadow-lg text-center">
        <h1 className="text-2xl font-bold mb-6">Register</h1>

        <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-3">
          <input
            {...register("firstname", { required: "First Name is required" })}
            type="text"
            placeholder="First Name"
            className="border border-black rounded-full py-2 text-sm font-semibold"
          />
          {errors.firstname && <p className="text-red-500 text-sm">{errors.firstname.message as any}</p>}

          <input
            {...register("lasttname", { required: "Last Name is required" })}
            type="text"
            placeholder="Last Name"
            className="border border-black rounded-full py-2 text-sm font-semibold"
          />
          {errors.lastname && <p className="text-red-500 text-sm">{errors.lastname.message as any}</p>}

          <input
            {...register("email", {
              required: "Email is required",
              pattern: {
                value: /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/,
                message: "Invalid email address",
              },
            })}
            type="email"
            placeholder="Email"
            className="border border-black rounded-full py-2 text-sm font-semibold"
          />
          {errors.email && <p className="text-red-500 text-sm">{errors.email.message as any}</p>}

          <input
            {...register("password", {
              required: "Password is required",
              minLength: {
                value: 6,
                message: "Password must be at least 6 characters long",
              },
            })}
            type="password"
            placeholder="Password"
            className="border border-black rounded-full py-2 text-sm font-semibold"
          />
          {errors.password && <p className="text-red-500 text-sm">{errors.password.message as any}</p>}

          <button
            type="submit"
            className={`bg-gray-500 text-white font-bold py-2 rounded mb-4 ${
              isSubmitting ? "opacity-50 cursor-not-allowed" : ""
            }`}
            disabled={isSubmitting}
          >
            {isSubmitting ? "Registering..." : "Register"}
          </button>

          {serverError && (
            <div className="bg-red-500 text-white w-fit text-sm py-1 px-3 rounded-md mt-2">
              {serverError}
            </div>
          )}

          <Link className="text-sm mt-3 text-right" href={"/"}>
            Already have an account? <span className="underline">Login</span>
          </Link>
        </form>
      </div>
    </div>
  );
}
