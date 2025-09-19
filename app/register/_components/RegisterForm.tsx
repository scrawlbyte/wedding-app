"use client";

import Link from "next/link";
import { useForm } from "react-hook-form";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { HiArrowLeft, HiEye, HiEyeOff, HiMail, HiLockClosed, HiUser, HiCheck } from "react-icons/hi";
import { motion } from "framer-motion";
import Image from "next/image";

export default function RegisterForm() {
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    reset,
    setValue,
    trigger,
  } = useForm({
    mode: "onBlur",
    reValidateMode: "onChange"
  });

  const [serverError, setServerError] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [focusedField, setFocusedField] = useState<string | null>(null);
  const [acceptTerms, setAcceptTerms] = useState(false);
  const router = useRouter();

  const onSubmit = async (data: any) => {
    try {
      // Clear any previous server errors
      setServerError("");
      
      // Check if terms are accepted
      if (!acceptTerms) {
        setServerError("Sie müssen den Nutzungsbedingungen und der Datenschutzerklärung zustimmen.");
        return;
      }
      
      const res = await fetch("/api/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });

      if (res.ok) {
        reset();
        router.push("/login");
      } else {
        const errorData = await res.json();
        setServerError(errorData.error || "User registration failed.");
      }
    } catch (error) {
      setServerError("Error during registration. Try again.");
    }
  };

  // Function to clear the error when user types
  const handleInputChange = async (fieldName: string, value: string) => {
    setServerError("");
    
    // Set the value in the form
    setValue(fieldName, value);
    
    // Trigger validation for this field
    await trigger(fieldName);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-amber-50 via-orange-50 to-yellow-50 flex items-center justify-center p-4 md:p-8 relative overflow-hidden">
      {/* Subtle background elements */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute -top-20 md:-top-40 -right-20 md:-right-40 w-40 md:w-80 h-40 md:h-80 bg-amber-100 rounded-full mix-blend-multiply filter blur-xl opacity-20"></div>
        <div className="absolute -bottom-20 md:-bottom-40 -left-20 md:-left-40 w-40 md:w-80 h-40 md:h-80 bg-orange-100 rounded-full mix-blend-multiply filter blur-xl opacity-15"></div>
        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-48 md:w-96 h-48 md:h-96 bg-yellow-100 rounded-full mix-blend-multiply filter blur-xl opacity-15"></div>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="relative z-10 w-full max-w-sm md:max-w-md lg:max-w-lg xl:max-w-xl"
      >
        <div className="bg-white/95 backdrop-blur-lg rounded-2xl md:rounded-3xl shadow-xl p-6 md:p-6 border border-amber-100/50">
          {/* Back button */}
          <motion.div
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.95 }}
            className="absolute -top-4 -left-4 bg-white rounded-full p-3 shadow-lg cursor-pointer hover:shadow-xl transition-all duration-300 border border-amber-200"
            onClick={() => router.back()}
          >
            <HiArrowLeft className="text-xl text-amber-700" />
          </motion.div>

          {/* Logo */}
          <div className="flex justify-center mb-4 md:mb-4">
            <Image
              src="/weddingLogo.png"
              alt="Wedding Logo"
              width={180}
              height={180}
              className="w-28 h-28 md:w-32 md:h-32 lg:w-36 lg:h-36 object-contain"
            />
          </div>

          {/* Header */}
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2, duration: 0.6 }}
            className="text-center mb-6 md:mb-6"
          >
            <h1 className="text-2xl md:text-3xl lg:text-3xl font-bold bg-gradient-to-r from-amber-700 to-orange-700 bg-clip-text text-transparent mb-2 md:mb-2">
              Registrierung
            </h1>
            <p className="text-gray-700 text-sm md:text-sm">Erstellen Sie Ihr Konto für unvergessliche Momente</p>
          </motion.div>

          <form
            onSubmit={handleSubmit(onSubmit)}
            className="space-y-5 md:space-y-4"
          >
            {/* Name Fields Row - 2x2 Grid on Web */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-4">
              {/* First Name Field */}
              <motion.div
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.3, duration: 0.6 }}
                className="relative"
              >
                <div className="relative">
                  <HiUser className={`absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 transition-colors duration-300 ${focusedField === 'firstName' ? 'text-amber-600' : 'text-gray-400'
                    }`} />
                  <input
                    {...register("firstName", { required: "Vorname ist erforderlich" })}
                    type="text"
                    placeholder="Vorname"
                    className={`w-full pl-12 pr-4 py-4 md:py-3 border-2 rounded-xl text-gray-700 placeholder-gray-400 transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-amber-500/20 ${
                      focusedField === 'firstName' 
                        ? 'border-amber-500 bg-amber-50/50' 
                        : 'border-gray-200 hover:border-amber-200'
                    } ${errors.firstName ? 'border-red-300 bg-red-50/50' : ''}`}
                    onChange={(e) => handleInputChange('firstName', e.target.value)}
                    onFocus={() => setFocusedField('firstName')}
                    onBlur={() => {
                      setFocusedField(null);
                      trigger('firstName');
                    }}
                  />
                </div>
                {errors.firstName && (
                  <motion.p
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="text-red-500 text-sm mt-2 ml-1"
                  >
                    {(errors.firstName as any).message}
                  </motion.p>
                )}
              </motion.div>

              {/* Last Name Field */}
              <motion.div
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.4, duration: 0.6 }}
                className="relative"
              >
                <div className="relative">
                  <HiUser className={`absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 transition-colors duration-300 ${focusedField === 'lastName' ? 'text-amber-600' : 'text-gray-400'
                    }`} />
                  <input
                    {...register("lastName", { required: "Nachname ist erforderlich" })}
                    type="text"
                    placeholder="Nachname"
                    className={`w-full pl-12 pr-4 py-4 md:py-3 border-2 rounded-xl text-gray-700 placeholder-gray-400 transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-amber-500/20 ${focusedField === 'lastName'
                        ? 'border-amber-500 bg-amber-50/50'
                        : 'border-gray-200 hover:border-amber-200'
                      } ${errors.lastName ? 'border-red-300 bg-red-50/50' : ''}`}
                    onChange={(e) => handleInputChange('lastName', e.target.value)}
                    onFocus={() => setFocusedField('lastName')}
                    onBlur={() => {
                      setFocusedField(null);
                      trigger('lastName');
                    }}
                  />
                </div>
                {errors.lastName && (
                  <motion.p
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="text-red-500 text-sm mt-2 ml-1"
                  >
                    {(errors.lastName as any).message}
                  </motion.p>
                )}
              </motion.div>
            </div>

            {/* Email and Password Fields Row - 2x2 Grid on Web */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-4">
              {/* Email Field */}
              <motion.div
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.5, duration: 0.6 }}
                className="relative"
              >
                <div className="relative">
                  <HiMail className={`absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 transition-colors duration-300 ${focusedField === 'email' ? 'text-amber-600' : 'text-gray-400'
                    }`} />
                  <input
                    {...register("email", {
                      required: "Email ist erforderlich",
                      pattern: {
                        value: /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/,
                        message: "Ungültige Email-Adresse",
                      },
                    })}
                    type="email"
                    placeholder="Email-Adresse"
                    className={`w-full pl-12 pr-4 py-4 md:py-3 border-2 rounded-xl text-gray-700 placeholder-gray-400 transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-amber-500/20 ${focusedField === 'email'
                      ? 'border-amber-500 bg-amber-50/50'
                      : 'border-gray-200 hover:border-amber-200'
                      } ${errors.email ? 'border-red-300 bg-red-50/50' : ''}`}
                    onChange={(e) => handleInputChange('email', e.target.value)}
                    onFocus={() => setFocusedField('email')}
                    onBlur={() => {
                      setFocusedField(null);
                      trigger('email');
                    }}
                  />
                </div>
                {errors.email && (
                  <motion.p
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="text-red-500 text-sm mt-2 ml-1"
                  >
                    {(errors.email as any).message}
                  </motion.p>
                )}
              </motion.div>

              {/* Password Field */}
              <motion.div
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.6, duration: 0.6 }}
                className="relative"
              >
                <div className="relative">
                  <HiLockClosed className={`absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 transition-colors duration-300 ${focusedField === 'password' ? 'text-amber-600' : 'text-gray-400'
                    }`} />
                  <input
                    {...register("password", {
                      required: "Passwort ist erforderlich",
                      minLength: {
                        value: 6,
                        message: "Passwort muss mindestens 6 Zeichen lang sein",
                      },
                    })}
                    type={showPassword ? "text" : "password"}
                    placeholder="Passwort"
                    className={`w-full pl-12 pr-12 py-4 md:py-3 border-2 rounded-xl text-gray-700 placeholder-gray-400 transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-amber-500/20 ${focusedField === 'password'
                      ? 'border-amber-500 bg-amber-50/50'
                      : 'border-gray-200 hover:border-amber-200'
                      } ${errors.password ? 'border-red-300 bg-red-50/50' : ''}`}
                    onChange={(e) => handleInputChange('password', e.target.value)}
                    onFocus={() => setFocusedField('password')}
                    onBlur={() => {
                      setFocusedField(null);
                      trigger('password');
                    }}
                  />
                  <motion.button
                    type="button"
                    whileHover={{ scale: 1.1 }}
                    whileTap={{ scale: 0.95 }}
                    className="absolute right-4 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-amber-600 transition-colors duration-300"
                    onClick={() => setShowPassword(!showPassword)}
                  >
                    {showPassword ? <HiEyeOff className="text-xl" /> : <HiEye className="text-xl" />}
                  </motion.button>
                </div>
                {errors.password && (
                  <motion.p
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="text-red-500 text-sm mt-2 ml-1"
                  >
                    {(errors.password as any).message}
                  </motion.p>
                )}
              </motion.div>
            </div>

            {/* Terms and Conditions Checkbox */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.65, duration: 0.6 }}
              className="flex items-start space-x-3"
            >
              <motion.button
                type="button"
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => setAcceptTerms(!acceptTerms)}
                className={`flex-shrink-0 w-6 h-6 rounded-lg border-2 transition-all duration-300 flex items-center justify-center ${
                  acceptTerms
                    ? 'bg-gradient-to-r from-amber-500 to-orange-500 border-amber-500 text-white shadow-lg'
                    : 'border-gray-300 hover:border-amber-400 bg-white'
                }`}
              >
                {acceptTerms && (
                  <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ duration: 0.2 }}
                  >
                    <HiCheck className="text-sm font-bold" />
                  </motion.div>
                )}
              </motion.button>
              
              <div className="flex-1">
                <p className="text-sm text-gray-700 leading-relaxed">
                  Ich akzeptiere die{' '}
                  <Link
                    href="/privacy-policy.html"
                    target="_blank"
                    className="text-amber-600 hover:text-amber-700 font-semibold transition-colors duration-300 hover:underline"
                  >
                    Datenschutzerklärung
                  </Link>
                  {' '}und die{' '}
                  <Link
                    href="/data-protection.html"
                    target="_blank"
                    className="text-amber-600 hover:text-amber-700 font-semibold transition-colors duration-300 hover:underline"
                  >
                    Nutzungsbedingungen
                  </Link>
                  .
                </p>
              </div>
            </motion.div>

            {/* Server Error Message */}
            {serverError && (
              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                className="bg-gradient-to-r from-red-400 to-red-500 text-white text-sm py-3 px-4 rounded-xl text-center shadow-lg"
              >
                {serverError}
              </motion.div>
            )}

            {/* Register Button */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.7, duration: 0.6 }}
            >
              <motion.button
                type="submit"
                disabled={isSubmitting}
                whileHover={{ scale: 1.02, y: -2 }}
                whileTap={{ scale: 0.98 }}
                className={`w-full py-4 md:py-3 px-6 md:px-6 rounded-xl font-semibold text-gray-800 text-lg md:text-lg shadow-lg transition-all duration-300 ${isSubmitting
                  ? 'bg-gray-400 cursor-not-allowed'
                  : 'bg-gradient-to-r from-amber-200 to-orange-200 hover:from-amber-300 hover:to-orange-300 hover:shadow-xl border border-amber-300'
                  }`}
              >
                {isSubmitting ? (
                  <div className="flex items-center justify-center">
                    <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-gray-600 mr-2"></div>
                    Registrierung läuft...
                  </div>
                ) : (
                  'Registrieren'
                )}
              </motion.button>
            </motion.div>

            {/* Login Link */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.8, duration: 0.6 }}
              className="text-center"
            >
              <p className="text-gray-600 text-sm md:text-sm">
                Du hast bereits einen Account?{' '}
                <Link
                  href="/login"
                  className="text-amber-600 hover:text-amber-700 font-semibold transition-colors duration-300 hover:underline"
                >
                  Hier anmelden
                </Link>
              </p>
            </motion.div>
          </form>
        </div>
      </motion.div>
    </div>
  );
}
