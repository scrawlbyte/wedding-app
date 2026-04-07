"use client";

import React, { useCallback, useEffect, useState } from "react";
import axios from "axios";
import QRCode from "react-qr-code";
import { withLayout } from "../../components/withLayout";
import { motion } from "framer-motion";
import {
  HiShoppingBag,
  HiQrcode,
  HiExternalLink,
  HiClipboardCopy,
  HiDownload,
  HiDocumentText,
} from "react-icons/hi";

type PurchaseHistoryItem = {
  id: string;
  templateId: string;
  templateName: string;
  description: string;
  img: string | null;
  price: number | null;
  purchasedAt: string;
  paymentMethod: string;
  transactionId: string;
  email: string;
  iapProductId?: string | null;
};

function guestUploadUrl(origin: string, userId: string, templateId: string) {
  const base = origin.replace(/\/$/, "");
  return `${base}/upload-photos?templateId=${encodeURIComponent(
    templateId
  )}&userId=${encodeURIComponent(userId)}&userType=guest`;
}

function formatDate(iso: string) {
  try {
    return new Date(iso).toLocaleDateString("de-DE", {
      day: "2-digit",
      month: "long",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  } catch {
    return iso;
  }
}

function paymentLabel(method: string) {
  const m = (method || "").toLowerCase();
  if (m === "iap_ios" || m === "iap_android") return "In-App-Kauf";
  if (m === "stripe" || m === "payment") return "Online-Zahlung";
  return method || "—";
}

function PurchaseHistoryContent() {
  const [userId, setUserId] = useState("");
  const [items, setItems] = useState<PurchaseHistoryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [pdfLoadingId, setPdfLoadingId] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const userRes = await axios.get("/api/user");
      const uid = userRes.data?.user?._id;
      if (!uid) {
        throw new Error("Nicht angemeldet");
      }
      setUserId(uid);
      const res = await fetch(`/api/purchases/${uid}`);
      const data = await res.json();
      if (!data.success) {
        throw new Error(data.message || "Käufe konnten nicht geladen werden");
      }
      setItems(Array.isArray(data.purchaseHistory) ? data.purchaseHistory : []);
    } catch (e: unknown) {
      const msg = e instanceof Error ? e.message : "Laden fehlgeschlagen";
      setError(msg);
      setItems([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const origin =
    typeof window !== "undefined" ? window.location.origin : "";

  const copyLink = async (url: string, id: string) => {
    try {
      await navigator.clipboard.writeText(url);
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 2000);
    } catch {
      setError("Zwischenablage nicht verfügbar");
    }
  };

  const downloadQrPng = async (url: string, templateName: string) => {
    try {
      const qrcode = (await import("qrcode")).default;
      const dataUrl = await qrcode.toDataURL(url, { width: 512, margin: 2 });
      const a = document.createElement("a");
      a.href = dataUrl;
      a.download = `qr-gast-upload-${templateName.replace(/\s+/g, "-")}-${Date.now()}.png`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
    } catch {
      setError("QR-Download fehlgeschlagen");
    }
  };

  const openInvitePdf = async (templateId: string, itemId: string) => {
    if (!userId) return;
    setPdfLoadingId(itemId);
    setError(null);
    try {
      const { data } = await axios.post("/api/guest-invite-pdf/token", {
        userId,
        templateId,
      });
      if (!data?.success || typeof data.url !== "string") {
        throw new Error(data?.message || "PDF-Link fehlgeschlagen");
      }
      window.open(data.url, "_blank", "noopener,noreferrer");
    } catch (e: unknown) {
      setError(
        e instanceof Error ? e.message : "PDF konnte nicht erstellt werden"
      );
    } finally {
      setPdfLoadingId(null);
    }
  };

  return (
    <div className="w-full min-h-screen bg-gradient-to-b from-amber-50 via-orange-50/80 to-amber-50 pb-28 pt-6 px-4">
      <div className="max-w-3xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-10"
        >
          <h1 className="text-3xl sm:text-4xl font-bold text-amber-900 mb-2 flex items-center justify-center gap-2">
            <HiShoppingBag className="text-amber-600" />
            Meine Käufe
          </h1>
          <p className="text-amber-800/80 text-base sm:text-lg">
            Vorlagen, Kaufdatum und QR-Code für den Gast-Upload pro Vorlage
          </p>
        </motion.div>

        {loading ? (
          <div className="flex flex-col items-center gap-4 py-20">
            <div className="animate-spin rounded-full h-12 w-12 border-2 border-amber-500 border-t-transparent" />
            <p className="text-amber-800">Käufe werden geladen…</p>
          </div>
        ) : error ? (
          <div className="rounded-2xl bg-red-50 border border-red-200 text-red-800 p-6 text-center">
            {error}
          </div>
        ) : items.length === 0 ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="rounded-2xl bg-white/80 border border-amber-200 p-10 text-center shadow-sm"
          >
            <HiShoppingBag className="text-5xl text-amber-300 mx-auto mb-4" />
            <h2 className="text-xl font-bold text-gray-800 mb-2">
              Noch keine Käufe
            </h2>
            <p className="text-gray-600">
              Sobald Sie eine Vorlage erwerben, erscheint sie hier mit QR-Code
              für Ihre Gäste.
            </p>
          </motion.div>
        ) : (
          <div className="space-y-8">
            {items.map((item, index) => {
              const url =
                userId && origin
                  ? guestUploadUrl(origin, userId, item.templateId)
                  : "";
              return (
                <motion.article
                  key={item.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.06 }}
                  className="rounded-2xl bg-white/90 backdrop-blur border border-amber-200/60 shadow-lg overflow-hidden"
                >
                  <div className="p-6 sm:p-8">
                    <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4 mb-6">
                      <div>
                        <h2 className="text-xl font-bold text-gray-900">
                          {item.templateName}
                        </h2>
                        <p className="text-sm text-amber-700 font-medium mt-1">
                          {item.templateId}
                          {item.price != null ? ` · ${item.price} €` : ""}
                        </p>
                        <p className="text-gray-600 text-sm mt-3 leading-relaxed">
                          {item.description}
                        </p>
                      </div>
                      <div className="text-sm text-gray-500 sm:text-right shrink-0">
                        <p>
                          <span className="font-semibold text-gray-700">
                            Gekauft:
                          </span>{" "}
                          {formatDate(item.purchasedAt)}
                        </p>
                        <p className="mt-1">
                          <span className="font-semibold text-gray-700">
                            Zahlung:
                          </span>{" "}
                          {paymentLabel(item.paymentMethod)}
                        </p>
                        {item.iapProductId ? (
                          <p className="mt-1 text-xs break-all">
                            Produkt: {item.iapProductId}
                          </p>
                        ) : null}
                      </div>
                    </div>

                    <div className="flex flex-col lg:flex-row gap-8 items-center lg:items-start border-t border-amber-100 pt-6">
                      <div className="flex flex-col items-center bg-amber-50/80 rounded-2xl p-6 border border-amber-100">
                        <div className="flex items-center gap-2 text-amber-800 font-semibold mb-4">
                          <HiQrcode />
                          Gast-Upload QR
                        </div>
                        {url ? (
                          <div className="bg-white p-4 rounded-xl shadow-inner">
                            <QRCode value={url} size={200} />
                          </div>
                        ) : (
                          <p className="text-sm text-gray-500">QR nicht verfügbar</p>
                        )}
                      </div>
                      <div className="flex-1 w-full space-y-3">
                        <p className="text-sm text-gray-600">
                          Gäste scannen den Code oder nutzen den Link, um Fotos
                          und Videos für diese Vorlage hochzuladen.
                        </p>
                        {url ? (
                          <>
                            <div className="flex flex-wrap gap-2">
                              <a
                                href={url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 text-white text-sm font-medium shadow"
                              >
                                <HiExternalLink />
                                Gast-Seite öffnen
                              </a>
                              <button
                                type="button"
                                onClick={() => copyLink(url, item.id)}
                                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white border border-amber-300 text-amber-900 text-sm font-medium hover:bg-amber-50"
                              >
                                <HiClipboardCopy />
                                {copiedId === item.id ? "Kopiert!" : "Link kopieren"}
                              </button>
                              <button
                                type="button"
                                onClick={() =>
                                  downloadQrPng(url, item.templateName)
                                }
                                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-emerald-600 text-white text-sm font-medium hover:bg-emerald-700"
                              >
                                <HiDownload />
                                QR speichern (PNG)
                              </button>
                              <button
                                type="button"
                                disabled={pdfLoadingId === item.id}
                                onClick={() =>
                                  openInvitePdf(item.templateId, item.id)
                                }
                                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-violet-600 text-white text-sm font-medium hover:bg-violet-700 disabled:opacity-60"
                              >
                                <HiDocumentText />
                                {pdfLoadingId === item.id
                                  ? "PDF wird vorbereitet…"
                                  : "Einladungs-PDF (QR)"}
                              </button>
                            </div>
                            <p className="text-xs text-gray-400 break-all">
                              {url}
                            </p>
                          </>
                        ) : null}
                      </div>
                    </div>
                  </div>
                </motion.article>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

export default withLayout(PurchaseHistoryContent);
