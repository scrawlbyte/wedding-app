"use client";

import React, { useRef, Suspense, useState, useEffect } from "react";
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
import { FaWhatsapp } from "react-icons/fa";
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
  const fetchWeddingDetails = async () => {
    try {
      setIsLoadingWeddingData(true);
      const response = await axios.get("/api/user/marriage");
      
      if (response.data.success) {
        const marriageData = response.data.data;
        
        // Format the date to German format
        const formattedDate = new Date(marriageData.date).toLocaleDateString('de-DE', {
          day: '2-digit',
          month: 'long',
          year: 'numeric'
        });

        setWeddingDetails({
          brideName: marriageData.brideName,
          groomName: marriageData.groomName,
          marriageDate: formattedDate,
          location: marriageData.place,
        });
      }
    } catch (error) {
      console.error("Error fetching wedding details:", error);
      // Keep default values if API fails
    } finally {
      setIsLoadingWeddingData(false);
    }
  };

  // Generate PDF once when component loads
  useEffect(() => {
    const initializeComponent = async () => {
      // First fetch wedding details
      await fetchWeddingDetails();
      
      // Wait for DOM to be ready
      await new Promise((resolve) => setTimeout(resolve, 500));

      // Generate PDF directly
      generateInitialPDF();
    };

    initializeComponent();
  }, []);

  // Regenerate PDF when wedding details change
  useEffect(() => {
    if (!isLoadingWeddingData) {
      generateInitialPDF();
    }
  }, [weddingDetails, isLoadingWeddingData]);

  const generateInitialPDF = async () => {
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

  const shareMessage = (url: string, bride: string, groom: string) => `
    🎉 ${bride} & ${groom} haben einen QR-Code mit dir geteilt!
    
    📸 Scanne den QR-Code oder klicke auf den Link, um deine Hochzeitsfotos hochzuladen:

    🔗 ${url}

    💝 Werde Teil der gemeinsamen Erinnerung!`;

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

      // Create WhatsApp message with QR image URL
      const qrImageUrl = uploadData.qrImageUrl;
      const msg = shareMessage(
        url,
        weddingDetails.brideName,
        weddingDetails.groomName
      );

      // Add QR image URL to the message
      const messageWithQR = `${msg}\n\n📱 Scan this QR code to upload the images and create your own wedding album:\n${qrImageUrl}`;

      // Try Web Share API first (mobile)
      if ("share" in navigator && "canShare" in navigator) {
        try {
          await navigator.share({
            text: messageWithQR,
            title: "Your Wedding Album",
          });
          setShowSuccess(true);
          setTimeout(() => setShowSuccess(false), 3000);
          return;
        } catch (e) {
          console.log("Web Share failed, falling back to WhatsApp Web...", e);
        }
      }

      // Fallback: Open WhatsApp Web with message
      const waUrl = `https://wa.me/?text=${encodeURIComponent(messageWithQR)}`;
      window.open(waUrl, "_blank");
      
      setShowSuccess(true);
      setTimeout(() => setShowSuccess(false), 3000);
      
    } catch (error) {
      console.error("WhatsApp share error:", error);
      alert("Failed to share on WhatsApp. Please try again.");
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
                <span>Per Whats app</span>
              </>
            )}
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
