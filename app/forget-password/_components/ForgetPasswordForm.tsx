"use client";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { useRouter } from "next/navigation";
import { HiArrowLeft, HiMail, HiLockClosed, HiEye, HiEyeOff } from "react-icons/hi";
import { motion } from "framer-motion";
import Image from "next/image";

export default function ForgotPasswordForm() {
  const [step, setStep] = useState(1); // 1 = Send OTP, 2 = Verify OTP, 3 = Reset Password
  const [otp, setOtp] = useState("");
  const [serverMessage, setServerMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [focusedField, setFocusedField] = useState<string | null>(null);

  const router = useRouter();

  // Function to clear errors and handle input changes
  const handleInputChange = async (fieldName: string, value: string) => {
    // Set the value in the form
    setValue(fieldName, value);
    
    // Trigger validation for this field
    await trigger(fieldName);
  };

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors },
    trigger,
  } = useForm({
    mode: "onBlur",
    reValidateMode: "onChange"
  });

  const onSubmitEmail = async (data: any) => {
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
        setServerMessage("OTP wurde an Ihre E-Mail gesendet.");
        setOtp(result.otp);
        setStep(2);
      } else {
        setServerMessage(result.error || "Etwas ist schief gelaufen.");
      }
    } catch (error) {
      setServerMessage("OTP konnte nicht gesendet werden.");
    } finally {
      setLoading(false);
    }
  };

  const onSubmitOTP = (data: any) => {
    if (data.otp === otp) {
      setServerMessage("Bitte geben Sie Ihr neues Passwort ein.");
      setStep(3);
    } else {
      setServerMessage("Ungültiger OTP. Bitte versuchen Sie es erneut.");
    }
  };

  const onSubmitPassword = async (data: any) => {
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
        setStep(1);
        setValue("email", "");
        setValue("password", "");
        router.replace("/");
      } else {
        setServerMessage(result.error || "Etwas ist schief gelaufen.");
      }
    } catch (error) {
      setServerMessage("Passwort konnte nicht zurückgesetzt werden.");
    } finally {
      setLoading(false);
    }
  };

  const getStepTitle = () => {
    switch (step) {
      case 1:
        return "Passwort vergessen?";
      case 2:
        return "OTP bestätigen";
      case 3:
        return "Passwort zurücksetzen";
      default:
        return "Passwort vergessen?";
    }
  };

  const getStepDescription = () => {
    switch (step) {
      case 1:
        return "Geben Sie Ihre E-Mail-Adresse ein, um Ihr Passwort zurückzusetzen";
      case 2:
        return "Geben Sie den OTP-Code ein, der an Ihre E-Mail gesendet wurde";
      case 3:
        return "Erstellen Sie ein neues sicheres Passwort";
      default:
        return "";
    }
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
              {getStepTitle()}
            </h1>
            <p className="text-gray-700 text-sm md:text-sm">{getStepDescription()}</p>
          </motion.div>

          {/* Server Message */}
          {serverMessage && (
            <motion.div 
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className={`text-sm py-3 px-4 rounded-xl text-center shadow-lg mb-4 ${
                step === 2 && serverMessage.includes("Ungültiger") 
                  ? "bg-gradient-to-r from-red-400 to-red-500 text-white"
                  : "bg-gradient-to-r from-amber-400 to-orange-500 text-white"
              }`}
            >
              {serverMessage}
            </motion.div>
          )}

          {/* Step 1: Enter Email */}
          {step === 1 && (
            <motion.form
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.3, duration: 0.6 }}
              onSubmit={handleSubmit(onSubmitEmail)}
              className="space-y-5 md:space-y-4"
            >
              <div className="relative">
                <HiMail className={`absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 transition-colors duration-300 ${
                  focusedField === 'email' ? 'text-amber-600' : 'text-gray-400'
                }`} />
                <input
                  type="email"
                  placeholder="E-Mail-Adresse"
                  className={`w-full pl-12 pr-4 py-4 md:py-3 border-2 rounded-xl text-gray-700 placeholder-gray-400 transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-amber-500/20 ${
                    focusedField === 'email' 
                      ? 'border-amber-500 bg-amber-50/50' 
                      : 'border-gray-200 hover:border-amber-200'
                  } ${errors.email ? 'border-red-300 bg-red-50/50' : ''}`}
                  {...register("email", { required: "E-Mail ist erforderlich" })}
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

              <motion.button
                type="submit"
                disabled={loading}
                whileHover={{ scale: 1.02, y: -2 }}
                whileTap={{ scale: 0.98 }}
                className={`w-full py-4 md:py-3 px-6 md:px-6 rounded-xl font-semibold text-gray-800 text-lg md:text-lg shadow-lg transition-all duration-300 ${
                  loading 
                    ? 'bg-gray-400 cursor-not-allowed' 
                    : 'bg-gradient-to-r from-amber-200 to-orange-200 hover:from-amber-300 hover:to-orange-300 hover:shadow-xl border border-amber-300'
                }`}
              >
                {loading ? (
                  <div className="flex items-center justify-center">
                    <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-gray-600 mr-2"></div>
                    OTP wird gesendet...
                  </div>
                ) : (
                  'OTP senden'
                )}
              </motion.button>
            </motion.form>
          )}

          {/* Step 2: Verify OTP */}
          {step === 2 && (
            <motion.form
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.3, duration: 0.6 }}
              onSubmit={handleSubmit(onSubmitOTP)}
              className="space-y-5 md:space-y-4"
            >
              <div className="relative">
                <input
                  type="text"
                  placeholder="OTP-Code eingeben"
                  className={`w-full pl-4 pr-4 py-4 md:py-3 border-2 rounded-xl text-gray-700 placeholder-gray-400 transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-amber-500/20 border-gray-200 hover:border-amber-200`}
                  {...register("otp", { required: "OTP ist erforderlich" })}
                  onChange={(e) => handleInputChange('otp', e.target.value)}
                  onBlur={() => trigger('otp')}
                />
              </div>
              {errors.otp && (
                <motion.p 
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="text-red-500 text-sm mt-2 ml-1"
                >
                  {(errors.otp as any).message}
                </motion.p>
              )}

              <motion.button
                type="submit"
                disabled={loading}
                whileHover={{ scale: 1.02, y: -2 }}
                whileTap={{ scale: 0.98 }}
                className={`w-full py-4 md:py-3 px-6 md:px-6 rounded-xl font-semibold text-gray-800 text-lg md:text-lg shadow-lg transition-all duration-300 ${
                  loading 
                    ? 'bg-gray-400 cursor-not-allowed' 
                    : 'bg-gradient-to-r from-amber-200 to-orange-200 hover:from-amber-300 hover:to-orange-300 hover:shadow-xl border border-amber-300'
                }`}
              >
                {loading ? (
                  <div className="flex items-center justify-center">
                    <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-gray-600 mr-2"></div>
                    Wird überprüft...
                  </div>
                ) : (
                  'Bestätigen & Fortfahren'
                )}
              </motion.button>
            </motion.form>
          )}

          {/* Step 3: Reset Password */}
          {step === 3 && (
            <motion.form
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.3, duration: 0.6 }}
              onSubmit={handleSubmit(onSubmitPassword)}
              className="space-y-5 md:space-y-4"
            >
              <div className="relative">
                <HiLockClosed className={`absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 transition-colors duration-300 ${
                  focusedField === 'password' ? 'text-amber-600' : 'text-gray-400'
                }`} />
                <input
                  type={showPassword ? "text" : "password"}
                  placeholder="Neues Passwort"
                  className={`w-full pl-12 pr-12 py-4 md:py-3 border-2 rounded-xl text-gray-700 placeholder-gray-400 transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-amber-500/20 ${
                    focusedField === 'password' 
                      ? 'border-amber-500 bg-amber-50/50' 
                      : 'border-gray-200 hover:border-amber-200'
                  } ${errors.password ? 'border-red-300 bg-red-50/50' : ''}`}
                  {...register("password", {
                    required: "Passwort ist erforderlich",
                    minLength: {
                      value: 6,
                      message: "Passwort muss mindestens 6 Zeichen lang sein",
                    },
                  })}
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

              <div className="relative">
                <HiLockClosed className={`absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 transition-colors duration-300 ${
                  focusedField === 'confirmPassword' ? 'text-amber-600' : 'text-gray-400'
                }`} />
                <input
                  type={showConfirmPassword ? "text" : "password"}
                  placeholder="Passwort bestätigen"
                  className={`w-full pl-12 pr-12 py-4 md:py-3 border-2 rounded-xl text-gray-700 placeholder-gray-400 transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-amber-500/20 ${
                    focusedField === 'confirmPassword' 
                      ? 'border-amber-500 bg-amber-50/50' 
                      : 'border-gray-200 hover:border-amber-200'
                  } ${errors.confirmPassword ? 'border-red-300 bg-red-50/50' : ''}`}
                  {...register("confirmPassword", {
                    required: "Passwort-Bestätigung ist erforderlich",
                    validate: (value) => {
                      if (value !== watch("password")) {
                        return "Passwörter stimmen nicht überein";
                      }
                    },
                  })}
                  onChange={(e) => handleInputChange('confirmPassword', e.target.value)}
                  onFocus={() => setFocusedField('confirmPassword')}
                  onBlur={() => {
                    setFocusedField(null);
                    trigger('confirmPassword');
                  }}
                />
                <motion.button
                  type="button"
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.95 }}
                  className="absolute right-4 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-amber-600 transition-colors duration-300"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                >
                  {showConfirmPassword ? <HiEyeOff className="text-xl" /> : <HiEye className="text-xl" />}
                </motion.button>
              </div>
              {errors.confirmPassword && (
                <motion.p 
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="text-red-500 text-sm mt-2 ml-1"
                >
                  {(errors.confirmPassword as any).message}
                </motion.p>
              )}

              <motion.button
                type="submit"
                disabled={loading}
                whileHover={{ scale: 1.02, y: -2 }}
                whileTap={{ scale: 0.98 }}
                className={`w-full py-4 md:py-3 px-6 md:px-6 rounded-xl font-semibold text-gray-800 text-lg md:text-lg shadow-lg transition-all duration-300 ${
                  loading 
                    ? 'bg-gray-400 cursor-not-allowed' 
                    : 'bg-gradient-to-r from-amber-200 to-orange-200 hover:from-amber-300 hover:to-orange-300 hover:shadow-xl border border-amber-300'
                }`}
              >
                {loading ? (
                  <div className="flex items-center justify-center">
                    <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-gray-600 mr-2"></div>
                    Passwort wird aktualisiert...
                  </div>
                ) : (
                  'Passwort zurücksetzen'
                )}
              </motion.button>
            </motion.form>
          )}
        </div>
      </motion.div>
    </div>
  );
}
