"use client";
import { useRouter } from "next/navigation";
import { HiArrowLeft, HiShieldCheck, HiGlobeAlt } from "react-icons/hi";
import { motion } from "framer-motion";
import { useState } from "react";

export default function DataProtection() {
  const router = useRouter();
  const [language, setLanguage] = useState<'en' | 'de'>('de');

  const dataProtectionContent = {
    en: {
      title: "Data Protection",
      subtitle: "Data protection rules and your rights",
      content: `
        <h2 class="text-xl font-bold text-gray-800 mb-4">Data Protection Notice</h2>
        <p class="text-gray-600 mb-4">Last updated: [Date]</p>
        
        <h3 class="text-lg font-semibold text-gray-800 mb-3">1. Data Controller</h3>
        <p class="text-gray-600 mb-4">The data controller for your personal data is Wedding App GmbH, responsible for processing your information in accordance with applicable data protection laws.</p>
        
        <h3 class="text-lg font-semibold text-gray-800 mb-3">2. Legal Basis for Processing</h3>
        <p class="text-gray-600 mb-4">We process your personal data based on your consent, contract performance, legal obligations, and legitimate interests as outlined in our privacy policy.</p>
        
        <h3 class="text-lg font-semibold text-gray-800 mb-3">3. Your Data Protection Rights</h3>
        <p class="text-gray-600 mb-4">Under GDPR and other applicable laws, you have the right to access, rectify, erase, restrict processing, data portability, and object to processing of your personal data.</p>
        
        <h3 class="text-lg font-semibold text-gray-800 mb-3">4. Data Retention</h3>
        <p class="text-gray-600 mb-4">We retain your personal data only for as long as necessary to fulfill the purposes for which it was collected, including legal, accounting, or reporting requirements.</p>
        
        <h3 class="text-lg font-semibold text-gray-800 mb-3">5. International Transfers</h3>
        <p class="text-gray-600 mb-4">Your data may be transferred to and processed in countries outside your residence. We ensure appropriate safeguards are in place for such transfers.</p>
        
        <h3 class="text-lg font-semibold text-gray-800 mb-3">6. Contact Information</h3>
        <p class="text-gray-600 mb-4">For data protection inquiries, contact our Data Protection Officer at dpo@weddingapp.com or use our contact form.</p>
      `
    },
    de: {
      title: "Datenschutz",
      subtitle: "Datenschutzregeln und Ihre Rechte",
      content: `
        <h2 class="text-xl font-bold text-gray-800 mb-4">Datenschutzhinweis</h2>
        <p class="text-gray-600 mb-4">Zuletzt aktualisiert: [Datum]</p>
        
        <h3 class="text-lg font-semibold text-gray-800 mb-3">1. Verantwortlicher für die Datenverarbeitung</h3>
        <p class="text-gray-600 mb-4">Der Verantwortliche für die Verarbeitung Ihrer personenbezogenen Daten ist die Wedding App GmbH, die für die Verarbeitung Ihrer Informationen gemäß den geltenden Datenschutzgesetzen verantwortlich ist.</p>
        
        <h3 class="text-lg font-semibold text-gray-800 mb-3">2. Rechtsgrundlage für die Verarbeitung</h3>
        <p class="text-gray-600 mb-4">Wir verarbeiten Ihre personenbezogenen Daten auf Grundlage Ihrer Einwilligung, der Vertragserfüllung, gesetzlicher Verpflichtungen und berechtigter Interessen, wie in unserer Datenschutzerklärung beschrieben.</p>
        
        <h3 class="text-lg font-semibold text-gray-800 mb-3">3. Ihre Datenschutzrechte</h3>
        <p class="text-gray-600 mb-4">Nach DSGVO und anderen geltenden Gesetzen haben Sie das Recht auf Auskunft, Berichtigung, Löschung, Einschränkung der Verarbeitung, Datenübertragbarkeit und Widerspruch gegen die Verarbeitung Ihrer personenbezogenen Daten.</p>
        
        <h3 class="text-lg font-semibold text-gray-800 mb-3">4. Datenaufbewahrung</h3>
        <p class="text-gray-600 mb-4">Wir speichern Ihre personenbezogenen Daten nur so lange, wie es zur Erfüllung der Zwecke erforderlich ist, für die sie erhoben wurden, einschließlich gesetzlicher, buchhalterischer oder meldepflichtiger Anforderungen.</p>
        
        <h3 class="text-lg font-semibold text-gray-800 mb-3">5. Internationale Übermittlungen</h3>
        <p class="text-gray-600 mb-4">Ihre Daten können in Länder außerhalb Ihres Wohnsitzes übertragen und dort verarbeitet werden. Wir stellen sicher, dass angemessene Schutzmaßnahmen für solche Übermittlungen vorhanden sind.</p>
        
        <h3 class="text-lg font-semibold text-gray-800 mb-3">6. Kontaktinformationen</h3>
        <p class="text-gray-600 mb-4">Für Datenschutzanfragen kontaktieren Sie unseren Datenschutzbeauftragten unter dpo@weddingapp.com oder nutzen Sie unser Kontaktformular.</p>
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
                  <HiShieldCheck className="text-amber-600 text-3xl" />
                </div>
              </div>
              <h1 className="text-3xl md:text-4xl font-bold bg-gradient-to-r from-amber-700 to-orange-700 bg-clip-text text-transparent mb-2">
                {dataProtectionContent[language].title}
              </h1>
              <p className="text-gray-600 text-lg">{dataProtectionContent[language].subtitle}</p>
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
                dangerouslySetInnerHTML={{ __html: dataProtectionContent[language].content }}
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
                  ? 'Für Datenschutzanfragen stehen wir Ihnen gerne zur Verfügung.'
                  : 'We are happy to assist you with any data protection inquiries.'
                }
              </p>
            </motion.div>
          </div>
        </motion.div>
      </div>
    </div>
  );
}