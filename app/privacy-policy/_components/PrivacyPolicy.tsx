"use client";
import { useRouter } from "next/navigation";
import { HiArrowLeft, HiDocumentText, HiGlobeAlt } from "react-icons/hi";
import { motion } from "framer-motion";
import { useState } from "react";

export default function PrivacyPolicy() {
  const router = useRouter();
  const [language, setLanguage] = useState<'en' | 'de'>('de');

  const privacyContent = {
    en: {
      title: "Privacy Policy",
      subtitle: "Please carefully read our privacy policy",
      content: `
        <h2 class="text-xl font-bold text-gray-800 mb-4">Privacy & Liability – Your Wedding Film</h2>
        <p class="text-gray-600 mb-4">Last updated: [Date]</p>
        
        <h3 class="text-lg font-semibold text-gray-800 mb-3">1. Our Role as Provider</h3>
        <p class="text-gray-600 mb-4">Your Wedding Film provides a technical platform for the automatic creation and delivery of wedding videos. The finished films can be accessed via an individual QR code provided to the respective bridal couple.</p>
        <p class="text-gray-600 mb-4">We are committed to complying with all legal requirements of the General Data Protection Regulation (GDPR). This includes, in particular, the secure processing, storage, and – if requested – deletion of personal data.</p>
        
        <h3 class="text-lg font-semibold text-gray-800 mb-3">2. Responsibility of Users (Bridal Couples)</h3>
        <p class="text-gray-600 mb-4">The bridal couple receives a personal QR code through which the wedding video can be accessed.</p>
        <ul class="list-disc list-inside text-gray-600 mb-4 space-y-2">
          <li>The sharing or publication of this QR code is solely the responsibility of the bridal couple.</li>
          <li>Once the QR code is shared or made public, other persons may gain access to the video.</li>
          <li>Any consequences of sharing (e.g., publication on social media or by third parties) are the sole responsibility of the bridal couple.</li>
        </ul>
        
        <h3 class="text-lg font-semibold text-gray-800 mb-3">3. Disclaimer of Liability</h3>
        <p class="text-gray-600 mb-4">Your Wedding Film assumes no liability for data protection violations or legal consequences arising from the publication or distribution of the QR code by users.</p>
        <p class="text-gray-600 mb-4">In particular, we are not liable for:</p>
        <ul class="list-disc list-inside text-gray-600 mb-4 space-y-2">
          <li>the voluntary sharing of the QR code with third parties,</li>
          <li>the publication of videos or links on social media platforms,</li>
          <li>the misuse of the app by unauthorized persons resulting from the sharing of the QR code.</li>
        </ul>
        <p class="text-gray-600 mb-4">Our liability is limited to the technical operation and provision of the app itself.</p>
        
        <h3 class="text-lg font-semibold text-gray-800 mb-3">4. Summary</h3>
        <p class="text-gray-600 mb-4">As the provider, we make the platform available and secure the data within our area of responsibility. Users are responsible for how and with whom they share the QR code and whether the content is published.</p>
        
        <h3 class="text-lg font-semibold text-gray-800 mb-3">5. Contact Us</h3>
        <p class="text-gray-600 mb-4">If you have any questions about this Privacy Policy, please contact us at privacy@weddingapp.com</p>
      `
    },
    de: {
      title: "Datenschutzerklärung",
      subtitle: "Bitte lesen Sie unsere Datenschutzerklärung sorgfältig durch",
      content: `
        <h2 class="text-xl font-bold text-gray-800 mb-4">Datenschutz & Haftung – Ihr Hochzeitsfilm</h2>
        <p class="text-gray-600 mb-4">Zuletzt aktualisiert: [Datum]</p>
        
        <h3 class="text-lg font-semibold text-gray-800 mb-3">1. Unsere Rolle als Anbieter</h3>
        <p class="text-gray-600 mb-4">Your Wedding Film stellt eine technische Plattform für die automatische Erstellung und Bereitstellung von Hochzeitsvideos zur Verfügung. Die fertigen Filme können über einen individuellen QR-Code abgerufen werden, der dem jeweiligen Brautpaar zur Verfügung gestellt wird.</p>
        <p class="text-gray-600 mb-4">Wir verpflichten uns, alle rechtlichen Anforderungen der Datenschutz-Grundverordnung (DSGVO) einzuhalten. Dies umfasst insbesondere die sichere Verarbeitung, Speicherung und – auf Anfrage – Löschung personenbezogener Daten.</p>
        
        <h3 class="text-lg font-semibold text-gray-800 mb-3">2. Verantwortung der Nutzer (Brautpaare)</h3>
        <p class="text-gray-600 mb-4">Das Brautpaar erhält einen persönlichen QR-Code, über den das Hochzeitsvideo abgerufen werden kann.</p>
        <ul class="list-disc list-inside text-gray-600 mb-4 space-y-2">
          <li>Das Teilen oder Veröffentlichen dieses QR-Codes liegt ausschließlich in der Verantwortung des Brautpaares.</li>
          <li>Sobald der QR-Code geteilt oder öffentlich gemacht wird, können andere Personen Zugang zum Video erhalten.</li>
          <li>Alle Konsequenzen des Teilens (z.B. Veröffentlichung in sozialen Medien oder durch Dritte) liegen ausschließlich in der Verantwortung des Brautpaares.</li>
        </ul>
        
        <h3 class="text-lg font-semibold text-gray-800 mb-3">3. Haftungsausschluss</h3>
        <p class="text-gray-600 mb-4">Your Wedding Film übernimmt keine Haftung für Datenschutzverstöße oder rechtliche Konsequenzen, die sich aus der Veröffentlichung oder Verbreitung des QR-Codes durch Nutzer ergeben.</p>
        <p class="text-gray-600 mb-4">Insbesondere haften wir nicht für:</p>
        <ul class="list-disc list-inside text-gray-600 mb-4 space-y-2">
          <li>das freiwillige Teilen des QR-Codes mit Dritten,</li>
          <li>die Veröffentlichung von Videos oder Links auf Social-Media-Plattformen,</li>
          <li>den Missbrauch der App durch unbefugte Personen infolge des Teilens des QR-Codes.</li>
        </ul>
        <p class="text-gray-600 mb-4">Unsere Haftung beschränkt sich auf den technischen Betrieb und die Bereitstellung der App selbst.</p>
        
        <h3 class="text-lg font-semibold text-gray-800 mb-3">4. Zusammenfassung</h3>
        <p class="text-gray-600 mb-4">Als Anbieter stellen wir die Plattform zur Verfügung und sichern die Daten in unserem Verantwortungsbereich. Nutzer sind verantwortlich dafür, wie und mit wem sie den QR-Code teilen und ob der Inhalt veröffentlicht wird.</p>
        
        <h3 class="text-lg font-semibold text-gray-800 mb-3">5. Kontakt</h3>
        <p class="text-gray-600 mb-4">Wenn Sie Fragen zu dieser Datenschutzerklärung haben, kontaktieren Sie uns bitte unter privacy@weddingapp.com</p>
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
                {privacyContent[language].title}
              </h1>
              <p className="text-gray-600 text-lg">{privacyContent[language].subtitle}</p>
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
                dangerouslySetInnerHTML={{ __html: privacyContent[language].content }}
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
                  ? 'Für weitere Fragen kontaktieren Sie uns gerne.'
                  : 'For further questions, please don\'t hesitate to contact us.'
                }
              </p>
            </motion.div>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
