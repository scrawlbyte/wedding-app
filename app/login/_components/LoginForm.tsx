"use client";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { HiArrowLeft, HiEye, HiEyeOff, HiMail, HiLockClosed } from "react-icons/hi";
import { motion } from "framer-motion";
import Image from "next/image";

export default function LoginForm() {
  const [error, setError] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [focusedField, setFocusedField] = useState<string | null>(null);
  
  const {
    register,
    handleSubmit,
    formState: { errors },
    setValue,
    trigger,
  } = useForm({
    mode: "onBlur",
    reValidateMode: "onChange"
  });

  const router = useRouter();

  const onSubmit = async (data: any) => {
    try {
      setIsLoading(true);
      setError("");
      const res = await signIn("credentials", {
        email: data.email,
        password: data.password,
        redirect: false,
      });

      if (res?.error) {
        setError("Invalid Credentials");
        throw new Error("Invalid_Credentials");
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
    } finally {
      setIsLoading(false);
    }
  };

  // Function to clear the error when user types
  const handleInputChange = async (fieldName: string, value: string) => {
    setError("");
    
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
            onClick={() => router.push("/")}
          >
            <HiArrowLeft className="text-xl text-amber-700" />
          </motion.div>

          {/* Header */}
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2, duration: 0.6 }}
            className="text-center mb-6 md:mb-6"
          >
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
            
            <h1 className="text-2xl md:text-3xl lg:text-3xl font-bold bg-gradient-to-r from-amber-700 to-orange-700 bg-clip-text text-transparent mb-2 md:mb-2">
              Willkommen zurück
            </h1>
            <p className="text-gray-700 text-sm md:text-sm">Melden Sie sich in Ihrem Konto an</p>
          </motion.div>

          <form
            onSubmit={handleSubmit(onSubmit)}
            className="space-y-5 md:space-y-4"
          >
            {/* Email Field */}
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.3, duration: 0.6 }}
              className="relative"
            >
              <div className="relative">
                <HiMail className={`absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 transition-colors duration-300 ${
                  focusedField === 'email' ? 'text-amber-600' : 'text-gray-400'
                }`} />
                <input
                  {...register("email", { 
                    required: "Email ist erforderlich",
                    pattern: {
                      value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                      message: "Ungültige Email-Adresse"
                    }
                  })}
                  type="email"
                  placeholder="Email-Adresse"
                  className={`w-full pl-12 pr-4 py-4 md:py-3 border-2 rounded-xl text-gray-700 placeholder-gray-400 transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-amber-500/20 ${
                    focusedField === 'email' 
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
                  {(errors as any).email.message}
                </motion.p>
              )}
            </motion.div>

            {/* Password Field */}
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.4, duration: 0.6 }}
              className="relative"
            >
              <div className="relative">
                <HiLockClosed className={`absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 transition-colors duration-300 ${
                  focusedField === 'password' ? 'text-amber-600' : 'text-gray-400'
                }`} />
                <input
                  {...register("password", { 
                    required: "Passwort ist erforderlich",
                    minLength: {
                      value: 6,
                      message: "Passwort muss mindestens 6 Zeichen lang sein"
                    }
                  })}
                  type={showPassword ? "text" : "password"}
                  placeholder="Passwort"
                  className={`w-full pl-12 pr-12 py-4 md:py-3 border-2 rounded-xl text-gray-700 placeholder-gray-400 transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-amber-500/20 ${
                    focusedField === 'password' 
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
                  {(errors as any).password.message}
                </motion.p>
              )}
            </motion.div>

            {/* Error Message */}
            {error && (
              <motion.div 
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                className="bg-gradient-to-r from-red-400 to-red-500 text-white text-sm py-3 px-4 rounded-xl text-center shadow-lg"
              >
                {error}
              </motion.div>
            )}

            {/* Forgot Password */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5, duration: 0.6 }}
              className="text-right"
            >
              <motion.button
                type="button"
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className="text-sm text-amber-600 hover:text-amber-700 font-medium transition-colors duration-300"
                onClick={() => router.push("/forget-password")}
              >
                Passwort vergessen?
              </motion.button>
            </motion.div>

            {/* Login Button */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.6, duration: 0.6 }}
            >
              <motion.button
                type="submit"
                disabled={isLoading}
                whileHover={{ scale: 1.02, y: -2 }}
                whileTap={{ scale: 0.98 }}
                className={`w-full py-4 md:py-3 px-6 md:px-6 rounded-xl font-semibold text-gray-800 text-lg md:text-lg shadow-lg transition-all duration-300 ${
                  isLoading 
                    ? 'bg-gray-400 cursor-not-allowed' 
                    : 'bg-gradient-to-r from-amber-200 to-orange-200 hover:from-amber-300 hover:to-orange-300 hover:shadow-xl border border-amber-300'
                }`}
              >
                {isLoading ? (
                  <div className="flex items-center justify-center">
                    <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-gray-600 mr-2"></div>
                    Anmeldung läuft...
                  </div>
                ) : (
                  'Anmelden'
                )}
              </motion.button>
            </motion.div>

            {/* Register Link */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.7, duration: 0.6 }}
              className="text-center"
            >
              <p className="text-gray-600 text-sm md:text-sm">
                Noch kein Konto?{' '}
                <Link 
                  href="/register" 
                  className="text-amber-600 hover:text-amber-700 font-semibold transition-colors duration-300 hover:underline"
                >
                  Jetzt registrieren
                </Link>
              </p>
            </motion.div>
          </form>
        </div>
      </motion.div>
    </div>
  );
}
