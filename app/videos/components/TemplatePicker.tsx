import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { HiPlay, HiHeart, HiStar, HiEye, HiCheckCircle, HiX, HiCurrencyDollar } from "react-icons/hi";
import Image from "next/image";
import { localTemplates, Template } from "../../../public/json/templates";

export default function TemplatePicker({
  onSelect,
  userId,
}: {
  onSelect: (templateId: string, price: number) => void;
  userId?: string;
}) {
  const [templates, setTemplates] = useState<Template[]>([]);
  const [selected, setSelected] = useState<string>("");
  const [hoveredTemplate, setHoveredTemplate] = useState<string | null>(null);
  const [showConfirmation, setShowConfirmation] = useState(false);
  const [selectedTemplate, setSelectedTemplate] = useState<Template | null>(null);
  const [showVideoPreview, setShowVideoPreview] = useState(false);
  const [previewVideoUrl, setPreviewVideoUrl] = useState<string>("");
  const [purchasedTemplateIds, setPurchasedTemplateIds] = useState<string[]>([]);
  const [loadingPurchases, setLoadingPurchases] = useState(false);

  useEffect(() => {
    // Shuffle templates for random display
    const shuffledTemplates = localTemplates.sort(() => Math.random() - 0.5);
    setTemplates(shuffledTemplates);
  }, []);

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
      setSelectedTemplate(template);
      setShowConfirmation(true);
    }
  };

  const handleConfirmSelection = () => {
    if (selectedTemplate) {
      onSelect(selectedTemplate.id, selectedTemplate.price);
      setShowConfirmation(false);
    }
  };

  const handleCancelSelection = () => {
    setShowConfirmation(false);
    setSelectedTemplate(null);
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
      <div className="text-center mb-8">
        <h2 className="text-2xl sm:text-3xl font-bold text-gray-800 mb-3">
          Wählt euer perfektes Template
        </h2>
        <p className="text-gray-600 max-w-2xl mx-auto">
          Jedes Template wurde sorgfältig gestaltet, um eure
          Hochzeitserinnerungen perfekt zu präsentieren
        </p>
      </div>

      {/* Templates Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {templates.map((template, index) => (
          <motion.div
            key={template.id}
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: index * 0.1 }}
            whileHover={{ scale: 1.02, y: -5 }}
            className={`relative group cursor-pointer transition-all duration-300 ${
              selected === template.id
                ? "ring-4 ring-amber-500 ring-offset-4"
                : ""
            }`}
            onMouseEnter={() => setHoveredTemplate(template.id)}
            onMouseLeave={() => setHoveredTemplate(null)}
          >
            {/* Template Card */}
            <div className="bg-white rounded-2xl overflow-hidden shadow-lg hover:shadow-2xl transition-all duration-300 border border-gray-200">
              {/* Image Section */}
              <div className="relative h-64 overflow-hidden">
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
                        onClick={(e) => {
                          e.stopPropagation();
                          handleTemplateSelect(template.id);
                        }}
                        className="bg-amber-500 hover:bg-amber-600 text-white px-6 py-3 rounded-full font-semibold flex items-center space-x-2 transition-colors duration-200"
                      >
                        <HiPlay className="text-lg" />
                        <span>Auswählen</span>
                      </motion.button>

                      <motion.button
                        whileHover={{ scale: 1.1 }}
                        whileTap={{ scale: 0.9 }}
                        className="bg-white/20 backdrop-blur-sm text-white px-4 py-3 rounded-full hover:bg-white/30 transition-colors duration-200"
                      >
                        <HiEye className="text-lg" />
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

                {/* Template Style Badge */}
                <div className="absolute top-4 left-4">
                  <span className="bg-amber-500/90 backdrop-blur-sm text-white px-3 py-1 rounded-full text-xs font-medium">
                    {template.id}
                  </span>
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
                      <HiCurrencyDollar className="text-lg font-bold" />
                      <span className="font-bold text-xl">{template.price}</span>
                    </div>
                  )}
                </div>
              </div>

              {/* Content Section */}
              <div className="p-6 relative z-10">
                <div className="flex items-start justify-between mb-3">
                  <h3 className="text-xl font-bold text-gray-800 group-hover:text-amber-600 transition-colors duration-200">
                    {template.name}
                  </h3>
                  <div className="text-right">
                    <div className="flex items-center space-x-1 text-amber-500 mb-1">
                      <HiStar className="text-sm" />
                      <HiStar className="text-sm" />
                      <HiStar className="text-sm" />
                      <HiStar className="text-sm" />
                      <HiStar className="text-sm" />
                    </div>
                    <div className="flex items-center space-x-1 text-green-600">
                      {/* <span className="text-xs font-medium text-gray-500 uppercase tracking-wide">Price</span> */}
                      <HiCurrencyDollar className="text-lg font-bold" />
                      <span className="font-bold text-xl">{template.price}</span>
                    </div>
                  </div>
                </div>

                <p className="text-gray-600 text-sm mb-4 leading-relaxed">
                  {template.description}
                </p>

                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center space-x-4 text-sm">
                    <motion.button
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      onClick={(e) => {
                        e.stopPropagation();
                        e.preventDefault();
                        handlePreviewVideo(template.id, e);
                      }}
                      type="button"
                      className="flex items-center space-x-1 text-amber-600 hover:text-amber-700 font-medium transition-colors duration-200 cursor-pointer"
                    >
                      <HiPlay className="text-xs" />
                      <span>Preview Video Template</span>
                    </motion.button>
                    <div className="flex items-center space-x-1 text-gray-500">
                      <HiHeart className="text-xs" />
                      <span>4.9/5</span>
                    </div>
                  </div>

                  {purchasedTemplateIds.includes(template.id) ? (
                    <div className="px-6 py-2 rounded-lg font-medium bg-green-500 text-white shadow-lg flex items-center space-x-2">
                      <HiCheckCircle className="text-lg" />
                      <span>Bereits gekauft</span>
                    </div>
                  ) : (
                    <motion.button
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      onClick={() => handleTemplateSelect(template.id)}
                      className={`px-6 py-2 rounded-lg font-medium transition-all duration-200 ${
                        selected === template.id
                          ? "bg-green-500 text-white shadow-lg"
                          : "bg-amber-500 hover:bg-amber-600 text-white hover:shadow-lg"
                      }`}
                    >
                      {selected === template.id ? "Ausgewählt" : "Auswählen"}
                    </motion.button>
                  )}
                </div>
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Selection Summary */}
      {selected && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center p-6 bg-gradient-to-r from-amber-50 to-orange-50 rounded-2xl border border-amber-200"
        >
          <h3 className="text-lg font-semibold text-gray-800 mb-2">
            Template ausgewählt!
          </h3>
          <p className="text-gray-600 mb-4">
            Klicke auf &quot;Weiter&quot; um mit der Bestellung fortzufahren
          </p>
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            className="bg-gradient-to-r from-amber-500 to-orange-500 text-white px-8 py-3 rounded-xl font-semibold shadow-lg hover:shadow-xl transition-all duration-200"
          >
            Weiter zur Bestellung
          </motion.button>
        </motion.div>
      )}

      {/* Confirmation Popup */}
      <AnimatePresence>
        {showConfirmation && selectedTemplate && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 flex items-center justify-center z-50 backdrop-blur-md bg-black/50"
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-white rounded-2xl shadow-2xl max-w-md w-full mx-4 p-6 border border-amber-100"
            >
              {/* Header */}
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-xl font-bold text-gray-800">
                  Template bestätigen
                </h3>
                <motion.button
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.9 }}
                  onClick={handleCancelSelection}
                  className="text-gray-400 hover:text-gray-600 transition-colors duration-200"
                >
                  <HiX className="text-2xl" />
                </motion.button>
              </div>

              {/* Template Preview */}
              <div className="mb-6">
                <div className="relative h-32 overflow-hidden rounded-xl mb-4">
                  <Image
                    src={selectedTemplate.img}
                    alt={selectedTemplate.name}
                    width={300}
                    height={128}
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute top-2 right-2 bg-gradient-to-r from-green-500 to-green-600 text-white px-3 py-2 rounded-lg shadow-lg flex items-center space-x-1 border border-white/20">
                    {/* <span className="text-xs font-medium uppercase tracking-wide">Price</span> */}
                    <HiCurrencyDollar className="text-sm font-bold" />
                    <span className="font-bold text-base">{selectedTemplate.price}</span>
                  </div>
                </div>
                
                <div className="text-center">
                  <h4 className="text-lg font-semibold text-gray-800 mb-2">
                    {selectedTemplate.name}
                  </h4>
                  <p className="text-gray-600 text-sm mb-3">
                    {selectedTemplate.description}
                  </p>
                  
                  <div className="bg-gradient-to-r from-green-50 to-emerald-50 rounded-lg p-4 border-2 border-green-200">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-gray-700 font-semibold text-lg">Total Price:</span>
                      <div className="flex items-center space-x-1 text-green-600">
                        <HiCurrencyDollar className="text-2xl font-bold" />
                        <span className="font-bold text-3xl">{selectedTemplate.price}</span>
                      </div>
                    </div>
                    <p className="text-sm text-gray-600 text-center font-medium">
                      This amount will be charged for creating your wedding video
                    </p>
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex space-x-3">
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={handleCancelSelection}
                  className="flex-1 py-3 px-4 rounded-xl bg-gray-200 text-gray-800 font-semibold hover:bg-gray-300 transition-colors duration-200"
                >
                  Abbrechen
                </motion.button>
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={handleConfirmSelection}
                  className="flex-1 py-3 px-4 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 text-white font-semibold hover:from-amber-600 hover:to-orange-600 transition-all duration-200 shadow-lg hover:shadow-xl"
                >
                  Bestätigen
                </motion.button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Video Preview Modal */}
      <AnimatePresence>
        {showVideoPreview && previewVideoUrl && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm"
            onClick={closeVideoPreview}
          >
            <motion.div
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, y: 20 }}
              className="bg-white rounded-2xl shadow-2xl w-full max-w-4xl max-h-[90vh] overflow-hidden"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Modal Header */}
              <div className="flex items-center justify-between p-6 border-b border-gray-200 bg-gradient-to-r from-amber-50 to-orange-50">
                <div className="flex items-center gap-3">
                  <HiPlay className="text-2xl text-amber-600" />
                  <div>
                    <h2 className="text-2xl font-bold text-gray-800">
                      Sample Video Preview
                    </h2>
                    <p className="text-sm text-gray-600">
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
                  <HiX className="text-2xl text-gray-600" />
                </motion.button>
              </div>

              {/* Video Player */}
              <div className="p-6 bg-black">
                <video
                  controls
                  autoPlay
                  className="w-full rounded-lg"
                  style={{ maxHeight: "calc(90vh - 200px)" }}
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
