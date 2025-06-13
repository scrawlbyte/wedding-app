"use client";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { useRouter } from "next/navigation";
import { HiArrowLeft } from "react-icons/hi";
export default function ForgotPasswordForm() {
  const [step, setStep] = useState(1); // 1 = Send OTP, 2 = Verify OTP, 3 = Reset Password
  const [otp, setOtp] = useState("");
  const [serverMessage, setServerMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const router = useRouter();
  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors },
  } = useForm();

  const onSubmitEmail = async (data:any) => {
    setLoading(true);
    setServerMessage("");

    try {
      const response = await fetch("/api/send-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: data.email }),
      });

      const result = await response.json();
      if (response.ok) {
        setServerMessage("OTP has been sent to your email.");
        setOtp(result.otp);
        setStep(2);
      } else {
        setServerMessage(result.error || "Something went wrong.");
      }
    } catch (error) {
      setServerMessage("Failed to send OTP.");
    } finally {
      setLoading(false);
    }
  };

  const onSubmitOTP = (data:any) => {
    if (data.otp === otp) {
      setServerMessage("Please Enter your new password.");
      setStep(3);
    } else {
      setServerMessage("Invalid OTP. Please try again.");
    }
  };

  const onSubmitPassword = async (data:any) => {
    setLoading(true);
    setServerMessage("");

    try {
      const response = await fetch("/api/reset-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: watch("email"),
          password: data.password,
        }),
      });

      const result = await response.json();
      if (response.ok) {
        // setServerMessage("Password changed successfully. You can now log in.");
        setStep(1);
        setValue("email", "");
        setValue("password", "");
        router.replace("/");
      } else {
        setServerMessage(result.error || "Something went wrong.");
      }
    } catch (error) {
      setServerMessage("Failed to reset password.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col items-center justify-center h-screen bg-gray-100">
      <div className="bg-white p-6 rounded-2xl shadow-lg text-center register min-w-[30vw]">
        <div className="mt-6 mb-4 flex items-center space-x-2 text-gray-500 cursor-pointer" onClick={() => router.back()}>
              <HiArrowLeft className="text-2xl" />
            </div>
        <h1 className="text-2xl font-bold">
          {step === 1 ? (
  <>
    Passwort<br />vergessen?
  </>
) : step === 2 ? (
  "Verify OTP"
) : (
  "Reset Password"
)}
        </h1>

        {serverMessage && (
          <p className=" text-sm mb-3" style={{ color: "#372c2" }}>
            {serverMessage}
          </p>
        )}

        {/* Enter Email */}
        {step === 1 && (
          <form onSubmit={handleSubmit(onSubmitEmail)} className="flex items-center flex-col gap-3">
            <input
              type="email"
              placeholder="Email"
              className="border border-black rounded-full py-2 text-sm font-semibold w-full px-4 mb-3"
              {...register("email", { required: "Email is required" })}
            />
            {errors.email && <p className="text-red-500 text-sm">{errors.email.message as any}</p>}
            <button
              className="login bg-gray-500 text-white font-bold  py-3 m-auto mb-2 w-80 rounded-full"
              type="submit"
              disabled={loading}
            >
              {loading ? "Sending OTP..." : "SENDEN"}
            </button>
          </form>
        )}

        {/*  Verify OTP */}
        {step === 2 && (
          <form onSubmit={handleSubmit(onSubmitOTP)} className="flex items-center flex-col gap-3">
            <input
              type="text"
              placeholder="Enter OTP"
              className="border border-black rounded-full py-2 text-sm font-semibold w-full px-4 mb-3"
              {...register("otp", { required: "OTP is required" })}
            />
            {errors.otp && <p className="text-red-500 text-sm">{errors.otp.message as any}</p>}
            <button
              className="login bg-gray-500 text-white font-bold  py-3 m-auto mb-2 w-80 rounded-full"
              type="submit"
              disabled={loading}
            >
              {loading ? "Verifying..." : "Verify & Proceed"}
            </button>
          </form>
        )}

        {/* Reset Password */}
        {step === 3 && (
          <form onSubmit={handleSubmit(onSubmitPassword)}>
            <input
              type="password"
              placeholder="Enter new password"
              className="border border-black rounded-full py-2 text-sm font-semibold w-full px-4 mb-3"
              {...register("password", {
                required: "Password is required",
                minLength: {
                  value: 6,
                  message: "Password must be at least 6 characters long",
                },
              })}
            />
            {errors.password && <p className="text-red-500 text-sm">{errors.password.message as any}</p>}
            <input
              type="password"
              placeholder="Enter confirm password"
              className="border border-black rounded-full py-2 text-sm font-semibold w-full px-4 mb-3"
              {...register("confirmPassword", {
                required: "Confirm password is required",
        validate: (value) => {
          if (value !== watch("password")) {
            return "Passwords do not match";
          }
        },
              })}
            />
            {errors.confirmPassword && <p className="text-red-500 text-sm">{errors.confirmPassword.message as any}</p>}
           
            <button
              className="bg-gray-500 text-white font-bold py-2 rounded w-full"
              type="submit"
              disabled={loading}
            >
              {loading ? "Updating Password..." : "Reset Password"}
            </button>
          </form>
        )}
        
      </div>
    </div>
  );
}
