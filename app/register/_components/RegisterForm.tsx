"use client";

import Link from "next/link";
import { useForm } from "react-hook-form";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { HiArrowLeft } from "react-icons/hi";
export default function RegisterForm() {
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    reset,
  } = useForm();

  const [serverError, setServerError] = useState("");
  const router = useRouter();

  const onSubmit = async (data: any) => {
    try {
      // const resUserExists = await fetch("/api/register", {
      //   method: "POST",
      //   headers: { "Content-Type": "application/json" },
      //   body: JSON.stringify({ email: data.email }),
      // });

      // const { user } = await resUserExists.json();
      // if (user) {
      //   setServerError("User already exists.");
      //   return;
      // }

      const res = await fetch("/api/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });

      if (res.ok) {
        reset();
        router.push("/login");
      } else {
        setServerError("User registration failed.");
      }
    } catch (error) {
      setServerError("Error during registration. Try again.");
    }
  };

  return (
    <div className="flex flex-col items-center justify-center h-screen bg-gray-10">
      <div className="bg-white p-6 rounded-2xl shadow-lg text-center register min-w-[30vw]">
        <div
          className="mt-6 mb-4 flex items-center space-x-2 text-gray-500 cursor-pointer"
          onClick={() => router.back()}
        >
          <HiArrowLeft className="text-2xl" />
        </div>
        <h1 className="text-2xl font-bold mb-6">Registrierung</h1>

        <form
          onSubmit={handleSubmit(onSubmit)}
          className="flex items-center flex-col gap-3"
        >
          <input
            {...register("firstName", { required: "First Name is required" })}
            type="text"
            placeholder="VORNAME"
            className="border border-black rounded-full py-2 text-sm font-semibold"
          />
          {errors.firstName && (
            <p className="text-red-500 text-sm">
              {errors.firstName.message as any}
            </p>
          )}

          <input
            {...register("lastName", { required: "Last Name is required" })}
            type="text"
            placeholder="NACHNAME"
            className="border border-black rounded-full py-2 text-sm font-semibold"
          />
          {errors.lastName && (
            <p className="text-red-500 text-sm">
              {errors.lastName.message as any}
            </p>
          )}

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
          {errors.email && (
            <p className="text-red-500 text-sm">
              {errors.email.message as any}
            </p>
          )}

          <input
            {...register("password", {
              required: "Password is required",
              minLength: {
                value: 6,
                message: "Password must be at least 6 characters long",
              },
            })}
            type="password"
            placeholder="PASSWORT"
            className="border border-black rounded-full py-2 text-sm font-semibold"
          />
          {errors.password && (
            <p className="text-red-500 text-sm">
              {errors.password.message as any}
            </p>
          )}

          <button
            type="submit"
            className={`login bg-gray-500 text-white font-bold  py-3 m-auto mb-2 w-80 rounded-full 
 ${isSubmitting ? "opacity-50 cursor-not-allowed" : ""}`}
            disabled={isSubmitting}
          >
            {isSubmitting ? "Registering..." : "Registrieren"}
          </button>

          {serverError && (
            <div className="bg-red-500 text-white w-fit text-sm py-1 px-3 rounded-md mt-2">
              {serverError}
            </div>
          )}

          <Link className="text-sm mt-3 text-right" href={"/"}>
            Du hast bereits einen Account? Anmelden
          </Link>
        </form>
      </div>
    </div>
  );
}
