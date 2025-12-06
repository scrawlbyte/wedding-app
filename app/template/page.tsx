"use client";
import { useState, useEffect, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { withLayout } from "../../components/withLayout";
import TemplatePicker from "../videos/components/TemplatePicker";
import TermsModal from "../../components/modals/TermsModal";
import { motion } from "framer-motion";
import { HiSparkles, HiHeart, HiStar, HiCheckCircle } from "react-icons/hi";

function TemplatePageContent() {
  const [selectedTemplate, setSelectedTemplate] = useState<string | null>(null);
  const [selectedPrice, setSelectedPrice] = useState<number | null>(null);
  const [userId, setUserId] = useState<string>("");
  const searchParams = useSearchParams();

  useEffect(() => {
    // Get userId from searchParams or localStorage
    const searchParamUserId = searchParams.get("userId");
    const storedUserId = typeof window !== "undefined" ? localStorage.getItem("userId") : null;
    const finalUserId = searchParamUserId || storedUserId || "";
    
    setUserId(finalUserId);
    
    if (finalUserId && typeof window !== "undefined") {
      localStorage.setItem("userId", finalUserId);
    }
  }, [searchParams]);

  const handleTemplateSelect = (templateId: string, price: number) => {
    setSelectedTemplate(templateId);
    setSelectedPrice(price);
  };

  const handleConfirm = async () => {
    const res = await fetch("/api/payment", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        templateId: selectedTemplate,
        price: selectedPrice,
      }),
    });

    const data = await res.json();
    if (data.url) {
      window.location.href = data.url;
    } else {
      alert("Something went wrong");
    }
  };

  return (
    <div className="w-full min-h-screen relative overflow-hidden">
      {/* Background with subtle pattern */}
      {/* <div className="absolute inset-0 bg-gradient-to-br from-amber-50 via-orange-50 to-amber-100" /> */}
      <div className="absolute inset-0 opacity-10">
        <div className="absolute inset-0" style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23f59e0b' fill-opacity='0.1'%3E%3Ccircle cx='30' cy='30' r='2'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`
        }} />
      </div>
      
      {/* Content */}
      <div className="relative z-10 w-full min-h-screen p-6">
        {/* Header Section */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="text-center mb-12"
        >
          <div className="inline-flex items-center space-x-3 bg-gradient-to-r from-amber-500 to-orange-500 text-white px-8 py-4 rounded-2xl shadow-lg mb-6">
            <HiSparkles className="text-2xl" />
            <h1 className="text-3xl sm:text-4xl font-poiret font-bold" style={{ fontFamily: "'Poiret One', cursive" }}>
              Templates / Vorlagen
            </h1>
            <HiSparkles className="text-2xl" />
          </div>
          
          <p className="text-lg sm:text-xl text-gray-700 max-w-3xl mx-auto leading-relaxed">
            Wählt aus unseren wunderschönen Hochzeitsvideo-Vorlagen und erstellt ein einzigartiges Erinnerungsstück
          </p>
        </motion.div>

        {/* Features Section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12 max-w-4xl mx-auto"
        >
          <div className="bg-white/80 backdrop-blur-sm rounded-2xl p-6 text-center border border-amber-200/50 shadow-lg">
            <HiHeart className="text-3xl text-amber-500 mx-auto mb-3" />
            <h3 className="text-lg font-semibold text-gray-800 mb-2">Professionell</h3>
            <p className="text-gray-600 text-sm">Von Experten gestaltete Vorlagen</p>
          </div>
          <div className="bg-white/80 backdrop-blur-sm rounded-2xl p-6 text-center border border-amber-200/50 shadow-lg">
            <HiStar className="text-3xl text-amber-500 mx-auto mb-3" />
            <h3 className="text-lg font-semibold text-gray-800 mb-2">Anpassbar</h3>
            <p className="text-gray-600 text-sm">Personalisierung nach euren Wünschen</p>
          </div>
          <div className="bg-white/80 backdrop-blur-sm rounded-2xl p-6 text-center border border-amber-200/50 shadow-lg">
            <HiCheckCircle className="text-3xl text-amber-500 mx-auto mb-3" />
            <h3 className="text-lg font-semibold text-gray-800 mb-2">Qualität</h3>
            <p className="text-gray-600 text-sm">Hochwertige Ausgabe in 4K</p>
          </div>
        </motion.div>

        {/* Template Picker */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.4 }}
          className="w-full max-w-6xl mx-auto"
        >
          <TemplatePicker onSelect={handleTemplateSelect} userId={userId} />
        </motion.div>

        {/* Selection Info */}
        {selectedTemplate && selectedPrice && (
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.3 }}
            className="text-center mt-8"
          >
            <div className="inline-flex items-center space-x-2 bg-green-100 text-green-700 px-6 py-3 rounded-full">
              <HiCheckCircle className="text-xl" />
              <span className="font-medium">
                Template ausgewählt! Price: ${selectedPrice} - Click on the template for more details.
              </span>
            </div>
          </motion.div>
        )}
      </div>

      {/* Terms Modal */}
      {selectedTemplate && (
        <TermsModal
          onClose={() => setSelectedTemplate(null)}
          onConfirm={() => {
            handleConfirm();
            setSelectedTemplate(null);
          }}
        />
      )}
    </div>
  );
}

function TemplatePage() {
  return (
    <Suspense
      fallback={
        <div className="w-full min-h-screen flex items-center justify-center">
          <div className="text-gray-600 text-xl">Loading...</div>
        </div>
      }
    >
      <TemplatePageContent />
    </Suspense>
  );
}

export default withLayout(TemplatePage);
