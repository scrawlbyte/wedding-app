"use client";
import { useRouter } from "next/navigation";
import { HiArrowLeft } from "react-icons/hi";

export default function PrivacyPolicy() {
  const router = useRouter();

  return (
    <div className="max-w-3xl mx-auto p-6">
      {/* Back Button */}
      <div className="mt-6 mb-4 flex items-center space-x-2 text-gray-500 cursor-pointer" onClick={() => router.push("/profile")}>
        <HiArrowLeft className="text-2xl" />
      </div>

      {/* Privacy Policy Content */}
      <h1 className="text-2xl font-bold text-black mb-4">Privacy Policy</h1>
      <p className="text-gray-600 mb-6">
        Last Updated: <span className="font-semibold">February 2025</span>
      </p>

      {/* Section 1 */}
      <section className="mb-6">
        <h2 className="text-lg font-semibold text-black mb-2">1. Introduction</h2>
        <p className="text-gray-600 leading-relaxed">
          Welcome to our Wedding Video Sharing App. Your privacy is important to us. This policy explains how we collect, use, and protect your personal data.
        </p>
      </section>

      {/* Section 2 */}
      <section className="mb-6">
        <h2 className="text-lg font-semibold text-black mb-2">2. Information We Collect</h2>
        <p className="text-gray-600 leading-relaxed">
          We collect personal data including your name, email, uploaded videos, and interactions within the app. We may also collect device and usage data for app improvement.
        </p>
      </section>

      {/* Section 3 */}
      <section className="mb-6">
        <h2 className="text-lg font-semibold text-black mb-2">3. How We Use Your Data</h2>
        <p className="text-gray-600 leading-relaxed">
          Your data is used for account management, video sharing, and providing a personalized experience. We do not sell your personal information.
        </p>
      </section>

      {/* Section 4 */}
      <section className="mb-6">
        <h2 className="text-lg font-semibold text-black mb-2">4. Data Security</h2>
        <p className="text-gray-600 leading-relaxed">
          We implement security measures to protect your data. However, no system is 100% secure. Please use strong passwords and keep your account secure.
        </p>
      </section>

      {/* Section 5 */}
      <section className="mb-6">
        <h2 className="text-lg font-semibold text-black mb-2">5. Your Rights</h2>
        <p className="text-gray-600 leading-relaxed">
          You can request data deletion or modification. Contact our support team if you have any concerns about your privacy.
        </p>
      </section>

      {/* Agreement Button */}
      <div className="text-center mt-8">
        <button className="px-6 py-2 bg-gray-600 text-white rounded-md hover:bg-gray-700 transition" onClick={() => router.push("/dashboard")}>
          I Agree
        </button>
      </div>
    </div>
  );
}
