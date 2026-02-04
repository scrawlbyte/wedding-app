"use client";
import { useState, useEffect, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { withLayout } from "../../components/withLayout";
import TemplatePicker from "../videos/components/TemplatePicker";
import TermsModal from "../../components/modals/TermsModal";
import { motion, AnimatePresence } from "framer-motion";
import { HiSparkles, HiHeart, HiStar, HiCheckCircle, HiCreditCard } from "react-icons/hi";
import { localTemplates } from "../../public/json/templates";

function TemplatePageContent() {
  const [selectedTemplate, setSelectedTemplate] = useState<string>("");
  const [selectedPrice, setSelectedPrice] = useState<number>(0);
  const [selectedTemplateName, setSelectedTemplateName] = useState<string>("");
  const [userId, setUserId] = useState<string>("");
  const [showTermsModal, setShowTermsModal] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [purchasedTemplateIds, setPurchasedTemplateIds] = useState<string[]>([]);
  const [loadingPurchases, setLoadingPurchases] = useState(true);
  const searchParams = useSearchParams();

  // Fetch purchased templates
  useEffect(() => {
    const fetchPurchasedTemplates = async () => {
      if (!userId) {
        setLoadingPurchases(false);
        return;
      }
      
      try {
        setLoadingPurchases(true);
        const res = await fetch(`/api/purchases/${userId}`);
        const data = await res.json();
        if (data.success && data.templates) {
          const purchasedIds = data.templates.map((t: any) => t.id);
          setPurchasedTemplateIds(purchasedIds);
        }
      } catch (err) {
        console.error("Error fetching purchased templates:", err);
      } finally {
        setLoadingPurchases(false);
      }
    };

    fetchPurchasedTemplates();
  }, [userId]);

  // Determine default template based on purchases
  useEffect(() => {
    if (loadingPurchases) return;

    const isDeluxePaid = purchasedTemplateIds.includes("textOverlay");
    const isPremiumPaid = purchasedTemplateIds.includes("promo");
    const isStandardPaid = purchasedTemplateIds.includes("slideshow");
    
    let defaultTemplateId = "";
    
    // Logic for default selection:
    // 1. If Deluxe paid → show Premium
    // 2. If Deluxe AND Premium paid → show Standard
    // 3. If Standard OR Premium paid (but not Deluxe) → show Deluxe
    // 4. If all paid → no selection needed
    
    if (isDeluxePaid && isPremiumPaid && isStandardPaid) {
      // All templates paid - no default selection
      defaultTemplateId = "";
    } else if (isDeluxePaid && isPremiumPaid) {
      // Deluxe and Premium paid → show Standard
      defaultTemplateId = "slideshow";
    } else if (isDeluxePaid) {
      // Only Deluxe paid → show Premium
      defaultTemplateId = "promo";
    } else if (isStandardPaid || isPremiumPaid) {
      // Standard or Premium paid (but not Deluxe) → show Deluxe
      defaultTemplateId = "textOverlay";
    } else {
      // Nothing paid → show Deluxe by default
      defaultTemplateId = "textOverlay";
    }

    if (defaultTemplateId) {
      const template = localTemplates.find(t => t.id === defaultTemplateId);
      if (template) {
        setSelectedTemplate(defaultTemplateId);
        setSelectedPrice(template.price);
        setSelectedTemplateName(template.name);
      }
    } else {
      // All templates paid - clear selection
      setSelectedTemplate("");
      setSelectedPrice(0);
      setSelectedTemplateName("");
    }
  }, [purchasedTemplateIds, loadingPurchases]);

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

  // Check if all templates are purchased
  const allTemplatesPurchased = 
    purchasedTemplateIds.includes("textOverlay") && 
    purchasedTemplateIds.includes("promo") && 
    purchasedTemplateIds.includes("slideshow");

  // Check if selected template is already purchased
  const isSelectedTemplatePurchased = purchasedTemplateIds.includes(selectedTemplate);

  const handleTemplateSelect = (templateId: string, price: number) => {
    // Don't allow selecting already purchased templates
    if (purchasedTemplateIds.includes(templateId)) {
      return;
    }
    
    const template = localTemplates.find(t => t.id === templateId);
    setSelectedTemplate(templateId);
    setSelectedPrice(price);
    setSelectedTemplateName(template?.name || templateId);
  };

  const handlePayClick = () => {
    setShowTermsModal(true);
  };

  const handleConfirm = async () => {
    setIsProcessing(true);
    try {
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
    } catch (error) {
      alert("Payment error. Please try again.");
    } finally {
      setIsProcessing(false);
      setShowTermsModal(false);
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
      <div className="relative z-10 w-full min-h-screen p-3 sm:p-4 md:p-6">
        {/* Header Section - Compact on mobile */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="text-center mb-4 sm:mb-8 md:mb-12"
        >
          <div className="inline-flex items-center space-x-1.5 sm:space-x-3 bg-gradient-to-r from-amber-500 to-orange-500 text-white px-3 sm:px-6 md:px-8 py-1.5 sm:py-3 md:py-4 rounded-lg sm:rounded-2xl shadow-lg mb-2 sm:mb-6">
            <HiSparkles className="text-sm sm:text-xl md:text-2xl" />
            <h1 className="text-base sm:text-2xl md:text-4xl font-poiret font-bold" style={{ fontFamily: "'Poiret One', cursive" }}>
              Templates
            </h1>
            <HiSparkles className="text-sm sm:text-xl md:text-2xl" />
          </div>
          
          <p className="text-sm sm:text-base md:text-xl text-gray-700 max-w-3xl mx-auto leading-relaxed px-2">
            Wählt eure perfekte Hochzeitsvideo-Vorlage
          </p>
        </motion.div>

        {/* Features Section */}
        {/* Features - Compact on mobile */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="grid grid-cols-3 gap-2 sm:gap-4 md:gap-6 mb-6 sm:mb-12 max-w-4xl mx-auto"
        >
          <div className="bg-white/80 backdrop-blur-sm rounded-xl sm:rounded-2xl p-2 sm:p-4 md:p-6 text-center border border-amber-200/50 shadow-md sm:shadow-lg">
            <HiHeart className="text-xl sm:text-2xl md:text-3xl text-amber-500 mx-auto mb-1 sm:mb-3" />
            <h3 className="text-xs sm:text-sm md:text-lg font-semibold text-gray-800 mb-0.5 sm:mb-2">Professionell</h3>
            <p className="text-gray-600 text-[10px] sm:text-xs md:text-sm hidden sm:block">Von Experten gestaltete Vorlagen</p>
          </div>
          <div className="bg-white/80 backdrop-blur-sm rounded-xl sm:rounded-2xl p-2 sm:p-4 md:p-6 text-center border border-amber-200/50 shadow-md sm:shadow-lg">
            <HiStar className="text-xl sm:text-2xl md:text-3xl text-amber-500 mx-auto mb-1 sm:mb-3" />
            <h3 className="text-xs sm:text-sm md:text-lg font-semibold text-gray-800 mb-0.5 sm:mb-2">Anpassbar</h3>
            <p className="text-gray-600 text-[10px] sm:text-xs md:text-sm hidden sm:block">Personalisierung nach euren Wünschen</p>
          </div>
          <div className="bg-white/80 backdrop-blur-sm rounded-xl sm:rounded-2xl p-2 sm:p-4 md:p-6 text-center border border-amber-200/50 shadow-md sm:shadow-lg">
            <HiCheckCircle className="text-xl sm:text-2xl md:text-3xl text-amber-500 mx-auto mb-1 sm:mb-3" />
            <h3 className="text-xs sm:text-sm md:text-lg font-semibold text-gray-800 mb-0.5 sm:mb-2">Qualität</h3>
            <p className="text-gray-600 text-[10px] sm:text-xs md:text-sm hidden sm:block">Hochwertige Ausgabe in 4K</p>
          </div>
        </motion.div>

        {/* All Templates Purchased Message */}
        {!loadingPurchases && allTemplatesPurchased && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="max-w-2xl mx-auto mb-6 sm:mb-8 bg-gradient-to-r from-green-50 to-emerald-50 border border-green-200 rounded-xl sm:rounded-2xl p-4 sm:p-6 text-center"
          >
            <HiCheckCircle className="text-3xl sm:text-4xl text-green-500 mx-auto mb-2 sm:mb-3" />
            <h3 className="text-base sm:text-xl font-bold text-green-800 mb-1 sm:mb-2">
              Alle Templates freigeschaltet! 🎉
            </h3>
            <p className="text-sm sm:text-base text-green-700">
              Sie haben bereits alle verfügbaren Templates gekauft. Viel Spaß beim Erstellen Ihrer Videos!
            </p>
          </motion.div>
        )}

        {/* Template Picker */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.4 }}
          className={`w-full max-w-6xl mx-auto ${allTemplatesPurchased ? 'pb-8' : 'pb-32'}`}
        >
          <TemplatePicker 
            onSelect={handleTemplateSelect} 
            userId={userId} 
            defaultSelected={selectedTemplate}
          />
        </motion.div>
      </div>

      {/* Sticky Payment Bar at Bottom - Hidden if all templates purchased or selected is already paid */}
      <AnimatePresence>
        {selectedTemplate && selectedPrice > 0 && !allTemplatesPurchased && !isSelectedTemplatePurchased && (
          <motion.div
            initial={{ opacity: 0, y: 100 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 100 }}
            transition={{ type: "spring", stiffness: 300, damping: 30 }}
            className="fixed bottom-0 left-0 right-0 z-40 bg-gradient-to-t from-white via-white to-white/95 backdrop-blur-md border-t border-gray-200 shadow-2xl px-3 pt-2.5 pb-[5rem] sm:px-6 sm:pt-4 sm:pb-24 mx-0 sm:mx-0"
          >
            <div className="max-w-4xl mx-auto flex items-center justify-between gap-2 sm:gap-4">
              {/* Selected Template Info */}
              <div className="flex items-center space-x-2 sm:space-x-4">
                <div className={`w-9 h-9 sm:w-14 sm:h-14 rounded-lg sm:rounded-xl flex items-center justify-center shadow-md sm:shadow-lg ${
                  selectedTemplate === "textOverlay" 
                    ? "bg-gradient-to-br from-purple-500 to-pink-500" 
                    : "bg-gradient-to-br from-amber-500 to-orange-500"
                }`}>
                  <HiCheckCircle className="text-white text-lg sm:text-3xl" />
                </div>
                <div>
                  <p className="text-gray-500 text-[10px] sm:text-sm font-medium">Template</p>
                  <p className="text-gray-900 font-bold text-sm sm:text-xl flex items-center gap-1 sm:gap-2">
                    {selectedTemplateName}
                    {selectedTemplate === "textOverlay" && (
                      <span className="text-[9px] sm:text-xs bg-purple-100 text-purple-700 px-1.5 sm:px-2 py-0.5 rounded-full">Empfohlen</span>
                    )}
                  </p>
                </div>
              </div>

              {/* Price & Pay Button */}
              <div className="flex items-center gap-2 sm:gap-4">
                <div className="text-right hidden sm:block">
                  <p className="text-gray-500 text-xs font-medium">Preis</p>
                  <p className="text-2xl font-bold text-green-600">€{selectedPrice}</p>
                </div>
                
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={handlePayClick}
                  disabled={isProcessing}
                  className={`flex items-center gap-1.5 sm:gap-2 px-3 py-2 sm:px-8 sm:py-4 rounded-lg sm:rounded-xl font-bold text-white shadow-md sm:shadow-lg transition-all duration-200 text-sm sm:text-base ${
                    selectedTemplate === "textOverlay"
                      ? "bg-gradient-to-r from-purple-600 to-pink-500 hover:from-purple-700 hover:to-pink-600"
                      : "bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600"
                  }`}
                >
                  <HiCreditCard className="text-base sm:text-2xl" />
                  <span className="text-xs sm:text-lg">
                    <span className="sm:hidden">€{selectedPrice}</span>
                    <span className="hidden sm:inline">Jetzt kaufen</span>
                  </span>
                </motion.button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Terms Modal */}
      {showTermsModal && (
        <TermsModal
          onClose={() => setShowTermsModal(false)}
          onConfirm={handleConfirm}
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
