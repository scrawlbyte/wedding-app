"use client";

import React, { useRef, Suspense } from "react";
import QRCode from "react-qr-code";
import { withLayout } from "../../components/withLayout";
import { useSearchParams } from "next/navigation";
import html2canvas from "html2canvas";

function SuccessPageContent() {
  const searchParams = useSearchParams();
  const userId = searchParams.get("userId") || "";
  const templateId = searchParams.get("templateId") || "";
  const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || "";
  const url = `${baseUrl}/upload-gallery?templateId=${templateId}&userId=${userId}&userType=guest`;
  const qrRef = useRef<HTMLDivElement>(null);

  const handleWhatsAppShare = async () => {
    if (!qrRef.current) return;

    const canvas = await html2canvas(qrRef.current);
    const dataUrl = canvas.toDataURL("image/png");

    const res = await fetch(dataUrl);
    const blob = await res.blob();
    const file = new File([blob], "qr-code.png", { type: "image/png" });

    const url = window.location.href; // define fallback URL

    if (navigator.canShare && navigator.canShare({ files: [file] })) {
      console.log("Sharing with Web Share API...");
      try {
        await navigator.share({
          title: "QR Code",
          text: "Scan this QR code!",
          files: [file],
        });
        console.log("Share successful");
      } catch (err) {
        console.error("Error sharing:", err);
      }
    } else {
      console.warn("Web Share API not supported or can't share files");
      const fallbackUrl = `https://wa.me/?text=${encodeURIComponent(
        "Here is your QR Code link: " + url
      )}`;
      window.open(fallbackUrl, "_blank");
    }
  };

  const handlePrint = () => {
    const printContent = qrRef.current;
    if (!printContent) return;

    const printWindow = window.open("", "", "width=600,height=600");
    if (!printWindow) return;

    printWindow.document.write(`
      <html>
        <head>
          <title>QR Code Drucken</title>
          <style>
            body {
              display: flex;
              align-items: center;
              justify-content: center;
              height: 100vh;
              margin: 0;
            }
          </style>
        </head>
        <body>${printContent.innerHTML}</body>
      </html>
    `);
    printWindow.document.close();
    printWindow.focus();
    printWindow.print();
  };

  return (
    <div className="h-screen overflow-y-auto bg-gray-50 flex flex-col items-center p-4 pt-20 pb-20 space-y-6">
      <h1 className="text-2xl text-[#070000] font-bold text-center">
        Dein QR Code
      </h1>

      <div ref={qrRef} className="bg-white p-4 shadow-lg rounded-lg">
        <QRCode value={url} size={256} />
      </div>

      <button className="px-6 py-2 bg-[#333333] text-white rounded-2xl font-poiret">
        AGB
      </button>

      <button
        onClick={handleWhatsAppShare}
        className="w-64 py-3 bg-[#333333] text-white text-lg rounded-2xl font-poiret"
      >
        Per Whats app
      </button>

      <button
        onClick={handlePrint}
        className="w-64 py-3 bg-[#333333] text-white text-lg rounded-2xl font-poiret"
      >
        Zum Druck
      </button>
    </div>
  );
}

function SuccessPage() {
  return (
    <Suspense fallback={
      <div className="h-screen overflow-y-auto bg-gray-50 flex flex-col items-center p-4 pt-20 pb-20 space-y-6">
        <h1 className="text-2xl text-[#070000] font-bold text-center">
          Dein QR Code
        </h1>
        <div className="bg-white p-4 shadow-lg rounded-lg">
          <div className="w-64 h-64 bg-gray-200 animate-pulse rounded"></div>
        </div>
        <div className="space-y-4">
          <div className="px-6 py-2 bg-gray-300 rounded-2xl animate-pulse"></div>
          <div className="w-64 py-3 bg-gray-300 rounded-2xl animate-pulse"></div>
          <div className="w-64 py-3 bg-gray-300 rounded-2xl animate-pulse"></div>
        </div>
      </div>
    }>
      <SuccessPageContent />
    </Suspense>
  );
}

export default withLayout(SuccessPage);
