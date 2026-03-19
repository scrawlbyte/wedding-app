"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { HiArrowLeft } from "react-icons/hi";

type Mode = "support" | "feedback";

export default function SupportFeedback({ initialMode }: { initialMode: Mode }) {
  const router = useRouter();
  const [mode, setMode] = useState<Mode>(initialMode);

  // Keep UI state in sync with query string changes (/support?mode=...)
  useEffect(() => {
    setMode(initialMode);
  }, [initialMode]);

  const supportEmail = "info@lorenzovideo.de";
  const feedbackEmail = "feedback@lorenzovideo.de";

  const mailtoSupport = useMemo(() => {
    const subject = "Support Request - Your Wedding Album";
    return `mailto:${supportEmail}?subject=${encodeURIComponent(subject)}`;
  }, []);

  const mailtoFeedback = useMemo(() => {
    const subject = "Feedback - Your Wedding Album";
    const email = feedbackEmail || supportEmail;
    return `mailto:${email}?subject=${encodeURIComponent(subject)}`;
  }, []);

  return (
    <div className="min-h-screen bg-gradient-to-br from-amber-50 via-orange-50 to-yellow-50 relative overflow-hidden">
      {/* Back button */}
      <motion.div
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.6 }}
        className="back-button-container"
      >
        <motion.div
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.95 }}
          className="bg-white rounded-full p-3 shadow-lg cursor-pointer hover:shadow-xl transition-all duration-300 border border-amber-200"
          onClick={() => router.back()}
        >
          <HiArrowLeft className="text-xl text-amber-700" />
        </motion.div>
      </motion.div>

      <div className="relative z-10 flex items-center justify-center min-h-screen p-4 md:p-8 pt-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="w-full max-w-3xl"
        >
          <div className="bg-white/95 backdrop-blur-lg rounded-2xl shadow-xl p-6 md:p-8 border border-amber-100/50">
            <div className="mb-6 text-center">
              <h1 className="text-3xl font-bold bg-gradient-to-r from-amber-700 to-orange-700 bg-clip-text text-transparent">
                {mode === "support" ? "Support" : "Feedback"}
              </h1>
              <p className="text-gray-600 mt-2">
                {mode === "support"
                  ? "Get help from our team"
                  : "Tell us what you think and how we can improve"}
              </p>
            </div>

            <div className="flex gap-2 mb-6 justify-center">
              <button
                type="button"
                onClick={() => {
                  setMode("support");
                  router.push("/support?mode=support");
                }}
                className={`px-4 py-2 rounded-xl text-sm font-semibold border ${
                  mode === "support"
                    ? "bg-amber-600 text-white border-amber-600"
                    : "bg-white text-gray-700 border-gray-200 hover:bg-amber-50"
                }`}
              >
                Support
              </button>
              <button
                type="button"
                onClick={() => {
                  setMode("feedback");
                  router.push("/support?mode=feedback");
                }}
                className={`px-4 py-2 rounded-xl text-sm font-semibold border ${
                  mode === "feedback"
                    ? "bg-amber-600 text-white border-amber-600"
                    : "bg-white text-gray-700 border-gray-200 hover:bg-amber-50"
                }`}
              >
                Feedback
              </button>
            </div>

            {mode === "support" ? (
              <div className="space-y-4">
                <p className="text-gray-700">
                  If you have any questions or issues, contact us and our team will help you.
                </p>

                <a
                  href={mailtoSupport}
                  className="block text-center px-6 py-3 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 text-white font-semibold hover:opacity-95 transition-opacity"
                >
                  Contact Support
                </a>

                <p className="text-sm text-gray-500">
                  Or email us directly: <span className="font-semibold">{supportEmail}</span>
                </p>

                <div className="pt-2">
                  <button
                    type="button"
                    onClick={() => router.push("/support?mode=feedback")}
                    className="text-amber-700 font-semibold hover:underline text-sm"
                  >
                    Want to send feedback instead?
                  </button>
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                <p className="text-gray-700">
                  We read every message. Share ideas, bugs, or suggestions and we’ll use them to improve the app.
                </p>

                <a
                  href={mailtoFeedback}
                  className="block text-center px-6 py-3 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 text-white font-semibold hover:opacity-95 transition-opacity"
                >
                  Send Feedback
                </a>

                <p className="text-sm text-gray-500">
                  Or email us directly:{" "}
                  <span className="font-semibold">{feedbackEmail || supportEmail}</span>
                </p>

                <div className="pt-2">
                  <button
                    type="button"
                    onClick={() => router.push("/support?mode=support")}
                    className="text-amber-700 font-semibold hover:underline text-sm"
                  >
                    Back to Support
                  </button>
                </div>
              </div>
            )}

            <div className="mt-8 text-sm text-gray-500">
              By contacting support/feedback, you agree that your message may be processed to respond to your request.
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
}

