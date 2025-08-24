"use client";
import { useRouter } from "next/navigation";
import { HiArrowLeft, HiDocumentText, HiGlobeAlt } from "react-icons/hi";
import { motion } from "framer-motion";
import { useState } from "react";

export default function ShortNotice() {
  const router = useRouter();
  const [language, setLanguage] = useState<'en' | 'de'>('de');

  const shortNoticeContent = {
    en: {
      title: "Short Notice",
      subtitle: "Important information about your wedding film",
      content: `
        <h2 class="text-xl font-bold text-gray-800 mb-4">Short Notice – Your Wedding Film</h2>
        <p class="text-gray-600 mb-4">Last updated: [Date]</p>
        
        <h3 class="text-lg font-semibold text-gray-800 mb-3">Access and Responsibility</h3>
        <p class="text-gray-600 mb-4">Access to this video is provided via a personal QR code. The sharing or publication of this code is solely the responsibility of the bridal couple.</p>
        
        <h3 class="text-lg font-semibold text-gray-800 mb-3">Liability Disclaimer</h3>
        <p class="text-gray-600 mb-4">Your Wedding Film assumes no liability for access by third parties or publications outside the app.</p>
        
        <h3 class="text-lg font-semibold text-gray-800 mb-3">Important Information</h3>
        <p class="text-gray-600 mb-4">Please ensure that you understand your responsibility regarding the sharing of your personal QR code. Once shared, access cannot be controlled by our platform.</p>
        
        <h3 class="text-lg font-semibold text-gray-800 mb-3">Contact</h3>
        <p class="text-gray-600 mb-4">If you have any questions about this notice, please contact us at support@weddingapp.com</p>
      `
    },
    de: {
      title: "Kurzhinweis",
      subtitle: "Wichtige Informationen zu Ihrem Hochzeitsfilm",
      content: `
        <h2 class="text-xl font-bold text-gray-800 mb-4">Kurzhinweis – Ihr Hochzeitsfilm</h2>
        <p class="text-gray-600 mb-4">Zuletzt aktualisiert: [Datum]</p>
        
        <h3 class="text-lg font-semibold text-gray-800 mb-3">Zugang und Verantwortung</h3>
        <p class="text-gray-600 mb-4">Der Zugang zu diesem Video erfolgt über einen persönlichen QR-Code. Das Teilen oder Veröffentlichen dieses Codes liegt ausschließlich in der Verantwortung des Brautpaares.</p>
        
        <h3 class="text-lg font-semibold text-gray-800 mb-3">Haftungsausschluss</h3>
        <p class="text-gray-600 mb-4">Your Wedding Film übernimmt keine Haftung für den Zugang durch Dritte oder Veröffentlichungen außerhalb der App.</p>
        
        <h3 class="text-lg font-semibold text-gray-800 mb-3">Wichtige Informationen</h3>
        <p class="text-gray-600 mb-4">Bitte stellen Sie sicher, dass Sie Ihre Verantwortung bezüglich des Teilens Ihres persönlichen QR-Codes verstehen. Einmal geteilt, kann der Zugang nicht mehr durch unsere Plattform kontrolliert werden.</p>
        
        <h3 class="text-lg font-semibold text-gray-800 mb-3">Kontakt</h3>
        <p class="text-gray-600 mb-4">Bei Fragen zu diesem Hinweis kontaktieren Sie uns bitte unter support@weddingapp.com</p>
      `
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-amber-50 via-orange-50 to-yellow-50 relative overflow-hidden">
      {/* Background decorative elements */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute -top-20 md:-top-40 -right-20 md:-right-40 w-40 md:w-80 h-40 md:h-80 bg-amber-100 rounded-full mix-blend-multiply filter blur-xl opacity-20"></div>
        <div className="absolute -bottom-20 md:-bottom-40 -left-20 md:-left-40 w-40 md:w-80 h-40 md:h-80 bg-orange-100 rounded-full mix-blend-multiply filter blur-xl opacity-15"></div>
        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-48 md:w-96 h-48 md:h-96 bg-yellow-100 rounded-full mix-blend-multiply filter blur-xl opacity-15"></div>
      </div>

      {/* Back button */}
      <motion.div
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.6 }}
        className="absolute top-6 left-6 z-20"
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

      {/* Main Content */}
      <div className="relative z-10 flex items-center justify-center min-h-screen p-4 md:p-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="w-full max-w-2xl md:max-w-3xl lg:max-w-4xl xl:max-w-5xl"
        >
          <div className="bg-white/95 backdrop-blur-lg rounded-2xl md:rounded-3xl shadow-xl p-6 md:p-8 border border-amber-100/50">
            {/* Header */}
            <motion.div
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2, duration: 0.6 }}
              className="text-center mb-8"
            >
              <div className="flex justify-center mb-4">
                <div className="w-16 h-16 bg-amber-100 rounded-full flex items-center justify-center">
                  <HiDocumentText className="text-amber-600 text-3xl" />
                </div>
              </div>
              <h1 className="text-3xl md:text-4xl font-bold bg-gradient-to-r from-amber-700 to-orange-700 bg-clip-text text-transparent mb-2">
                {shortNoticeContent[language].title}
              </h1>
              <p className="text-gray-600 text-lg">{shortNoticeContent[language].subtitle}</p>
            </motion.div>

            {/* Language Toggle */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3, duration: 0.6 }}
              className="flex justify-center mb-6"
            >
              <div className="bg-gray-100 rounded-xl p-1 flex">
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => setLanguage('de')}
                  className={`px-4 py-2 rounded-lg font-medium transition-all duration-300 flex items-center ${
                    language === 'de'
                      ? 'bg-white text-amber-700 shadow-md'
                      : 'text-gray-600 hover:text-gray-800'
                  }`}
                >
                  <HiGlobeAlt className="mr-2" />
                  Deutsch
                </motion.button>
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => setLanguage('en')}
                  className={`px-4 py-2 rounded-lg font-medium transition-all duration-300 flex items-center ${
                    language === 'en'
                      ? 'bg-white text-amber-700 shadow-md'
                      : 'text-gray-600 hover:text-gray-800'
                  }`}
                >
                  <HiGlobeAlt className="mr-2" />
                  English
                </motion.button>
              </div>
            </motion.div>

            {/* Content */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4, duration: 0.6 }}
              className="prose prose-lg max-w-none"
            >
              <div 
                className="text-left"
                dangerouslySetInnerHTML={{ __html: shortNoticeContent[language].content }}
              />
            </motion.div>

            {/* Footer */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5, duration: 0.6 }}
              className="text-center mt-8 pt-6 border-t border-gray-200"
            >
              <p className="text-gray-500 text-sm">
                {language === 'de' 
                  ? 'Für weitere Fragen stehen wir Ihnen gerne zur Verfügung.'
                  : 'We are happy to assist you with any further questions.'
                }
              </p>
            </motion.div>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
