import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { HiPlay, HiHeart, HiStar, HiEye, HiCheckCircle, HiSparkles, HiX } from "react-icons/hi";
import Image from "next/image";
import { localTemplates, Template } from "../../../public/json/templates";

export default function TemplatePicker({
  onSelect,
  userId,
  defaultSelected,
}: {
  onSelect: (templateId: string, price: number) => void;
  userId?: string;
  defaultSelected?: string;
}) {
  const [templates, setTemplates] = useState<Template[]>([]);
  const [selected, setSelected] = useState<string>(defaultSelected || "");
  const [hoveredTemplate, setHoveredTemplate] = useState<string | null>(null);
  const [showVideoPreview, setShowVideoPreview] = useState(false);
  const [previewVideoUrl, setPreviewVideoUrl] = useState<string>("");
  const [purchasedTemplateIds, setPurchasedTemplateIds] = useState<string[]>([]);
  const [loadingPurchases, setLoadingPurchases] = useState(false);

  useEffect(() => {
    // Set templates in order (no shuffle)
    setTemplates(localTemplates);
  }, []);

  // Sync with defaultSelected prop
  useEffect(() => {
    if (defaultSelected) {
      setSelected(defaultSelected);
    }
  }, [defaultSelected]);

  // Fetch purchased templates if userId is provided
  useEffect(() => {
    const fetchPurchasedTemplates = async () => {
      if (!userId) return;
      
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

  const handleTemplateSelect = (templateId: string) => {
    // Don't allow selection if already purchased
    if (purchasedTemplateIds.includes(templateId)) {
      return;
    }
    
    setSelected(templateId);
    const template = templates.find(t => t.id === templateId);
    if (template) {
      // Directly call onSelect - parent will handle payment flow
      onSelect(template.id, template.price);
    }
  };

  const handlePreviewVideo = (templateId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    // Find the template and use its previewVideoUrl
    const template = templates.find(t => t.id === templateId);
    const videoUrl = template?.previewVideoUrl || "https://shotstack-api-stage-output.s3-ap-southeast-2.amazonaws.com/4hty2yev9s/6ccc79a8-5f8c-48a5-9835-65d491002339.mp4";
    setPreviewVideoUrl(videoUrl);
    setShowVideoPreview(true);
  };

  const closeVideoPreview = () => {
    setShowVideoPreview(false);
    setPreviewVideoUrl("");
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="text-center mb-6 sm:mb-8 px-2 sm:px-0">
        <h2 className="text-xl sm:text-2xl md:text-3xl font-bold text-gray-800 mb-2 sm:mb-3">
          Wählt euer perfektes Template
        </h2>
        <p className="text-gray-600 text-sm sm:text-base max-w-2xl mx-auto">
          Jedes Template wurde sorgfältig gestaltet, um eure
          Hochzeitserinnerungen perfekt zu präsentieren
        </p>
      </div>

      {/* Templates Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6 md:gap-8 px-2 sm:px-0">
        {templates.map((template, index) => (
          <motion.div
            key={template.id}
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: index * 0.1 }}
            whileHover={{ scale: 1.02, y: -5 }}
            whileTap={{ scale: 0.98 }}
            className={`relative group cursor-pointer transition-all duration-300 rounded-2xl ${
              selected === template.id
                ? "ring-4 ring-amber-500 ring-offset-2 sm:ring-offset-4 ring-offset-white"
                : ""
            }`}
            onMouseEnter={() => setHoveredTemplate(template.id)}
            onMouseLeave={() => setHoveredTemplate(null)}
            onClick={() => !purchasedTemplateIds.includes(template.id) && handleTemplateSelect(template.id)}
          >
            {/* Template Card - Premium gets special styling */}
            <div className={`rounded-2xl overflow-hidden shadow-lg hover:shadow-2xl transition-all duration-300 ${
              template.id === "textOverlay" 
                ? "bg-gradient-to-br from-white via-purple-50 to-pink-50 border-2 border-purple-200 ring-2 ring-purple-100" 
                : "bg-white border border-gray-200"
            }`}>
              {/* Image Section */}
              <div className="relative h-48 sm:h-56 md:h-64 overflow-hidden">
                <Image
                  src={template.img}
                  alt={template.name}
                  width={400}
                  height={256}
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                />

                {/* Overlay */}
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />

                {/* Hover Actions */}
                <AnimatePresence>
                  {hoveredTemplate === template.id && !purchasedTemplateIds.includes(template.id) && (
                    <motion.div
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: 20 }}
                      className="absolute inset-0 flex items-center justify-center space-x-4"
                    >
                      <motion.button
                        whileHover={{ scale: 1.1 }}
                        whileTap={{ scale: 0.9 }}
                        onClick={(e) => handlePreviewVideo(template.id, e)}
                        className="bg-white/90 hover:bg-white text-gray-800 px-6 py-3 rounded-full font-semibold flex items-center space-x-2 transition-colors duration-200 shadow-lg"
                      >
                        <HiPlay className="text-lg text-amber-600" />
                        <span>Vorschau</span>
                      </motion.button>

                      <motion.button
                        whileHover={{ scale: 1.1 }}
                        whileTap={{ scale: 0.9 }}
                        onClick={(e) => {
                          e.stopPropagation();
                          handleTemplateSelect(template.id);
                        }}
                        className="bg-amber-500 hover:bg-amber-600 text-white px-6 py-3 rounded-full font-semibold flex items-center space-x-2 transition-colors duration-200 shadow-lg"
                      >
                        <HiCheckCircle className="text-lg" />
                        <span>Auswählen</span>
                      </motion.button>
                    </motion.div>
                  )}
                  {hoveredTemplate === template.id && purchasedTemplateIds.includes(template.id) && (
                    <motion.div
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: 20 }}
                      className="absolute inset-0 flex items-center justify-center"
                    >
                      <div className="bg-green-500/90 backdrop-blur-sm text-white px-6 py-3 rounded-full font-semibold flex items-center space-x-2">
                        <HiCheckCircle className="text-lg" />
                        <span>Bereits gekauft</span>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>

                {/* Selection Indicator */}
                {selected === template.id && (
                  <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    className="absolute top-4 right-4 bg-green-500 text-white p-2 rounded-full shadow-lg"
                  >
                    <HiCheckCircle className="text-xl" />
                  </motion.div>
                )}

                {/* Template Style Badge - Show "Empfohlen" for Premium */}
                <div className="absolute top-4 left-4 flex flex-col gap-2">
                  {template.id === "textOverlay" && (
                    <span className="bg-gradient-to-r from-purple-600 to-pink-500 text-white px-3 py-1.5 rounded-full text-xs font-bold shadow-lg flex items-center gap-1">
                      <HiStar className="text-yellow-300" />
                      Empfohlen
                    </span>
                  )}
                  {template.id === "promo" && (
                    <span className="bg-gradient-to-r from-blue-500 to-cyan-500 text-white px-3 py-1.5 rounded-full text-xs font-bold shadow-lg">
                      Beliebt
                    </span>
                  )}
                </div>

                {/* Price Badge or Already Purchased Badge */}
                <div className="absolute top-4 right-4">
                  {purchasedTemplateIds.includes(template.id) ? (
                    <div className="bg-gradient-to-r from-green-500 to-green-600 text-white px-4 py-2 rounded-full shadow-lg flex items-center space-x-1 border-2 border-white/20">
                      <HiCheckCircle className="text-lg font-bold" />
                      <span className="font-bold text-sm">Bereits gekauft</span>
                    </div>
                  ) : (
                    <div className="bg-gradient-to-r from-green-500 to-green-600 text-white px-4 py-2 rounded-full shadow-lg flex items-center space-x-1 border-2 border-white/20">
                      {/* <span className="text-xs font-medium uppercase tracking-wide">Price</span> */}
                      <span className="text-lg font-bold">€</span>
                      <span className="font-bold text-xl">{template.price}</span>
                    </div>
                  )}
                </div>
              </div>

              {/* Content Section */}
              <div className="p-4 sm:p-6 relative z-10">
                {/* Header: Title + Price/Rating */}
                <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-2 sm:gap-4 mb-3">
                  <h3 className={`text-lg sm:text-xl font-bold transition-colors duration-200 flex items-center gap-1 sm:gap-2 ${
                    template.id === "textOverlay" 
                      ? "text-purple-700 group-hover:text-purple-800" 
                      : "text-gray-800 group-hover:text-amber-600"
                  }`}>
                    {template.id === "textOverlay" && <HiSparkles className="text-purple-500 text-sm sm:text-base" />}
                    {index + 1}. {template.name}
                    {template.id === "textOverlay" && <HiSparkles className="text-purple-500 text-sm sm:text-base" />}
                  </h3>
                  <div className="flex items-center justify-between sm:flex-col sm:items-end gap-2 sm:gap-1">
                    <div className="flex items-center space-x-0.5 text-amber-500">
                      <HiStar className="text-xs sm:text-sm" />
                      <HiStar className="text-xs sm:text-sm" />
                      <HiStar className="text-xs sm:text-sm" />
                      <HiStar className="text-xs sm:text-sm" />
                      <HiStar className="text-xs sm:text-sm" />
                      <span className="text-xs text-gray-500 ml-1">(4.9)</span>
                    </div>
                    <div className="flex items-center text-green-600">
                      <span className="text-base sm:text-lg font-bold">€</span>
                      <span className="font-bold text-lg sm:text-xl">{template.price}</span>
                    </div>
                  </div>
                </div>

                {/* Description */}
                <p className="text-gray-600 text-xs sm:text-sm mb-4 leading-relaxed line-clamp-2 sm:line-clamp-none">
                  {template.description}
                </p>

                {/* Actions: Preview + Select Button */}
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                  {/* Preview Link */}
                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={(e) => {
                      e.stopPropagation();
                      e.preventDefault();
                      handlePreviewVideo(template.id, e);
                    }}
                    type="button"
                    className="flex items-center justify-center sm:justify-start space-x-1.5 text-amber-600 hover:text-amber-700 font-medium transition-colors duration-200 cursor-pointer text-sm py-2 sm:py-0"
                  >
                    <HiPlay className="text-sm" />
                    <span>Video-Vorschau ansehen</span>
                  </motion.button>

                  {/* Select Button */}
                  {purchasedTemplateIds.includes(template.id) ? (
                    <div className="w-full sm:w-auto px-4 sm:px-6 py-2.5 sm:py-2 rounded-lg font-medium bg-green-500 text-white shadow-lg flex items-center justify-center space-x-2 text-sm sm:text-base">
                      <HiCheckCircle className="text-lg" />
                      <span>Bereits gekauft</span>
                    </div>
                  ) : (
                    <motion.button
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      onClick={(e) => {
                        e.stopPropagation();
                        handleTemplateSelect(template.id);
                      }}
                      className={`w-full sm:w-auto px-4 sm:px-6 py-2.5 sm:py-2 rounded-lg font-medium transition-all duration-200 text-sm sm:text-base ${
                        selected === template.id
                          ? "bg-green-500 text-white shadow-lg"
                          : template.id === "textOverlay"
                          ? "bg-gradient-to-r from-purple-600 to-pink-500 hover:from-purple-700 hover:to-pink-600 text-white hover:shadow-lg"
                          : "bg-amber-500 hover:bg-amber-600 text-white hover:shadow-lg"
                      }`}
                    >
                      {selected === template.id ? (
                        <span className="flex items-center justify-center gap-2">
                          <HiCheckCircle className="text-lg" />
                          Ausgewählt
                        </span>
                      ) : "Auswählen"}
                    </motion.button>
                  )}
                </div>
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Selection Summary - Now handled by parent component's sticky bar */}

      {/* Confirmation Popup - Now handled by parent component */}

      {/* Video Preview Modal */}
      <AnimatePresence>
        {showVideoPreview && previewVideoUrl && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/80 backdrop-blur-sm"
            onClick={closeVideoPreview}
          >
            <motion.div
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, y: 20 }}
              className="bg-white rounded-t-2xl sm:rounded-2xl shadow-2xl w-full sm:max-w-4xl max-h-[95vh] sm:max-h-[90vh] overflow-hidden"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Modal Header */}
              <div className="flex items-center justify-between p-4 sm:p-6 border-b border-gray-200 bg-gradient-to-r from-amber-50 to-orange-50">
                <div className="flex items-center gap-2 sm:gap-3">
                  <HiPlay className="text-xl sm:text-2xl text-amber-600" />
                  <div>
                    <h2 className="text-lg sm:text-2xl font-bold text-gray-800">
                      Video-Vorschau
                    </h2>
                    <p className="text-xs sm:text-sm text-gray-600 hidden sm:block">
                      Vorschau des Template-Videos
                    </p>
                  </div>
                </div>
                <motion.button
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.9 }}
                  onClick={closeVideoPreview}
                  className="p-2 hover:bg-gray-200 rounded-lg transition-colors"
                >
                  <HiX className="text-xl sm:text-2xl text-gray-600" />
                </motion.button>
              </div>

              {/* Video Player */}
              <div className="p-2 sm:p-6 bg-black">
                <video
                  controls
                  autoPlay
                  playsInline
                  className="w-full rounded-lg"
                  style={{ maxHeight: "calc(95vh - 120px)" }}
                >
                  <source src={previewVideoUrl} type="video/mp4" />
                  Your browser does not support the video tag.
                </video>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
