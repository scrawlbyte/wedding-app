"use client";

import React, { useCallback, useEffect, useState } from "react";
import axios from "axios";
import Link from "next/link";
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
          <h1 className="text-3xl sm:text-4xl font-bold text-amber-900 mb-2 flex items-center justify-center gap-3">
            <motion.button
              type="button"
              onClick={() => load()}
              title="Käufe aktualisieren"
              aria-label="Käufe aktualisieren"
              className="rounded-2xl p-2.5 text-orange-600 bg-amber-100/70 border border-amber-200/80 shadow-sm hover:text-orange-700 hover:bg-amber-200/50 hover:border-amber-300 hover:shadow-md focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 focus-visible:ring-offset-2 transition-all active:scale-95"
              whileHover={{ scale: 1.06 }}
              whileTap={{ scale: 0.94 }}
            >
              <HiShoppingBag className="w-8 h-8 sm:w-9 sm:h-9 drop-shadow-sm" />
            </motion.button>
            <span className="leading-tight">Meine Käufe</span>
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
            <Link
              href="/template"
              className="inline-flex mx-auto mb-4 rounded-2xl p-4 bg-gradient-to-br from-amber-100 to-orange-100 border border-amber-200/90 text-orange-600 shadow-md hover:shadow-lg hover:from-amber-50 hover:to-orange-50 hover:text-orange-700 hover:border-amber-300 focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 focus-visible:ring-offset-2 transition-all active:scale-95"
              title="Vorlagen ansehen"
              aria-label="Zu den Vorlagen"
            >
              <motion.span
                className="inline-block"
                whileHover={{ scale: 1.08, rotate: -4 }}
                whileTap={{ scale: 0.95 }}
              >
                <HiShoppingBag className="w-14 h-14 sm:w-16 sm:h-16 drop-shadow" />
              </motion.span>
            </Link>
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
                      <div className="flex flex-col items-center bg-gradient-to-b from-amber-50/90 to-orange-50/50 rounded-2xl p-6 border border-amber-100 shadow-sm hover:border-amber-200/90 hover:shadow-md transition-shadow">
                        <div className="flex items-center gap-2.5 text-violet-900 font-semibold mb-4">
                          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-100 text-violet-600 border border-violet-200/80 shadow-sm">
                            <HiQrcode className="w-6 h-6" aria-hidden />
                          </span>
                          <span>Gast-Upload QR</span>
                        </div>
                        {url ? (
                          <motion.a
                            href={url}
                            target="_blank"
                            rel="noopener noreferrer"
                            title="Gast-Upload im neuen Tab öffnen"
                            className="bg-white p-4 rounded-xl shadow-inner ring-2 ring-transparent hover:ring-violet-400 focus:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 focus-visible:ring-offset-2 transition-all cursor-pointer block"
                            whileHover={{ scale: 1.02 }}
                            whileTap={{ scale: 0.98 }}
                          >
                            <QRCode value={url} size={200} />
                          </motion.a>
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
                              <motion.a
                                href={url}
                                target="_blank"
                                rel="noopener noreferrer"
                                title="Gast-Seite öffnen"
                                className="group inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 text-white text-sm font-medium shadow-md hover:shadow-lg hover:from-amber-600 hover:to-orange-600 focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 focus-visible:ring-offset-2 transition-all"
                                whileHover={{ y: -1 }}
                                whileTap={{ scale: 0.98 }}
                              >
                                <HiExternalLink className="w-5 h-5 text-amber-100 group-hover:text-white transition-colors group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                                Gast-Seite öffnen
                              </motion.a>
                              <motion.button
                                type="button"
                                title="Link in die Zwischenablage kopieren"
                                onClick={() => copyLink(url, item.id)}
                                className="group inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white border-2 border-sky-200 text-sky-900 text-sm font-medium hover:bg-sky-50 hover:border-sky-400 focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 focus-visible:ring-offset-2 transition-all shadow-sm hover:shadow"
                                whileHover={{ y: -1 }}
                                whileTap={{ scale: 0.98 }}
                              >
                                <HiClipboardCopy className="w-5 h-5 text-sky-600 group-hover:text-sky-700 group-hover:scale-110 transition-transform" />
                                {copiedId === item.id ? "Kopiert!" : "Link kopieren"}
                              </motion.button>
                              <motion.button
                                type="button"
                                title="QR-Code als PNG speichern"
                                onClick={() =>
                                  downloadQrPng(url, item.templateName)
                                }
                                className="group inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-600 text-white text-sm font-medium hover:bg-emerald-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 focus-visible:ring-offset-2 shadow-md hover:shadow-lg transition-all"
                                whileHover={{ y: -1 }}
                                whileTap={{ scale: 0.98 }}
                              >
                                <HiDownload className="w-5 h-5 text-emerald-100 group-hover:text-white group-hover:translate-y-0.5 transition-transform" />
                                QR speichern (PNG)
                              </motion.button>
                              <motion.button
                                type="button"
                                title="Einladungs-PDF mit QR herunterladen"
                                disabled={pdfLoadingId === item.id}
                                onClick={() =>
                                  openInvitePdf(item.templateId, item.id)
                                }
                                className="group inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-violet-600 text-white text-sm font-medium hover:bg-violet-700 disabled:opacity-60 disabled:hover:bg-violet-600 focus:outline-none focus-visible:ring-2 focus-visible:ring-violet-400 focus-visible:ring-offset-2 shadow-md hover:shadow-lg transition-all"
                                whileHover={{ y: pdfLoadingId === item.id ? 0 : -1 }}
                                whileTap={{ scale: pdfLoadingId === item.id ? 1 : 0.98 }}
                              >
                                <HiDocumentText className="w-5 h-5 text-violet-200 group-hover:text-white group-hover:scale-105 transition-transform" />
                                {pdfLoadingId === item.id
                                  ? "PDF wird vorbereitet…"
                                  : "Einladungs-PDF (QR)"}
                              </motion.button>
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
