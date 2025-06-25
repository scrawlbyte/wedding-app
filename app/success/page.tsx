"use client";

import React, { useRef } from "react";
import QRCode from "react-qr-code";
import { withLayout } from "../../components/withLayout";
import { useRouter } from "next/navigation";

function SuccessPage() {
  const router = useRouter();
  const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || "";
  const url = `${baseUrl}/upload-gallery`;
  const qrRef = useRef<HTMLDivElement>(null);

  const handleWhatsAppShare = () => {
    router.push("/upload-gallery");
    const whatsappUrl = `https://wa.me/?text=${encodeURIComponent(
      `Hier ist dein QR Code Link: ${url}`
    )}`;
    window.open(whatsappUrl, "_blank");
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

export default withLayout(SuccessPage);
