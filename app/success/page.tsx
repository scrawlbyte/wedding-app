"use client";

import React, { useRef, Suspense, useState, useEffect, useCallback } from "react";
import QRCode from "react-qr-code";
import { withLayout } from "../../components/withLayout";
import { useSearchParams } from "next/navigation";
import html2canvas from "html2canvas";
import { motion, AnimatePresence } from "framer-motion";
import {
  HiQrcode,
  HiShare,
  HiPrinter,
  HiCheckCircle,
  HiDownload,
  HiHeart,
  HiSparkles,
} from "react-icons/hi";
import { FaWhatsapp, FaDownload } from "react-icons/fa";
import Image from "next/image";
import jsPDF from "jspdf";
import qrcode from "qrcode";
import axios from "axios";
import { PDFTemplate } from "./components/PDFTemplate";

function SuccessPageContent() {
  const searchParams = useSearchParams();
  const userId = searchParams.get("userId") || "";
  const templateId = searchParams.get("templateId") || "";
  const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || "";
  const url = `${baseUrl}/upload-photos?templateId=${templateId}&userId=${userId}&userType=guest`;
  // const url = `${baseUrl}/upload-photos?templateId=${templateId}&userId=${userId}&userType=guest`;
  const qrRef = useRef<HTMLDivElement>(null);
  const pdfRef = useRef<HTMLDivElement>(null);
  const [isPrinting, setIsPrinting] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [pdfBlob, setPdfBlob] = useState<Blob | null>(null);
  const [isGenerating, setIsGenerating] = useState(true);
  const [isSharing, setIsSharing] = useState(false);
  const [weddingDetails, setWeddingDetails] = useState({
    brideName: "Sarah",
    groomName: "Michael",
    marriageDate: "15. Dezember 2024",
    location: "Schloss Schönbrunn, Wien",
  });
  const [isLoadingWeddingData, setIsLoadingWeddingData] = useState(true);

  // Fetch wedding details from API
  const fetchWeddingDetails = useCallback(async () => {
    try {
      setIsLoadingWeddingData(true);
      const response = await axios.get("/api/user/marriage");
      console.log("API Response:", response.data);
      
      if (response.data.success && response.data.data) {
        const marriageData = response.data.data;

        // Format the date to German format
        const formattedDate = new Date(marriageData.date).toLocaleDateString('de-DE', {
          day: '2-digit',
          month: 'long',
          year: 'numeric'
        });

        const updatedWeddingDetails = {
          brideName: marriageData.brideName,
          groomName: marriageData.groomName,
          marriageDate: formattedDate,
          location: marriageData.place,
        };

        console.log("Updated wedding details:", updatedWeddingDetails);
        setWeddingDetails(updatedWeddingDetails);

        // Generate PDF directly
        generateInitialPDF({
          brideName: marriageData.brideName,
          groomName: marriageData.groomName,
          marriageDate: formattedDate,
          location: marriageData.place,
        });
      } else {
        console.log("No marriage data found, using default values");
        // Keep default values if no data found
      }
    } catch (error) {
      console.error("Error fetching wedding details:", error);
      console.log("API call failed, using default wedding details");
      // Keep default values if API fails
    } finally {
      setIsLoadingWeddingData(false);
    }
  }, []);

  // Ensure purchase is created in database (fallback if webhook didn't fire)
  useEffect(() => {
    const ensurePurchase = async () => {
      if (userId && templateId) {
        try {
          const response = await fetch("/api/purchases/ensure", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              userId,
              templateId,
            }),
          });
          const data = await response.json();
          if (data.success) {
            console.log("✅ Purchase ensured:", data.isNew ? "Created" : "Already exists");
          }
        } catch (error) {
          console.error("Error ensuring purchase:", error);
        }
      }
    };

    ensurePurchase();
  }, [userId, templateId]);

  // Generate PDF once when component loads
  useEffect(() => {
    const initializeComponent = async () => {
      // First fetch wedding details
      await fetchWeddingDetails();

      // Wait for DOM to be ready
      await new Promise((resolve) => setTimeout(resolve, 500));
    };

    initializeComponent();
  }, [fetchWeddingDetails]);

  // Regenerate PDF when wedding details change
  useEffect(() => {
    if (!isLoadingWeddingData) {
      generateInitialPDF(weddingDetails);
    }
  }, [weddingDetails, isLoadingWeddingData]);

  const generateInitialPDF = async (weddingDetails: any) => {
    if (!pdfRef.current) return;

    try {
      setIsGenerating(true);

      // Wait for wedding data to load and everything to render
      await new Promise((resolve) => setTimeout(resolve, 1000));

      const canvas = await html2canvas(pdfRef.current, {
        scale: 2,
        useCORS: true,
        allowTaint: true,
        backgroundColor: "#ffffff",
        logging: false,
        width: 500,
        height: 800,
      });

      const imgData = canvas.toDataURL("image/png");
      const pdf = new jsPDF("p", "mm", "a4");

      // Calculate dimensions to fit on single page
      const pageWidth = 210; // A4 width in mm
      const pageHeight = 297; // A4 height in mm

      // Calculate image dimensions to fit on page with margins
      const margin = 10; // 10mm margin on all sides
      const maxWidth = pageWidth - 2 * margin;
      const maxHeight = pageHeight - 2 * margin;

      // Calculate scaling to fit image on single page
      const imgWidth = maxWidth;
      const imgHeight = (canvas.height * imgWidth) / canvas.width;

      // If image is too tall, scale down proportionally
      let finalWidth = imgWidth;
      let finalHeight = imgHeight;

      if (imgHeight > maxHeight) {
        finalHeight = maxHeight;
        finalWidth = (canvas.width * finalHeight) / canvas.height;
      }

      // Center the image on the page
      const x = (pageWidth - finalWidth) / 2;
      const y = (pageHeight - finalHeight) / 2;

      pdf.addImage(imgData, "PNG", x, y, finalWidth, finalHeight);

      // Convert PDF to blob and store it
      const pdfBlob = pdf.output("blob");
      setPdfBlob(pdfBlob);

      console.log("PDF generated successfully!");
    } catch (error) {
      console.error("Error generating initial PDF:", error);
    } finally {
      setIsGenerating(false);
    }
  };

  const shareMessage = (url: string, bride: string, groom: string, qrImageUrl?: string) => `
🎉 *${bride} & ${groom}* laden dich zu ihrem Hochzeitsalbum ein!

📸 *So funktioniert's:*
• Scanne den QR-Code unten
• Oder klicke auf den Link
• Lade deine Fotos hoch
• Erstelle dein eigenes Video

🔗 *Link:* ${url}

${qrImageUrl ? `📱 *QR-Code:* ${qrImageUrl}` : ''}

💝 *Werde Teil der gemeinsamen Erinnerung!*
✨ Teilen, Erstellen, Erleben ✨`;

  async function blobFromRef(ref: React.RefObject<HTMLDivElement | null>) {
    if (!ref.current) return null;
    const canvas = await html2canvas(ref.current, {
      scale: 2,
      useCORS: true,
      allowTaint: true,
      backgroundColor: "#ffffff",
      logging: false,
    });
    return new Promise<Blob | null>((resolve) =>
      canvas.toBlob((b) => resolve(b), "image/png", 0.95)
    );
  }

  const handleWhatsAppShare = async () => {
    try {
      setShowSuccess(false);

      // Get QR code as blob
      const qrBlob = await blobFromRef(qrRef);
      if (!qrBlob) {
        alert("QR code not available. Please try again.");
        return;
      }

      // Upload QR code to server
      const formData = new FormData();
      formData.append("qrImage", qrBlob, `wedding-qr-${weddingDetails.brideName}-${weddingDetails.groomName}.png`);
      formData.append("brideName", weddingDetails.brideName);
      formData.append("groomName", weddingDetails.groomName);

      const uploadResponse = await fetch("/api/upload-qr", {
        method: "POST",
        body: formData,
      });

      if (!uploadResponse.ok) {
        throw new Error("Failed to upload QR code");
      }

      const uploadData = await uploadResponse.json();
      if (!uploadData.success) {
        throw new Error(uploadData.message || "Upload failed");
      }

      const qrImageUrl = uploadData.qrImageUrl;

      // Debug: Log the wedding details being used
      console.log("WhatsApp Share - Using wedding details:", weddingDetails);

      // Create enhanced WhatsApp message
      const enhancedMessage = shareMessage(
        url,
        weddingDetails.brideName,
        weddingDetails.groomName,
        qrImageUrl
      );

      // Try Web Share API first (mobile) - this can share images
      if ("share" in navigator && "canShare" in navigator) {
        try {
          // Create a file from the blob for sharing
          const qrFile = new File([qrBlob], `wedding-qr-${weddingDetails.brideName}-${weddingDetails.groomName}.png`, {
            type: 'image/png'
          });

          // Check if we can share files
          if (navigator.canShare && navigator.canShare({ files: [qrFile] })) {
            await navigator.share({
              text: enhancedMessage,
              title: `${weddingDetails.brideName} & ${weddingDetails.groomName} Wedding Album`,
              files: [qrFile]
            });
            setShowSuccess(true);
            setTimeout(() => setShowSuccess(false), 3000);
            return;
          } else {
            // Fallback to text only
            await navigator.share({
              text: enhancedMessage,
              title: `${weddingDetails.brideName} & ${weddingDetails.groomName} Wedding Album`,
            });
            setShowSuccess(true);
            setTimeout(() => setShowSuccess(false), 3000);
            return;
          }
        } catch (e) {
          console.log("Web Share failed, falling back to WhatsApp Web...", e);
        }
      }

      // Enhanced WhatsApp Web sharing with better message structure
      const waUrl = `https://wa.me/?text=${encodeURIComponent(enhancedMessage)}`;
      
      // Open in new tab
      const newWindow = window.open(waUrl, "_blank", "width=600,height=600");
      
      if (!newWindow) {
        // Fallback if popup blocked
        window.location.href = waUrl;
      }

      setShowSuccess(true);
      setTimeout(() => setShowSuccess(false), 3000);

    } catch (error) {
      console.error("WhatsApp share error:", error);
      alert("Failed to share on WhatsApp. Please try again.");
    }
  };

  const handleDownloadQR = async () => {
    try {
      const qrBlob = await blobFromRef(qrRef);
      if (!qrBlob) {
        alert("QR code not available. Please try again.");
        return;
      }

      // Create download link
      const url = URL.createObjectURL(qrBlob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `wedding-qr-${weddingDetails.brideName}-${weddingDetails.groomName}.png`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);

      setShowSuccess(true);
      setTimeout(() => setShowSuccess(false), 3000);
    } catch (error) {
      console.error("Download error:", error);
      alert("Download failed. Please try again.");
    }
  };

  const handlePrint = () => {
    if (!pdfBlob) {
      alert("PDF wird noch generiert. Bitte warten Sie einen Moment.");
      return;
    }

    setIsPrinting(true);
    try {
      // Create a URL for the PDF blob
      const pdfUrl = URL.createObjectURL(pdfBlob);

      // Open PDF in new window for printing
      const printWindow = window.open(pdfUrl);
      if (printWindow) {
        printWindow.onload = () => {
          printWindow.print();
        };
      }

      setShowSuccess(true);
      setTimeout(() => setShowSuccess(false), 3000);

      // Clean up URL after a delay
      setTimeout(() => URL.revokeObjectURL(pdfUrl), 5000);
    } catch (error) {
      console.error("Error printing:", error);
      alert("Fehler beim Drucken. PDF wird heruntergeladen.");

      // Fallback download
      const downloadUrl = URL.createObjectURL(pdfBlob);
      const link = document.createElement("a");
      link.href = downloadUrl;
      link.download = `wedding-qr-${weddingDetails.brideName}-${weddingDetails.groomName}.pdf`;
      link.click();
      URL.revokeObjectURL(downloadUrl);
    } finally {
      setIsPrinting(false);
    }
  };

  return (
    <div className="w-full min-h-screen relative overflow-hidden">
      {/* Background with gradient and pattern */}
      {/* <div className="absolute inset-0 bg-gradient-to-br from-amber-50 via-orange-50 to-amber-100" /> */}
      <div className="absolute inset-0 opacity-10">
        <div
          className="absolute inset-0"
          style={{
            backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23f59e0b' fill-opacity='0.1'%3E%3Ccircle cx='30' cy='30' r='2'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`,
          }}
        />
      </div>

      {/* Content */}
      <div className="relative z-10 w-full min-h-screen p-6 flex flex-col items-center justify-center">
        {/* Success Animation */}
        <motion.div
          initial={{ scale: 0, rotate: -180 }}
          animate={{ scale: 1, rotate: 0 }}
          transition={{ duration: 0.8, type: "spring", stiffness: 100 }}
          className="mb-8"
        >
          <div className="w-24 h-24 bg-green-500 rounded-full flex items-center justify-center shadow-2xl">
            <HiCheckCircle className="text-5xl text-white" />
          </div>
        </motion.div>

        {/* Wedding Logo */}
        {/* <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="mb-6"
        >
          <div className="w-20 h-20 relative bg-white rounded-full p-2 shadow-lg border-2 border-amber-200">
            <Image
              src="/weddingLogo.png"
              alt="Wedding Logo"
              fill
              className="object-contain"
            />
          </div>
        </motion.div> */}

        {/* Main Heading */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.3 }}
          className="text-center mb-8"
        >
          <h1
            className="text-4xl sm:text-5xl font-poiret font-bold text-gray-800 mb-4 drop-shadow-lg"
            style={{ fontFamily: "'Poiret One', cursive" }}
          >
            Erfolgreich erstellt! 🎉
          </h1>
          <p className="text-lg sm:text-xl text-gray-600 max-w-2xl mx-auto leading-relaxed">
            Dein Hochzeitsvideo-Template wurde erfolgreich ausgewählt. Teile den
            QR-Code mit deinen Gästen, damit sie Fotos hochladen können.
          </p>
        </motion.div>

        {/* QR Code Section */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.4 }}
          className="mb-8"
        >
          <div className="text-center mb-4">
            <h2 className="text-2xl font-bold text-gray-800 mb-2 flex items-center justify-center space-x-2">
              <HiQrcode className="text-amber-500" />
              <span>Dein QR Code</span>
            </h2>
            <p className="text-gray-600">
              Scanne oder teile diesen Code mit deinen Gästen
            </p>
          </div>

          <div
            ref={qrRef}
            className="bg-white p-6 shadow-2xl rounded-2xl border-4 border-amber-200/50 hover:border-amber-300/70 transition-all duration-300 hover:shadow-3xl"
          >
            {isGenerating ? (
              <div className="flex flex-col items-center justify-center h-full space-y-4">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
                <div className="text-center">
                  <p className="text-blue-600 font-medium">
                    QR Code wird generiert...
                  </p>
                  <p className="text-blue-500 text-sm">
                    Bitte warten Sie einen Moment
                  </p>
                </div>
              </div>
            ) : (
              <QRCode value={url} size={280} />
            )}
          </div>
        </motion.div>

        {/* Action Buttons */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.5 }}
          className="space-y-4 w-full max-w-md"
        >
          {/* PDF Generation Status */}
          {isGenerating && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="bg-blue-50 border border-blue-200 rounded-2xl p-4 text-center"
            >
              <div className="flex items-center justify-center space-x-3">
                <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-blue-500"></div>
                <span className="text-blue-700 font-medium">
                  PDF wird generiert...
                </span>
              </div>
              <p className="text-blue-600 text-sm mt-2">
                Bitte warten Sie, während der QR-Code erstellt wird
              </p>
              <button
                onClick={generateInitialPDF}
                className="mt-3 px-4 py-2 bg-blue-500 text-white rounded-lg text-sm hover:bg-blue-600 transition-colors"
              >
                QR Code neu generieren
              </button>
            </motion.div>
          )}

          {/* Wedding Details Display */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="bg-gradient-to-r from-amber-50 to-orange-50 border border-amber-200 rounded-2xl p-4 mb-6"
          >
            <h3 className="text-lg font-semibold text-gray-800 mb-3 text-center">
              📋 Ihre Hochzeitsdetails
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
              <div className="text-center">
                <span className="text-gray-600">👰 Braut:</span>
                <span className="ml-2 font-semibold text-gray-800">{weddingDetails.brideName}</span>
              </div>
              <div className="text-center">
                <span className="text-gray-600">🤵 Bräutigam:</span>
                <span className="ml-2 font-semibold text-gray-800">{weddingDetails.groomName}</span>
              </div>
              <div className="text-center">
                <span className="text-gray-600">📅 Datum:</span>
                <span className="ml-2 font-semibold text-gray-800">{weddingDetails.marriageDate}</span>
              </div>
              <div className="text-center">
                <span className="text-gray-600">📍 Ort:</span>
                <span className="ml-2 font-semibold text-gray-800">{weddingDetails.location}</span>
              </div>
            </div>
            {(weddingDetails.brideName === "Sarah" || weddingDetails.groomName === "Michael") && (
              <div className="mt-3 p-3 bg-yellow-100 border border-yellow-300 rounded-lg">
                <p className="text-yellow-800 text-sm text-center">
                  ⚠️ <strong>Standard-Daten verwendet.</strong> Bitte aktualisieren Sie Ihre Hochzeitsdetails in den Einstellungen.
                </p>
              </div>
            )}
          </motion.div>

          {/* Sharing Instructions */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="text-center mb-6"
          >
            <h3 className="text-lg font-semibold text-gray-800 mb-2">
              Teilen Sie Ihren QR-Code
            </h3>
            <p className="text-gray-600 text-sm">
              Wählen Sie eine der folgenden Optionen, um Ihren QR-Code mit Gästen zu teilen
            </p>
          </motion.div>

          {/* WhatsApp Share Button */}
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={handleWhatsAppShare}
            disabled={isSharing || isGenerating}
            className="w-full py-4 bg-green-500 hover:bg-green-600 disabled:bg-green-400 text-white text-lg font-semibold rounded-2xl shadow-lg hover:shadow-xl transition-all duration-200 flex items-center justify-center space-x-3"
          >
            {isSharing || isGenerating ? (
              <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-white"></div>
            ) : (
              <>
                <FaWhatsapp className="text-2xl" />
                <span>Per WhatsApp teilen</span>
              </>
            )}
          </motion.button>

          {/* Download QR Button */}
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={handleDownloadQR}
            className="w-full py-4 bg-blue-500 hover:bg-blue-600 text-white text-lg font-semibold rounded-2xl shadow-lg hover:shadow-xl transition-all duration-200 flex items-center justify-center space-x-3"
          >
            <FaDownload className="text-2xl" />
            <span>QR-Code herunterladen</span>
          </motion.button>

          {/* Print Button */}
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={handlePrint}
            disabled={isPrinting || isGenerating}
            className="w-full py-4 bg-amber-500 hover:bg-amber-600 disabled:bg-amber-400 text-white text-lg font-semibold rounded-2xl shadow-lg hover:shadow-xl transition-all duration-200 flex items-center justify-center space-x-3"
          >
            {isPrinting || isGenerating ? (
              <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-white"></div>
            ) : (
              <>
                <HiPrinter className="text-2xl" />
                <span>Zum Drucken</span>
              </>
            )}
          </motion.button>

          {/* Terms Button */}
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            className="w-full py-3 bg-gray-500 hover:bg-gray-600 text-white font-medium rounded-2xl shadow-md hover:shadow-lg transition-all duration-200 flex items-center justify-center space-x-2"
          >
            <HiDownload className="text-lg" />
            <span>AGB herunterladen</span>
          </motion.button>
        </motion.div>

        {/* Success Message */}
        <AnimatePresence>
          {showSuccess && (
            <motion.div
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.8 }}
              className="fixed top-20 left-1/2 transform -translate-x-1/2 bg-green-500 text-white px-6 py-3 rounded-full shadow-lg z-50 flex items-center space-x-2"
            >
              <HiCheckCircle className="text-xl" />
              <span className="font-medium">Erfolgreich ausgeführt!</span>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Decorative Elements */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 1, delay: 0.8 }}
          className="absolute bottom-8 left-8 text-amber-400/30"
        >
          <HiHeart className="text-3xl animate-pulse" />
        </motion.div>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 1, delay: 1 }}
          className="absolute bottom-8 right-8 text-amber-400/30"
        >
          <HiSparkles className="text-3xl animate-pulse" />
        </motion.div>
      </div>

      {/* Hidden PDF Template for generation */}
      <div
        ref={pdfRef}
        data-pdf-content
        className="fixed top-0 left-0 -z-50"
        style={{ transform: "translateX(-9999px)" }}
      >
        <PDFTemplate
          brideName={weddingDetails.brideName}
          groomName={weddingDetails.groomName}
          marriageDate={weddingDetails.marriageDate}
          location={weddingDetails.location}
          redirectUrl={url}
        />
      </div>
    </div>
  );
}

function SuccessPage() {
  return (
    <Suspense
      fallback={
        <div className="w-full min-h-screen relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-br from-amber-50 via-orange-50 to-amber-100" />
          <div className="relative z-10 w-full min-h-screen p-6 flex flex-col items-center justify-center">
            <div className="w-24 h-24 bg-gray-200 rounded-full animate-pulse mb-8"></div>
            <div className="w-20 h-20 bg-gray-200 rounded-full animate-pulse mb-6"></div>
            <div className="h-8 bg-gray-200 rounded animate-pulse mb-4 w-64"></div>
            <div className="h-4 bg-gray-200 rounded animate-pulse mb-8 w-96"></div>
            <div className="w-80 h-80 bg-gray-200 rounded-2xl animate-pulse mb-8"></div>
            <div className="space-y-4 w-full max-w-md">
              <div className="h-14 bg-gray-200 rounded-2xl animate-pulse"></div>
              <div className="h-14 bg-gray-200 rounded-2xl animate-pulse"></div>
              <div className="h-12 bg-gray-200 rounded-2xl animate-pulse"></div>
            </div>
          </div>
        </div>
      }
    >
      <SuccessPageContent />
    </Suspense>
  );
}

export default withLayout(SuccessPage);
