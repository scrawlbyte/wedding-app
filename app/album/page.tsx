"use client";
import { useRouter, useSearchParams } from "next/navigation";
import { withLayout } from "../../components/withLayout";
import { motion, AnimatePresence } from "framer-motion";
import { HiPhotograph, HiUpload, HiSparkles, HiHeart, HiX, HiCheckCircle, HiMusicNote, HiDownload, HiExternalLink, HiExclamationCircle, HiPlay } from "react-icons/hi";
import { useState, useRef, useEffect, Suspense } from "react";
import Image from "next/image";
import MusicPicker, { JamendoTrack } from "../../components/MusicPicker";
import { localTemplates } from "../../public/json/templates";

function AlbumPageContent() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const [isUploading, setIsUploading] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [uploadedMedia, setUploadedMedia] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAllMediaModal, setShowAllMediaModal] = useState(false);
  const [deleteConfirm, setDeleteConfirm] = useState<{ show: boolean; mediaId: string | null }>({
    show: false,
    mediaId: null,
  });
  const [purchasedTemplates, setPurchasedTemplates] = useState<any[]>([]);
  const [activeTab, setActiveTab] = useState<string>("all"); // "all" or templateId
  const [mediaByTemplate, setMediaByTemplate] = useState<Record<string, any[]>>({});
  const [userId, setUserId] = useState<string>("");
  
  // Video generation state
  const [selectedMediaIds, setSelectedMediaIds] = useState<Set<string>>(new Set());
  const [selectedTemplateId, setSelectedTemplateId] = useState<string>("");
  const [rendering, setRendering] = useState(false);
  const [videoUrl, setVideoUrl] = useState<string | null>(null);
  const [aspectRatio, setAspectRatio] = useState<"16:9" | "9:16">("9:16");
  const [selectedAnimation, setSelectedAnimation] = useState<"fade" | "slide" | "blur" | "none" | "random" | "cinematic">("none");
  const [renderingProgress, setRenderingProgress] = useState<string>("");
  const [selectedMusic, setSelectedMusic] = useState<JamendoTrack | null>(null);

  // Transition options array - stored in variable as requested
  const transitionOptions = [
    { id: "fade", label: "Einblenden", icon: "✨" },
    { id: "slide", label: "Schieben", icon: "➡️" },
    { id: "blur", label: "Unschärfe", icon: "🌫️" },
    { id: "none", label: "Keine", icon: "⚡" },
    { id: "random", label: "Zufällig (Alle)", icon: "🎲" },
    { id: "cinematic", label: "Cinematic", icon: "🎬" },
  ];
  const [showMusicPicker, setShowMusicPicker] = useState(false);
  const [musicTrimStart, setMusicTrimStart] = useState<number>(0);
  const [musicTrimEnd, setMusicTrimEnd] = useState<number>(0);
  const [customQuote, setCustomQuote] = useState<string>(""); // For Deluxe (quote) template
  const [customQuoteAuthor, setCustomQuoteAuthor] = useState<string>(""); // For Deluxe (quote) template author
  const [notification, setNotification] = useState<{
    type: "success" | "error" | null;
    message: string;
  }>({ type: null, message: "" });
  const [showVideoPreview, setShowVideoPreview] = useState(false);
  const [previewVideoUrl, setPreviewVideoUrl] = useState<string>("");
  
  // Template change confirmation state
  const [templateChangeConfirm, setTemplateChangeConfirm] = useState<{
    show: boolean;
    newTemplateId: string;
  }>({ show: false, newTemplateId: "" });

  // Track which template the current media selections belong to
  const [mediaSelectionTemplateId, setMediaSelectionTemplateId] = useState<string>("");
  
  // Confirmation for selecting media from a different template
  const [selectionConflictConfirm, setSelectionConflictConfirm] = useState<{
    show: boolean;
    mediaId: string;
    newTemplateId: string;
  }>({ show: false, mediaId: "", newTemplateId: "" });

  const fileInputRef = useRef<HTMLInputElement>(null);
  const videoRef = useRef<HTMLDivElement>(null);

  // Helper function to get allowed media types for each template
  const getTemplateMediaRestriction = (templateId: string): { imagesAllowed: boolean; videosAllowed: boolean; label: string } => {
    switch (templateId) {
      case "slideshow": // Standard - Images only
        return { imagesAllowed: true, videosAllowed: false, label: "Nur Bilder" };
      case "promo": // Premium - Videos only
        return { imagesAllowed: false, videosAllowed: true, label: "Nur Videos" };
      case "textOverlay": // Deluxe - Both
        return { imagesAllowed: true, videosAllowed: true, label: "Bilder & Videos" };
      default:
        return { imagesAllowed: true, videosAllowed: true, label: "Bilder & Videos" };
    }
  };

  // Check if a media item can be selected based on current template
  const isMediaAllowedForTemplate = (media: any, templateId: string): boolean => {
    const restriction = getTemplateMediaRestriction(templateId);
    const isVideo = media.mediaType === "video";
    
    if (isVideo) {
      return restriction.videosAllowed;
    }
    return restriction.imagesAllowed;
  };

  // Get userId from searchParams or localStorage (client-side only)
  useEffect(() => {
    const searchParamUserId = searchParams.get("userId");
    const storedUserId = typeof window !== "undefined" ? localStorage.getItem("userId") : null;
    const finalUserId = searchParamUserId || storedUserId || "";
    
    setUserId(finalUserId);
    
    if (finalUserId && typeof window !== "undefined") {
      localStorage.setItem("userId", finalUserId);
    }
  }, [searchParams]);

  useEffect(() => {
    if (userId) {
      fetchPurchasedTemplates();
    }
  }, [userId]);

  useEffect(() => {
    if (purchasedTemplates.length > 0 || activeTab === "all") {
      fetchMediaForActiveTab();
    }
  }, [activeTab, purchasedTemplates]);

  // Reset custom inputs when template changes
  useEffect(() => {
    if (selectedTemplateId !== "quote") {
      setCustomQuote("");
      setCustomQuoteAuthor("");
    }
  }, [selectedTemplateId]);

  // Don't auto-select template - user must choose manually
  // Template starts as empty string ""

  const fetchPurchasedTemplates = async () => {
    if (!userId) return;
    try {
      const res = await fetch(`/api/purchases/${userId}`);
      const data = await res.json();
      if (data.success && data.templates) {
        setPurchasedTemplates(data.templates);
        // Set first template as active if available
        if (data.templates.length > 0) {
          setActiveTab(data.templates[0].id);
        }
      }
    } catch (err) {
      console.error("Error fetching purchased templates:", err);
    }
  };

  const fetchMediaForActiveTab = async () => {
    if (!userId) {
      setLoading(false);
      return;
    }
    try {
      setLoading(true);
      
      if (activeTab === "all") {
        // Fetch media where inviterUserId or userId matches current user, for purchased templates only
        try {
          const purchasedTemplateIds = purchasedTemplates.map(t => t.id);
          if (purchasedTemplateIds.length === 0) {
            setUploadedMedia([]);
            setMediaByTemplate((prev) => ({ ...prev, all: [] }));
            return;
          }
          
          // Fetch user's own media + guest uploads via their invites, filtered by purchased templates
          const res = await fetch(`/api/gallery/inviter/${userId}`);
          const data = await res.json();
          if (data.success) {
            const allMedia = data.images || [];
            // // Filter to only show media for purchased templates
            // const filteredMedia = allMedia.filter((media: any) => 
            //   purchasedTemplateIds.includes(media.templateId)
            // );
            setUploadedMedia(allMedia);
            setMediaByTemplate((prev) => ({ ...prev, all: allMedia }));
          }
        } catch (err) {
          console.error("Error fetching all media:", err);
          setUploadedMedia([]);
        }
      } else {
        // Fetch media for specific template (only if it's a purchased template)
        const isPurchased = purchasedTemplates.some(t => t.id === activeTab);
        if (!isPurchased) {
          console.warn(`Template ${activeTab} is not purchased, skipping fetch`);
          setUploadedMedia([]);
          return;
        }

        if (mediaByTemplate[activeTab]) {
          setUploadedMedia(mediaByTemplate[activeTab]);
        } else {
          // Pass userId to filter media - only show user's own uploads + guest uploads via their invite
          const res = await fetch(`/api/gallery/template/${activeTab}?userId=${userId}`);
          const data = await res.json();
          if (data.success) {
            const media = data.images || [];
            setUploadedMedia(media);
            setMediaByTemplate((prev) => ({ ...prev, [activeTab]: media }));
          }
        }
      }
    } catch (err) {
      console.error("Error fetching media:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleNavigate = () => {
    router.push("/template");
  };

  const handleGalleryClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    if (!event.target.files?.length) return;
    const files = Array.from(event.target.files);
    setSelectedFiles((prev) => [...prev, ...files]);
  };

  const removeFile = (index: number) => {
    setSelectedFiles((prev) => prev.filter((_, i) => i !== index));
  };

  const handleUpload = async () => {
    if (!selectedFiles.length) return;
    if (!userId) {
      setError("Benutzer-ID nicht gefunden. Bitte melden Sie sich erneut an.");
      return;
    }

    setIsUploading(true);
    setError(null);

    try {
      const formData = new FormData();
      selectedFiles.forEach((file) => formData.append("files", file));

      // Use "personal" templateId if activeTab is "all", otherwise use activeTab
      const templateIdForUpload = activeTab === "all" ? "personal" : activeTab;

      // Upload to the active template or personal
      const res = await fetch(`/api/gallery/${templateIdForUpload}/${userId}`, {
        method: "POST",
        body: formData,
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Upload fehlgeschlagen");

      setSelectedFiles([]);
      setShowSuccess(true);
      // Refresh media for the active tab
      setMediaByTemplate((prev) => {
        const updated = { ...prev };
        // Clear cache for the uploaded template (or "personal" if "all" tab)
        delete updated[templateIdForUpload];
        if (activeTab === "all") {
          // Also clear "all" cache
          delete updated.all;
        } else {
          delete updated[activeTab];
        }
        return updated;
      });
      fetchMediaForActiveTab();

      setTimeout(() => setShowSuccess(false), 3000);
    } catch (err: any) {
      console.error("Upload error:", err);
      setError(err.message || "Etwas ist beim Hochladen schief gelaufen.");
    } finally {
      setIsUploading(false);
    }
  };

  const handleDeleteClick = (mediaId: string) => {
    setDeleteConfirm({ show: true, mediaId });
  };

  const confirmDelete = async () => {
    if (!deleteConfirm.mediaId) return;
    
    try {
      // Find which template this media belongs to
      const mediaItem = uploadedMedia.find(m => m._id === deleteConfirm.mediaId);
      const mediaTemplateId = mediaItem?.templateId || activeTab;
      
      if (mediaTemplateId === "all") {
        setError("Kann nicht aus 'Alle Fotos & Videos' löschen. Bitte wählen Sie ein Template aus.");
        setDeleteConfirm({ show: false, mediaId: null });
        return;
      }

      const res = await fetch(`/api/gallery/${mediaTemplateId}/${userId}/${deleteConfirm.mediaId}`, {
        method: "DELETE",
      });
      const data = await res.json();
      if (data.success) {
        // Refresh media for the active tab
        setMediaByTemplate((prev) => {
          const updated = { ...prev };
          delete updated[activeTab]; // Clear cache to force refresh
          if (activeTab === "all") {
            // Clear all template caches
            purchasedTemplates.forEach(t => delete updated[t.id]);
          }
          return updated;
        });
        fetchMediaForActiveTab();
        setShowSuccess(true);
        setTimeout(() => setShowSuccess(false), 2000);
        // Close modal if open
        if (uploadedMedia.length <= 9) {
          setShowAllMediaModal(false);
        }
      }
    } catch (err) {
      console.error("Error removing media:", err);
      setError("Fehler beim Entfernen der Datei");
    } finally {
      setDeleteConfirm({ show: false, mediaId: null });
    }
  };

  const cancelDelete = () => {
    setDeleteConfirm({ show: false, mediaId: null });
  };

  // Video Generation Functions
  const showNotification = (type: "success" | "error", message: string) => {
    setNotification({ type, message });
    setTimeout(() => setNotification({ type: null, message: "" }), 5000);
  };

  const scrollToVideo = () =>
    videoRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });

  // Format seconds to mm:ss
  const formatTime = (seconds: number): string => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  // Toggle media selection with template restriction check
  const toggleMediaSelection = (mediaId: string) => {
    const media = uploadedMedia.find((m) => m._id === mediaId);
    if (!media) return;

    // Check if media type is allowed for the selected template
    if (!isMediaAllowedForTemplate(media, selectedTemplateId)) {
      const restriction = getTemplateMediaRestriction(selectedTemplateId);
      const templateName = purchasedTemplates.find((t) => t.id === selectedTemplateId)?.name || selectedTemplateId;
      showNotification(
        "error",
        `Das Template "${templateName}" erlaubt ${restriction.label}. ${media.mediaType === "video" ? "Videos" : "Bilder"} können nicht ausgewählt werden.`
      );
      return;
    }

    // Check if we're deselecting
    if (selectedMediaIds.has(mediaId)) {
      setSelectedMediaIds((prev) => {
        const newSet = new Set(prev);
        newSet.delete(mediaId);
        // If no more selections, clear the selection template
        if (newSet.size === 0) {
          setMediaSelectionTemplateId("");
        }
        return newSet;
      });
      return;
    }

    // We're trying to add a new selection
    // Check if we have existing selections from a DIFFERENT template
    if (selectedMediaIds.size > 0 && mediaSelectionTemplateId && mediaSelectionTemplateId !== selectedTemplateId) {
      // Show conflict confirmation
      setSelectionConflictConfirm({
        show: true,
        mediaId,
        newTemplateId: selectedTemplateId,
      });
      return;
    }

    // No conflict - proceed with selection
    setSelectedMediaIds((prev) => {
      const newSet = new Set(prev);
      newSet.add(mediaId);
      return newSet;
    });
    
    // Track which template these selections belong to
    if (!mediaSelectionTemplateId) {
      setMediaSelectionTemplateId(selectedTemplateId);
    }
  };

  // Confirm selection from different template - clear old selections and start fresh
  const confirmSelectionConflict = () => {
    const { mediaId, newTemplateId } = selectionConflictConfirm;
    
    // Clear old selections
    setSelectedMediaIds(new Set([mediaId]));
    setMediaSelectionTemplateId(newTemplateId);
    setSelectionConflictConfirm({ show: false, mediaId: "", newTemplateId: "" });
    
    const templateName = purchasedTemplates.find((t) => t.id === newTemplateId)?.name || newTemplateId;
    showNotification("success", `Auswahl zurückgesetzt. Medien jetzt für "${templateName}" Template.`);
  };

  // Cancel selection conflict - keep old selections
  const cancelSelectionConflict = () => {
    setSelectionConflictConfirm({ show: false, mediaId: "", newTemplateId: "" });
  };

  // Select all media in current view (only allowed types for the template)
  const selectAllMedia = () => {
    // Check if we have existing selections from a different template
    if (selectedMediaIds.size > 0 && mediaSelectionTemplateId && mediaSelectionTemplateId !== selectedTemplateId) {
      showNotification(
        "error",
        `Sie haben bereits Medien für ein anderes Template ausgewählt. Bitte deselektieren Sie diese zuerst oder wählen Sie ein Medium aus, um die Auswahl zu wechseln.`
      );
      return;
    }

    const newSet = new Set(selectedMediaIds);
    let addedCount = 0;
    let skippedCount = 0;
    
    uploadedMedia.forEach((media) => {
      if (isMediaAllowedForTemplate(media, selectedTemplateId)) {
        newSet.add(media._id);
        addedCount++;
      } else {
        skippedCount++;
      }
    });
    
    setSelectedMediaIds(newSet);
    
    // Track which template these selections belong to
    if (newSet.size > 0) {
      setMediaSelectionTemplateId(selectedTemplateId);
    }
    
    if (skippedCount > 0) {
      const restriction = getTemplateMediaRestriction(selectedTemplateId);
      showNotification(
        "success",
        `${addedCount} Medien ausgewählt. ${skippedCount} nicht kompatible Medien übersprungen (${restriction.label}).`
      );
    } else {
      showNotification("success", `${addedCount} Medien ausgewählt`);
    }
  };

  // Deselect all media
  const deselectAllMedia = () => {
    setSelectedMediaIds(new Set());
    setMediaSelectionTemplateId("");  // Clear the template tracking
    showNotification("success", "Alle Medien abgewählt");
  };

  // Handle template change with confirmation if media is selected
  const handleTemplateChange = (newTemplateId: string) => {
    if (newTemplateId === selectedTemplateId) return;

    // If media is already selected for a DIFFERENT template, show warning about switching
    if (selectedMediaIds.size > 0 && mediaSelectionTemplateId && mediaSelectionTemplateId !== newTemplateId) {
      // Check if any selected media is incompatible with the new template
      const restriction = getTemplateMediaRestriction(newTemplateId);
      const selectedMediaObjects = uploadedMedia.filter((media) =>
        selectedMediaIds.has(media._id)
      );
      
      const hasIncompatibleMedia = selectedMediaObjects.some((media) => {
        const isVideo = media.mediaType === "video";
        if (isVideo && !restriction.videosAllowed) return true;
        if (!isVideo && !restriction.imagesAllowed) return true;
        return false;
      });

      if (hasIncompatibleMedia) {
        // Show confirmation dialog - incompatible media
        setTemplateChangeConfirm({ show: true, newTemplateId });
        return;
      }
    }

    // No conflicts, just change the template for viewing/selection
    setSelectedTemplateId(newTemplateId);
  };

  // Confirm template change and clear incompatible selections
  const confirmTemplateChange = () => {
    const newTemplateId = templateChangeConfirm.newTemplateId;
    const restriction = getTemplateMediaRestriction(newTemplateId);
    
    // Filter out incompatible media from selection
    const newSelectedIds = new Set<string>();
    uploadedMedia.forEach((media) => {
      if (selectedMediaIds.has(media._id)) {
        const isVideo = media.mediaType === "video";
        const isCompatible =
          (isVideo && restriction.videosAllowed) ||
          (!isVideo && restriction.imagesAllowed);
        if (isCompatible) {
          newSelectedIds.add(media._id);
        }
      }
    });

    const removedCount = selectedMediaIds.size - newSelectedIds.size;
    setSelectedMediaIds(newSelectedIds);
    setSelectedTemplateId(newTemplateId);
    
    // Update the media selection template if we still have selections
    if (newSelectedIds.size > 0) {
      setMediaSelectionTemplateId(newTemplateId);
    } else {
      setMediaSelectionTemplateId("");
    }
    
    setTemplateChangeConfirm({ show: false, newTemplateId: "" });
    
    const templateName = purchasedTemplates.find((t) => t.id === newTemplateId)?.name || newTemplateId;
    showNotification(
      "success",
      `Template zu "${templateName}" gewechselt. ${removedCount} nicht kompatible Medien wurden abgewählt.`
    );
  };

  // Cancel template change
  const cancelTemplateChange = () => {
    setTemplateChangeConfirm({ show: false, newTemplateId: "" });
  };

  // Music selection handler
  const handleMusicSelect = (track: JamendoTrack) => {
    setSelectedMusic(track);
    setMusicTrimStart(0);
    setMusicTrimEnd(track.duration || 30);
    setShowMusicPicker(false);
    showNotification("success", `Musik ausgewählt: ${track.name} von ${track.artist_name}`);
  };

  // Video generation handler
  const handleCreateVideo = async () => {
    if (selectedMediaIds.size === 0) {
      showNotification("error", "Bitte wählen Sie mindestens ein Foto/Video aus");
      return;
    }

    if (!selectedTemplateId) {
      showNotification("error", "Bitte wählen Sie ein Template aus");
      return;
    }

    // Validate media types against template restrictions
    const restriction = getTemplateMediaRestriction(selectedTemplateId);
    const selectedMediaObjects = uploadedMedia.filter((media) =>
      selectedMediaIds.has(media._id)
    );
    
    const videoCount = selectedMediaObjects.filter((m) => m.mediaType === "video").length;
    const imageCount = selectedMediaObjects.filter((m) => m.mediaType !== "video").length;
    const templateName = purchasedTemplates.find((t) => t.id === selectedTemplateId)?.name || selectedTemplateId;

    // Check for incompatible media
    if (!restriction.videosAllowed && videoCount > 0) {
      showNotification(
        "error",
        `Das Template "${templateName}" unterstützt nur Bilder. Sie haben ${videoCount} Video(s) ausgewählt. Bitte entfernen Sie die Videos aus Ihrer Auswahl.`
      );
      return;
    }

    if (!restriction.imagesAllowed && imageCount > 0) {
      showNotification(
        "error",
        `Das Template "${templateName}" unterstützt nur Videos. Sie haben ${imageCount} Bild(er) ausgewählt. Bitte entfernen Sie die Bilder aus Ihrer Auswahl.`
      );
      return;
    }

    // Validate custom inputs for specific templates
    if (selectedTemplateId === "quote" && !customQuote.trim()) {
      showNotification("error", "Bitte geben Sie ein Zitat ein");
      return;
    }

    // This should not happen since we auto-select, but keeping as safety check

    try {
      setRendering(true);
      setVideoUrl(null);
      setRenderingProgress("Video-Erstellung wird vorbereitet...");

      // Get selected media objects
      const selectedMediaObjects = uploadedMedia.filter((media) =>
        selectedMediaIds.has(media._id)
      );

      // Map to proper format for API
      const files = selectedMediaObjects.map((media: any) => ({
        mediaPath: media.mediaPath || media.imagePath,
        mediaType: media.mediaType || "image",
      }));

      setRenderingProgress("Anfrage wird an Video-Service gesendet...");
      const res = await fetch("/api/create-video", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          files,
          templateId: selectedTemplateId,
          ratio: aspectRatio,
          animation: selectedAnimation,
          userId,
          musicUrl: selectedMusic?.audio || selectedMusic?.audiodownload || null,
          musicTrimStart: musicTrimStart,
          musicTrimEnd: musicTrimEnd,
          customQuote: selectedTemplateId === "quote" ? customQuote : null,
          customQuoteAuthor: selectedTemplateId === "quote" ? customQuoteAuthor : null,
        }),
      });

      const data = await res.json();
      if (!data.success)
        throw new Error(data.message || "Fehler beim Erstellen des Videos");

      const renderId = data.data?.response?.id;
      if (!renderId) throw new Error("Keine Render-ID von Shotstack erhalten");

      setRenderingProgress("Video wird gerendert...");
      let status = "queued";
      let url = null;
      let attempts = 0;
      const maxAttempts = 60;

      while (
        status !== "done" &&
        status !== "failed" &&
        attempts < maxAttempts
      ) {
        setRenderingProgress(
          `Rendering läuft... (${attempts + 1}/${maxAttempts})`
        );
        const check = await fetch("/api/render-status", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ renderId }),
        });
        const result = await check.json();
        status = result.status;
        url = result.url;

        if (status === "done") {
          // Update video render with the URL
          await fetch(`/api/video-history/${renderId}`, {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ videoUrl: url, status: "done" }),
          });

          setVideoUrl(url);
          setRenderingProgress("Video-Rendering abgeschlossen!");
          showNotification(
            "success",
            "Video erfolgreich erstellt! Bitte sehen Sie sich die Vorschau unten an."
          );
          setTimeout(() => scrollToVideo(), 1000);
          break;
        } else if (status === "failed") {
          // Update video render with failed status
          await fetch(`/api/video-history/${renderId}`, {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ status: "failed" }),
          });
          throw new Error("Video-Rendering fehlgeschlagen");
        }

        attempts++;
        await new Promise((r) => setTimeout(r, 5000));
      }

      if (attempts >= maxAttempts)
        throw new Error("Video-Rendering-Timeout. Bitte versuchen Sie es erneut.");
    } catch (err: any) {
      console.error("Video creation error:", err);
      showNotification("error", err.message || "Fehler beim Erstellen des Videos");
      setRenderingProgress("");
    } finally {
      setRendering(false);
    }
  };

  const downloadVideo = async () => {
    if (!videoUrl) return;
    try {
      const response = await fetch(videoUrl);
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `wedding-video-${selectedTemplateId}-${Date.now()}.mp4`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
    } catch (error) {
      console.error("Download failed:", error);
      showNotification("error", "Download fehlgeschlagen. Bitte versuchen Sie es erneut.");
    }
  };

  const previewInNewTab = () => {
    if (!videoUrl) return;
    window.open(videoUrl, "_blank");
  };

  // Download individual media item
  const downloadMedia = async (media: any, e: React.MouseEvent) => {
    e.stopPropagation(); // Prevent selection toggle
    
    try {
      const mediaUrl = media.mediaPath || media.imagePath;
      if (!mediaUrl) {
        showNotification("error", "Medien-URL nicht gefunden");
        return;
      }

      const response = await fetch(mediaUrl);
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      
      // Get file extension from URL or media type
      const isVideo = media.mediaType === "video";
      const extension = isVideo ? "mp4" : mediaUrl.split('.').pop()?.split('?')[0] || "jpg";
      const fileName = `media-${Date.now()}.${extension}`;
      
      a.download = fileName;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
      
      showNotification("success", "Medien erfolgreich heruntergeladen");
    } catch (error) {
      console.error("Download failed:", error);
      showNotification("error", "Download fehlgeschlagen. Bitte versuchen Sie es erneut.");
    }
  };

  const features = [
    {
      icon: <HiPhotograph className="text-3xl" />,
      title: "QR Code Sharing",
      description: "Eure Gäste teilen Fotos über QR-Codes"
    },
    {
      icon: <HiUpload className="text-3xl" />,
      title: "Einfacher Upload",
      description: "Schnell und einfach Fotos hochladen"
    },
    {
      icon: <HiSparkles className="text-3xl" />,
      title: "Automatische Erinnerung",
      description: "Alle Momente werden automatisch gesammelt"
    },
    {
      icon: <HiHeart className="text-3xl" />,
      title: "Einzigartige Erinnerung",
      description: "Ein unvergessliches Album für eure Hochzeit"
    }
  ];

  return (
    <div className="w-full min-h-screen relative overflow-hidden">
      {/* Background Image with Overlay */}
      <div 
        className="absolute inset-0 bg-cover bg-center bg-no-repeat"
        style={{ backgroundImage: "url('/album.png')" }}
      />
      
      {/* Gradient Overlay */}
      <div className="absolute inset-0 bg-gradient-to-b from-black/40 via-black/20 to-black/60" />

      {/* Notifications */}
      <AnimatePresence>
        {notification.type && (
          <motion.div
            initial={{ opacity: 0, y: -50 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -50 }}
            className="fixed top-4 left-1/2 transform -translate-x-1/2 z-50 max-w-md w-full mx-4"
          >
            <div
              className={`flex items-center space-x-3 px-6 py-4 rounded-xl shadow-lg backdrop-blur-sm border ${
                notification.type === "success"
                  ? "bg-green-500/90 border-green-400"
                  : "bg-red-500/90 border-red-400"
              } text-white`}
            >
              {notification.type === "success" ? (
                <HiCheckCircle className="text-xl flex-shrink-0" />
              ) : (
                <HiExclamationCircle className="text-xl flex-shrink-0" />
              )}
              <span className="font-medium">{notification.message}</span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
      
      {/* Content */}
      <div className="relative z-10 w-full min-h-screen flex flex-col items-center justify-center px-6 py-20">
        {/* Main Heading */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="text-center mb-4 sm:mb-8 px-2"
        >
          <h1 className="text-2xl sm:text-4xl lg:text-5xl font-poiret font-bold text-white mb-3 sm:mb-6 drop-shadow-2xl" style={{ fontFamily: "'Poiret One', cursive" }}>
            Euer Hochzeitsalbum
          </h1>
          <p className="text-sm sm:text-lg lg:text-xl text-white/90 max-w-4xl mx-auto leading-relaxed drop-shadow-lg mb-4 sm:mb-8">
            Spart euch den Fotografen – eure Gäste halten die schönsten Momente fest, 
            per QR Code vereint in einer einzigartigen Erinnerung und ein unvergessliches Videoclip
          </p>

          {/* Template Tabs */}
          {purchasedTemplates.length > 0 && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.2 }}
              className="w-full max-w-6xl mb-4 sm:mb-8 px-2"
            >
              <div className="flex flex-wrap gap-1.5 sm:gap-3 justify-center">
                {/* All Photos & Videos Tab */}
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => setActiveTab("all")}
                  className={`px-3 py-1.5 sm:px-6 sm:py-3 rounded-lg sm:rounded-xl text-xs sm:text-base font-medium sm:font-semibold transition-all duration-300 ${
                    activeTab === "all"
                      ? "bg-gradient-to-r from-amber-500 to-orange-500 text-white shadow-md sm:shadow-lg"
                      : "bg-white/15 backdrop-blur-sm text-white/80 hover:bg-white/25 border border-white/20"
                  }`}
                >
                  <span className="hidden sm:inline">Alle Fotos & Videos</span>
                  <span className="sm:hidden">Alle</span>
                  {activeTab === "all" && uploadedMedia.length > 0 && (
                    <span className="ml-1 sm:ml-2 bg-white/20 px-1.5 sm:px-2 py-0.5 rounded-full text-[10px] sm:text-sm">
                      {uploadedMedia.length}
                    </span>
                  )}
                </motion.button>

                {/* Template Tabs */}
                {purchasedTemplates.map((template, index) => {
                  const templateMedia = mediaByTemplate[template.id] || [];
                  const mediaCount = activeTab === template.id ? uploadedMedia.length : templateMedia.length;
                  return (
                    <motion.button
                      key={template.id}
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      onClick={() => setActiveTab(template.id)}
                      className={`px-3 py-1.5 sm:px-6 sm:py-3 rounded-lg sm:rounded-xl text-xs sm:text-base font-medium sm:font-semibold transition-all duration-300 ${
                        activeTab === template.id
                          ? "bg-gradient-to-r from-amber-500 to-orange-500 text-white shadow-md sm:shadow-lg"
                          : "bg-white/15 backdrop-blur-sm text-white/80 hover:bg-white/25 border border-white/20"
                      }`}
                    >
                      <span>{template.name}</span>
                      {mediaCount > 0 && (
                        <span className="ml-1 sm:ml-2 bg-white/20 px-1.5 sm:px-2 py-0.5 rounded-full text-[10px] sm:text-sm">
                          {mediaCount}
                        </span>
                      )}
                    </motion.button>
                  );
                })}
              </div>
            </motion.div>
          )}
          
          {/* Upload Section */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.3 }}
            className="text-center mb-4 sm:mb-8 w-full max-w-4xl px-2"
          >
            {/* Single Upload Button */}
            <motion.button
              onClick={handleGalleryClick}
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.97 }}
              className="group bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-white font-semibold text-sm sm:text-xl px-6 py-3 sm:px-12 sm:py-5 rounded-xl sm:rounded-2xl transition-all duration-300 shadow-lg hover:shadow-2xl flex items-center space-x-2 sm:space-x-4 mx-auto mb-4 sm:mb-6"
            >
              <HiUpload className="text-lg sm:text-2xl group-hover:rotate-12 transition-transform duration-300" />
              <span className="hidden sm:inline">Fotos und Videos hochladen</span>
              <span className="sm:hidden">Fotos & Videos hochladen</span>
              <HiPhotograph className="text-lg sm:text-2xl group-hover:scale-110 transition-transform duration-300" />
            </motion.button>

            {/* Selected Files Preview */}
            {selectedFiles.length > 0 && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-white/10 backdrop-blur-sm rounded-2xl p-6 mb-4"
              >
                <h3 className="text-white font-semibold mb-4">
                  Ausgewählte Dateien ({selectedFiles.length})
                </h3>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-4">
                  {selectedFiles.map((file, index) => (
                    <motion.div
                      key={index}
                      initial={{ opacity: 0, scale: 0.8 }}
                      animate={{ opacity: 1, scale: 1 }}
                      className="relative group"
                    >
                      <div className="aspect-square bg-gray-200 rounded-lg overflow-hidden">
                        {file.type.startsWith("image/") ? (
                          <Image
                            src={URL.createObjectURL(file)}
                            alt={`Selected ${index + 1}`}
                            width={200}
                            height={200}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <video
                            src={URL.createObjectURL(file)}
                            className="w-full h-full object-cover rounded-lg"
                          />
                        )}
                      </div>
                      <button
                        onClick={() => removeFile(index)}
                        className="absolute -top-2 -right-2 w-6 h-6 bg-red-500 text-white rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                      >
                        <HiX className="text-sm" />
                      </button>
                    </motion.div>
                  ))}
                </div>
                <motion.button
                  onClick={handleUpload}
                  disabled={isUploading}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  className="w-full py-3 bg-amber-500 hover:bg-amber-600 disabled:bg-amber-400 text-white font-semibold rounded-xl shadow-lg"
                >
                  {isUploading ? "Wird hochgeladen..." : "Jetzt hochladen "}
                </motion.button>
              </motion.div>
            )}

            {/* Error Message */}
            {error && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-red-500/90 text-white px-4 py-2 rounded-lg mb-4"
              >
                {error}
              </motion.div>
            )}
          </motion.div>
        </motion.div>

        {/* Uploaded Media Gallery */}
        {userId && (
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.4 }}
            className="w-full max-w-6xl mb-8 sm:mb-12 px-2"
          >
            <h2 className="text-lg sm:text-2xl font-bold text-white mb-3 sm:mb-4 text-center">
              {activeTab === "all" 
                ? `Alle Fotos & Videos (${uploadedMedia.length})`
                : `${purchasedTemplates.find(t => t.id === activeTab)?.name || "Galerie"} (${uploadedMedia.length})`
              }
            </h2>
            
            {/* Template Media Restriction Indicator */}
            {selectedTemplateId && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex justify-center mb-6"
              >
                <div className={`inline-flex items-center space-x-2 px-4 py-2 rounded-full backdrop-blur-sm border ${
                  getTemplateMediaRestriction(selectedTemplateId).videosAllowed && getTemplateMediaRestriction(selectedTemplateId).imagesAllowed
                    ? "bg-green-500/20 border-green-400/50 text-green-200"
                    : getTemplateMediaRestriction(selectedTemplateId).videosAllowed
                    ? "bg-blue-500/20 border-blue-400/50 text-blue-200"
                    : "bg-amber-500/20 border-amber-400/50 text-amber-200"
                }`}>
                  <HiPhotograph className="text-lg" />
                  <span className="text-sm font-medium">
                    Template &quot;{purchasedTemplates.find(t => t.id === selectedTemplateId)?.name}&quot;: {getTemplateMediaRestriction(selectedTemplateId).label}
                  </span>
                </div>
              </motion.div>
            )}
            
            {/* Selection Controls */}
            {uploadedMedia.length > 0 && (
              <div className="flex items-center gap-2 sm:gap-4 flex-wrap justify-center mb-3 sm:mb-4 px-2">
                <div className="bg-white/10 backdrop-blur-sm px-2.5 py-1.5 sm:px-4 sm:py-2 rounded-full border border-white/20">
                  <span className="text-white font-medium sm:font-semibold text-xs sm:text-base">
                    {selectedMediaIds.size}/{uploadedMedia.length} ausgewählt
                  </span>
                </div>
                <motion.button
                  whileHover={{ scale: 1.03 }}
                  whileTap={{ scale: 0.97 }}
                  onClick={selectAllMedia}
                  className="px-2.5 py-1.5 sm:px-4 sm:py-2 bg-white/10 hover:bg-white/20 text-white rounded-lg border border-white/20 transition-colors text-xs sm:text-sm font-medium"
                >
                  Alle
                </motion.button>
                <motion.button
                  whileHover={{ scale: 1.03 }}
                  whileTap={{ scale: 0.97 }}
                  onClick={deselectAllMedia}
                  className="px-2.5 py-1.5 sm:px-4 sm:py-2 bg-white/10 hover:bg-white/20 text-white rounded-lg border border-white/20 transition-colors text-xs sm:text-sm font-medium"
                >
                  Keine
                </motion.button>
              </div>
            )}

            {loading ? (
              <div className="flex justify-center">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-amber-400"></div>
              </div>
            ) : uploadedMedia.length > 0 ? (
              <>
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4 mb-4">
                  {uploadedMedia.slice(0, 8).map((media) => {
                    const isSelected = selectedMediaIds.has(media._id);
                    const isAllowed = isMediaAllowedForTemplate(media, selectedTemplateId);
                    const isVideo = media.mediaType === "video";
                    return (
                      <motion.div
                        key={media._id}
                        initial={{ opacity: 0, scale: 0.8 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className={`relative group aspect-square rounded-lg overflow-hidden ${
                          isAllowed ? "cursor-pointer" : "cursor-not-allowed"
                        }`}
                        onClick={() => isAllowed && toggleMediaSelection(media._id)}
                      >
                        {media.mediaType === "video" ? (
                          // Use poster image for video thumbnail for faster loading
                          <div className="relative w-full h-full">
                            <Image
                              src={media.thumbnailPath || (media.mediaPath || media.imagePath).replace('/upload/', '/upload/w_400,h_400,c_fill,so_0/').replace(/\.[^.]+$/, '.jpg')}
                              alt="Video thumbnail"
                              width={200}
                              height={200}
                              className={`w-full h-full object-cover transition duration-300 ${
                                !isAllowed ? "grayscale opacity-50" : isSelected ? "scale-95" : "group-hover:scale-110"
                              }`}
                            />
                            {/* Video play indicator */}
                            <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                              <div className="w-10 h-10 bg-black/50 rounded-full flex items-center justify-center">
                                <HiPlay className="text-white text-lg ml-0.5" />
                              </div>
                            </div>
                          </div>
                        ) : (
                          <Image
                            src={media.thumbnailPath || (media.mediaPath || media.imagePath).replace('/upload/', '/upload/w_400,h_400,c_fill,q_auto:low,f_auto/')}
                            alt="Gallery media"
                            width={200}
                            height={200}
                            className={`w-full h-full object-cover transition duration-300 ${
                              !isAllowed ? "grayscale opacity-50" : isSelected ? "scale-95" : "group-hover:scale-110"
                            }`}
                            loading="lazy"
                          />
                        )}
                        
                        {/* Disabled Overlay with Message */}
                        {!isAllowed && (
                          <div className="absolute inset-0 bg-black/60 flex items-center justify-center z-10">
                            <div className="text-center px-2">
                              <HiExclamationCircle className="text-2xl text-red-400 mx-auto mb-1" />
                              <p className="text-white text-xs font-medium">
                                {isVideo ? "Videos nicht erlaubt" : "Bilder nicht erlaubt"}
                              </p>
                            </div>
                          </div>
                        )}
                        
                        {/* Selection Checkbox - Only show if allowed */}
                        {isAllowed && (
                          <div className="absolute top-2 left-2 z-20">
                            <motion.div
                              whileHover={{ scale: 1.1 }}
                              whileTap={{ scale: 0.9 }}
                              className={`w-8 h-8 rounded-lg flex items-center justify-center border-2 transition-all ${
                                isSelected
                                  ? "bg-amber-500 border-amber-500"
                                  : "bg-white/20 backdrop-blur-sm border-white/40 hover:bg-white/30"
                              }`}
                            >
                              {isSelected && (
                                <HiCheckCircle className="text-white text-xl" />
                              )}
                            </motion.div>
                          </div>
                        )}

                        {/* Action Buttons */}
                        <div className="absolute top-2 right-2 flex gap-2 z-20">
                          <motion.button
                            whileHover={{ scale: 1.1 }}
                            whileTap={{ scale: 0.9 }}
                            onClick={(e) => downloadMedia(media, e)}
                            className="w-8 h-8 bg-blue-500/80 hover:bg-blue-600 text-white rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity shadow-lg"
                            title="Medien herunterladen"
                          >
                            <HiDownload className="text-lg" />
                          </motion.button>
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              handleDeleteClick(media._id);
                            }}
                            className="w-8 h-8 bg-red-500/80 hover:bg-red-600 text-white rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                            title="Medien löschen"
                          >
                            <HiX className="text-lg" />
                          </button>
                        </div>

                        {/* Selection Overlay */}
                        {isAllowed && (
                          <div
                            className={`absolute inset-0 transition-all duration-300 rounded-lg ${
                              isSelected
                                ? "border-4 border-amber-500"
                                : "bg-black/20 opacity-0 group-hover:opacity-100"
                            }`}
                          />
                        )}
                      </motion.div>
                    );
                  })}
                </div>
                {uploadedMedia.length > 8 && (
                  <div className="text-center">
                    <motion.button
                      onClick={() => setShowAllMediaModal(true)}
                      whileHover={{ scale: 1.03 }}
                      whileTap={{ scale: 0.97 }}
                      className="bg-white/20 hover:bg-white/30 text-white font-medium sm:font-semibold px-4 py-2 sm:px-6 sm:py-3 rounded-lg sm:rounded-xl backdrop-blur-sm border border-white/30 transition-all text-sm sm:text-base"
                    >
                      Alle ({uploadedMedia.length})
                    </motion.button>
                  </div>
                )}
              </>
            ) : (
              <div className="text-center text-white/70 py-8">
                <HiPhotograph className="text-5xl mx-auto mb-4 opacity-50" />
                <p>Noch keine Fotos oder Videos hochgeladen</p>
              </div>
            )}
          </motion.div>
        )}

        {/* Video Generation Section */}
        {uploadedMedia.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.6 }}
            className="w-full max-w-4xl mb-8 sm:mb-12 px-2"
          >
            <div className="bg-white/10 backdrop-blur-sm rounded-xl sm:rounded-2xl p-4 sm:p-6 border border-white/20">
              <h2 className="text-lg sm:text-2xl font-bold text-white mb-4 sm:mb-6 text-center">
                Video erstellen
              </h2>

              {/* Template Selection */}
              <div className="mb-4 sm:mb-6">
                <div className="flex items-center justify-between mb-2">
                  <label className="block text-white font-medium sm:font-semibold text-sm sm:text-base">
                    Template auswählen
                  </label>
                  {selectedTemplateId && (() => {
                    // Find the template in localTemplates to get its preview URL
                    const template = localTemplates.find(t => t.id === selectedTemplateId);
                    const previewUrl = template?.previewVideoUrl || "https://shotstack-api-stage-output.s3-ap-southeast-2.amazonaws.com/4hty2yev9s/6ccc79a8-5f8c-48a5-9835-65d491002339.mp4";
                    return (
                      <motion.button
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        onClick={() => {
                          setPreviewVideoUrl(previewUrl);
                          setShowVideoPreview(true);
                        }}
                        className="flex items-center space-x-1 text-amber-400 hover:text-amber-300 text-sm font-medium transition-colors"
                      >
                        <HiPlay className="text-base" />
                        <span>Preview Sample Video</span>
                      </motion.button>
                    );
                  })()}
                </div>
                
                {/* Show active selection indicator */}
                {selectedMediaIds.size > 0 && mediaSelectionTemplateId && (
                  <motion.div
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="mb-3 flex items-center gap-2 px-3 py-2 bg-amber-500/20 border border-amber-400/50 rounded-lg"
                  >
                    <div className="w-3 h-3 bg-amber-400 rounded-full animate-pulse"></div>
                    <span className="text-amber-200 text-sm">
                      <strong>{selectedMediaIds.size} Medien</strong> für &quot;{purchasedTemplates.find(t => t.id === mediaSelectionTemplateId)?.name || mediaSelectionTemplateId}&quot; ausgewählt
                    </span>
                    {mediaSelectionTemplateId !== selectedTemplateId && (
                      <span className="text-amber-400 text-xs ml-auto">
                        (anderes Template!)
                      </span>
                    )}
                  </motion.div>
                )}
                
                <select
                  value={selectedTemplateId}
                  onChange={(e) => handleTemplateChange(e.target.value)}
                  className={`w-full px-4 py-3 rounded-xl bg-white/20 backdrop-blur-sm border-2 text-white focus:outline-none focus:ring-2 focus:ring-amber-500 ${
                    mediaSelectionTemplateId && mediaSelectionTemplateId !== selectedTemplateId
                      ? "border-orange-400/50"
                      : "border-white/30"
                  }`}
                >
                  {/* Default empty option */}
                  <option value="" className="text-gray-800">
                    -- Template auswählen --
                  </option>
                  {purchasedTemplates.map((template) => {
                    const restriction = getTemplateMediaRestriction(template.id);
                    const hasSelection = mediaSelectionTemplateId === template.id && selectedMediaIds.size > 0;
                    return (
                      <option key={template.id} value={template.id} className="text-gray-800">
                        {template.name} ({restriction.label}){hasSelection ? ` ✓ ${selectedMediaIds.size} ausgewählt` : ""}
                      </option>
                    );
                  })}
                </select>
              </div>

              {/* Custom Quote Input for Deluxe (quote) Template */}
              {selectedTemplateId === "quote" && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="mb-6 space-y-4"
                >
                  <div>
                    <label className="block text-white font-semibold mb-2">
                      Zitat eingeben <span className="text-amber-400">*</span>
                    </label>
                    <textarea
                      value={customQuote}
                      onChange={(e) => setCustomQuote(e.target.value)}
                      placeholder='z.B. "Die schönsten Momente sind die, die wir gemeinsam erleben."'
                      maxLength={200}
                      rows={3}
                      className="w-full px-4 py-3 rounded-xl bg-white/20 backdrop-blur-sm border-2 border-white/30 text-white placeholder-white/50 focus:outline-none focus:ring-2 focus:ring-amber-500 resize-none"
                    />
                    <p className="text-white/60 text-xs mt-1">
                      {customQuote.length}/200 Zeichen
                    </p>
                  </div>
                  <div>
                    <label className="block text-white font-semibold mb-2">
                      Autor (optional)
                    </label>
                    <input
                      type="text"
                      value={customQuoteAuthor}
                      onChange={(e) => setCustomQuoteAuthor(e.target.value)}
                      placeholder="z.B. - Braut & Bräutigam"
                      maxLength={50}
                      className="w-full px-4 py-3 rounded-xl bg-white/20 backdrop-blur-sm border-2 border-white/30 text-white placeholder-white/50 focus:outline-none focus:ring-2 focus:ring-amber-500"
                    />
                    <p className="text-white/60 text-xs mt-1">
                      {customQuoteAuthor.length}/50 Zeichen
                    </p>
                  </div>
                </motion.div>
              )}

              {/* Aspect Ratio Selection */}
              <div className="mb-4 sm:mb-6">
                <label className="block text-white font-medium sm:font-semibold mb-2 text-sm sm:text-base">
                  Seitenverhältnis
                </label>
                <div className="flex space-x-2 sm:space-x-4">
                  {["16:9", "9:16"].map((ratio) => (
                    <motion.button
                      key={ratio}
                      whileHover={{ scale: 1.03 }}
                      whileTap={{ scale: 0.97 }}
                      onClick={() => setAspectRatio(ratio as "16:9" | "9:16")}
                      className={`px-4 py-1.5 sm:px-6 sm:py-2 rounded-lg sm:rounded-xl font-medium sm:font-semibold text-xs sm:text-sm shadow-md ${
                        aspectRatio === ratio
                          ? "bg-gradient-to-r from-amber-500 to-orange-500 text-white"
                          : "bg-white/20 text-white/70 hover:bg-white/30"
                      }`}
                    >
                      {ratio}
                    </motion.button>
                  ))}
                </div>
              </div>

              {/* Animation Selection */}
              <div className="mb-4 sm:mb-6">
                <label className="block text-white font-medium sm:font-semibold mb-2 text-sm sm:text-base">
                  Übergangsanimation
                </label>
                <div className="flex flex-wrap gap-2 sm:gap-3">
                  {transitionOptions.map((animation) => (
                      <motion.button
                        key={animation.id}
                        whileHover={{ scale: 1.03 }}
                        whileTap={{ scale: 0.97 }}
                        onClick={() => setSelectedAnimation(animation.id as "fade" | "slide" | "blur" | "none" | "random" | "cinematic")}
                        className={`px-3 py-1.5 sm:px-5 sm:py-2.5 rounded-lg sm:rounded-xl font-medium sm:font-semibold text-xs sm:text-sm shadow-md flex items-center gap-1 sm:gap-2 ${
                          selectedAnimation === animation.id
                            ? "bg-gradient-to-r from-amber-500 to-orange-500 text-white"
                            : "bg-white/20 text-white/70 hover:bg-white/30"
                        }`}
                      >
                        <span className="text-sm sm:text-base">{animation.icon}</span>
                        <span>{animation.label}</span>
                      </motion.button>
                    ))}
                </div>
                <p className="text-white/60 text-[10px] sm:text-xs mt-2">
                  {selectedAnimation === "fade" && "Sanfter Übergang mit Ein- und Ausblendeffekt"}
                  {selectedAnimation === "slide" && "Dynamischer Übergang mit Schiebebewegung"}
                  {selectedAnimation === "blur" && "Weicher Übergang mit Unschärfeeffekt"}
                  {selectedAnimation === "none" && "Harter Schnitt, 3 Sekunden pro Medium, Vollbild ohne Einblendung"}
                  {selectedAnimation === "random" && "Zufällige Übergänge für jeden Clip - alle Effekte werden verwendet"}
                  {selectedAnimation === "cinematic" && "Langsame Ken-Burns-Bewegung mit sanftem Ein- und Ausblenden"}
                </p>
              </div>

              {/* Music Selection */}
              <div className="mb-6">
                {selectedMusic ? (
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="bg-white/10 backdrop-blur-sm rounded-xl p-5 border border-white/20"
                  >
                    <div className="flex items-center gap-3 mb-3">
                      <HiMusicNote className="text-2xl text-amber-400" />
                      <div className="flex-1">
                        <p className="text-white font-semibold">{selectedMusic.name}</p>
                        <p className="text-white/70 text-sm">{selectedMusic.artist_name}</p>
                      </div>
                      <button
                        onClick={() => setShowMusicPicker(true)}
                        className="px-3 py-1 bg-white/20 hover:bg-white/30 text-white text-sm rounded-lg transition-colors"
                      >
                        Ändern
                      </button>
                    </div>
                    <audio src={selectedMusic.audio} controls className="w-full mb-4" />

                    {/* Music Trim Controls */}
                    <div className="space-y-4 mt-4 pt-4 border-t border-white/20">
                      <div>
                        <label className="text-white text-sm font-medium mb-2 block">
                          🎵 Musik zuschneiden
                        </label>
                        <p className="text-white/60 text-xs mb-3">
                          Wählen Sie den Teil des Liedes, der im Video verwendet werden soll
                        </p>
                      </div>

                      {/* Start Time */}
                      <div>
                        <div className="flex items-center justify-between mb-2">
                          <label className="text-white/80 text-sm">Startzeit</label>
                          <span className="text-white/60 text-sm font-mono">{formatTime(musicTrimStart)}</span>
                        </div>
                        <input
                          type="range"
                          min="0"
                          max={selectedMusic.duration || 30}
                          step="1"
                          value={musicTrimStart}
                          onChange={(e) => {
                            const value = Number(e.target.value);
                            if (value < musicTrimEnd) {
                              setMusicTrimStart(value);
                            }
                          }}
                          className="w-full h-2 bg-white/20 rounded-lg appearance-none cursor-pointer accent-amber-500"
                        />
                      </div>

                      {/* End Time */}
                      <div>
                        <div className="flex items-center justify-between mb-2">
                          <label className="text-white/80 text-sm">Endzeit</label>
                          <span className="text-white/60 text-sm font-mono">{formatTime(musicTrimEnd)}</span>
                        </div>
                        <input
                          type="range"
                          min="0"
                          max={selectedMusic.duration || 30}
                          step="1"
                          value={musicTrimEnd}
                          onChange={(e) => {
                            const value = Number(e.target.value);
                            if (value > musicTrimStart) {
                              setMusicTrimEnd(value);
                            }
                          }}
                          className="w-full h-2 bg-white/20 rounded-lg appearance-none cursor-pointer accent-amber-500"
                        />
                      </div>

                      {/* Visual Timeline */}
                      <div className="relative h-8 bg-white/10 rounded-lg overflow-hidden">
                        <div className="absolute inset-0 flex items-center px-2">
                          <span className="text-white/40 text-xs font-mono">0:00</span>
                          <span className="ml-auto text-white/40 text-xs font-mono">
                            {formatTime(selectedMusic.duration)}
                          </span>
                        </div>
                        <div
                          className="absolute top-0 bottom-0 bg-gradient-to-r from-amber-400 to-orange-400 opacity-70"
                          style={{
                            left: `${(musicTrimStart / (selectedMusic.duration || 30)) * 100}%`,
                            width: `${((musicTrimEnd - musicTrimStart) / (selectedMusic.duration || 30)) * 100}%`,
                          }}
                        />
                      </div>

                      {/* Duration Display */}
                      <div className="bg-white/10 rounded-lg p-3 flex items-center justify-between">
                        <span className="text-white/80 text-sm">Ausgewählte Dauer:</span>
                        <span className="text-white font-semibold font-mono">
                          {formatTime(musicTrimStart)} - {formatTime(musicTrimEnd)} ({formatTime(musicTrimEnd - musicTrimStart)})
                        </span>
                      </div>
                    </div>
                  </motion.div>
                ) : (
                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => setShowMusicPicker(true)}
                    className="w-full flex items-center justify-center space-x-2 px-6 py-3 bg-white/10 backdrop-blur-sm hover:bg-white/20 text-white rounded-xl border border-white/20 transition-all"
                  >
                    <HiMusicNote className="text-xl" />
                    <span>Hintergrundmusik hinzufügen (Optional)</span>
                  </motion.button>
                )}
              </div>

              {/* Generate Video Button */}
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={handleCreateVideo}
                disabled={rendering || selectedMediaIds.size === 0 || !selectedTemplateId}
                className={`w-full py-3 sm:py-4 bg-gradient-to-r from-amber-500 to-orange-500 text-white rounded-lg sm:rounded-xl shadow-lg transition-all font-semibold text-sm sm:text-lg ${
                  rendering || selectedMediaIds.size === 0 || !selectedTemplateId
                    ? "opacity-50 cursor-not-allowed"
                    : "hover:scale-105 hover:shadow-xl"
                }`}
              >
                {rendering ? (
                  <div className="flex items-center justify-center space-x-2 sm:space-x-3">
                    <div className="animate-spin rounded-full h-4 w-4 sm:h-5 sm:w-5 border-b-2 border-white"></div>
                    <span>Generiere...</span>
                  </div>
                ) : (
                  <span>
                    <span className="hidden sm:inline">Generiere Video ({selectedMediaIds.size} {selectedMediaIds.size === 1 ? "Medium" : "Medien"})</span>
                    <span className="sm:hidden">Video ({selectedMediaIds.size})</span>
                  </span>
                )}
              </motion.button>

              {/* Rendering Progress */}
              {rendering && renderingProgress && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="text-center mt-4"
                >
                  <p className="text-white/80 text-sm mb-2">{renderingProgress}</p>
                  <div className="w-full bg-white/20 rounded-full h-2">
                    <motion.div
                      className="bg-gradient-to-r from-amber-400 to-orange-400 h-2 rounded-full"
                      initial={{ width: "0%" }}
                      animate={{ width: "100%" }}
                      transition={{ duration: 30, ease: "linear" }}
                    />
                  </div>
                </motion.div>
              )}
            </div>
          </motion.div>
        )}

        {/* Video Preview */}
        {videoUrl && (
          <motion.div
            ref={videoRef}
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="w-full max-w-4xl mb-12"
          >
            <div className="text-center mb-6">
              <h2 className="text-2xl sm:text-3xl font-bold text-white mb-2 drop-shadow-lg">
                Ihr Hochzeitsvideo
              </h2>
              <p className="text-white/80 text-lg">
                Ihr Video wurde erfolgreich erstellt!
              </p>
            </div>

            <div className="bg-white/10 backdrop-blur-sm rounded-2xl p-6 border border-white/20">
              <video
                controls
                className="w-full rounded-xl shadow-2xl mb-6"
              >
                <source src={videoUrl} type="video/mp4" />
                Your browser does not support the video tag.
              </video>

              {/* Video Actions */}
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={previewInNewTab}
                  className="flex items-center justify-center space-x-2 px-6 py-3 bg-blue-500 hover:bg-blue-600 text-white rounded-xl font-semibold transition-colors shadow-lg"
                >
                  <HiExternalLink className="text-lg" />
                  <span>Vorschau in neuem Tab</span>
                </motion.button>

                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={downloadVideo}
                  className="flex items-center justify-center space-x-2 px-6 py-3 bg-green-500 hover:bg-green-600 text-white rounded-xl font-semibold transition-colors shadow-lg"
                >
                  <HiDownload className="text-lg" />
                  <span>Video herunterladen</span>
                </motion.button>
              </div>
            </div>
          </motion.div>
        )}

        {/* Features Grid */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.2 }}
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12 max-w-6xl w-full"
        >
          {features.map((feature, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.3 + index * 0.1 }}
              whileHover={{ scale: 1.05, y: -5 }}
              className="bg-white/10 backdrop-blur-sm rounded-2xl p-6 text-center border border-white/20 hover:bg-white/20 transition-all duration-300 group"
            >
              <div className="text-white/90 group-hover:text-white transition-colors duration-300 mb-4">
                {feature.icon}
              </div>
              <h3 className="text-lg font-semibold text-white mb-2 group-hover:text-amber-300 transition-colors duration-300">
                {feature.title}
              </h3>
              <p className="text-white/80 text-sm leading-relaxed">
                {feature.description}
              </p>
            </motion.div>
          ))}
        </motion.div>

        {/* Hidden File Input */}
        <input
          type="file"
          accept="image/*,video/*"
          multiple
          ref={fileInputRef}
          onChange={handleFileChange}
          style={{ display: "none" }}
        />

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
              <span className="font-medium">Fotos und Videos erfolgreich hochgeladen!</span>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Delete Confirmation Modal */}
        <AnimatePresence>
          {deleteConfirm.show && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4"
              onClick={cancelDelete}
            >
              <motion.div
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.9, opacity: 0 }}
                className="bg-white rounded-2xl shadow-2xl max-w-sm w-full mx-4 p-6"
                onClick={(e) => e.stopPropagation()}
              >
                <div className="text-center">
                  <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
                    <HiX className="text-red-600 text-3xl" />
                  </div>
                  <h3 className="text-xl font-bold text-gray-800 mb-2">
                    Medien löschen?
                  </h3>
                  <p className="text-gray-600 text-sm mb-6">
                    Möchten Sie dieses Foto/Video wirklich löschen? Diese Aktion kann nicht rückgängig gemacht werden.
                  </p>
                  <div className="flex space-x-3">
                    <motion.button
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      onClick={cancelDelete}
                      className="flex-1 py-3 px-4 rounded-xl bg-gray-200 text-gray-700 font-semibold hover:bg-gray-300 transition-colors"
                    >
                      Abbrechen
                    </motion.button>
                    <motion.button
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      onClick={confirmDelete}
                      className="flex-1 py-3 px-4 rounded-xl bg-red-500 text-white font-semibold hover:bg-red-600 transition-colors"
                    >
                      Löschen
                    </motion.button>
                  </div>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Template Change Confirmation Modal */}
        <AnimatePresence>
          {templateChangeConfirm.show && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4"
              onClick={cancelTemplateChange}
            >
              <motion.div
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.9, opacity: 0 }}
                className="bg-white rounded-2xl shadow-2xl max-w-md w-full mx-4 p-6"
                onClick={(e) => e.stopPropagation()}
              >
                <div className="text-center">
                  <div className="w-16 h-16 bg-amber-100 rounded-full flex items-center justify-center mx-auto mb-4">
                    <HiExclamationCircle className="text-amber-600 text-3xl" />
                  </div>
                  <h3 className="text-xl font-bold text-gray-800 mb-2">
                    Template wechseln?
                  </h3>
                  <p className="text-gray-600 text-sm mb-4">
                    Sie haben bereits Medien ausgewählt. Das neue Template &quot;{purchasedTemplates.find(t => t.id === templateChangeConfirm.newTemplateId)?.name}&quot; hat andere Medienanforderungen ({getTemplateMediaRestriction(templateChangeConfirm.newTemplateId).label}).
                  </p>
                  <div className="bg-amber-50 border border-amber-200 rounded-lg p-3 mb-6">
                    <p className="text-amber-800 text-sm">
                      <strong>Hinweis:</strong> Nicht kompatible Medien werden automatisch aus Ihrer Auswahl entfernt.
                    </p>
                  </div>
                  <div className="flex space-x-3">
                    <motion.button
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      onClick={cancelTemplateChange}
                      className="flex-1 py-3 px-4 rounded-xl bg-gray-200 text-gray-700 font-semibold hover:bg-gray-300 transition-colors"
                    >
                      Abbrechen
                    </motion.button>
                    <motion.button
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      onClick={confirmTemplateChange}
                      className="flex-1 py-3 px-4 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 text-white font-semibold hover:from-amber-600 hover:to-orange-600 transition-colors"
                    >
                      Fortfahren
                    </motion.button>
                  </div>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Selection Conflict Confirmation Modal */}
        <AnimatePresence>
          {selectionConflictConfirm.show && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4"
              onClick={cancelSelectionConflict}
            >
              <motion.div
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.9, opacity: 0 }}
                className="bg-white rounded-2xl shadow-2xl max-w-md w-full mx-4 p-6"
                onClick={(e) => e.stopPropagation()}
              >
                <div className="text-center">
                  <div className="w-16 h-16 bg-orange-100 rounded-full flex items-center justify-center mx-auto mb-4">
                    <HiExclamationCircle className="text-orange-600 text-3xl" />
                  </div>
                  <h3 className="text-xl font-bold text-gray-800 mb-2">
                    Auswahl wechseln?
                  </h3>
                  <p className="text-gray-600 text-sm mb-4">
                    Sie haben bereits <strong>{selectedMediaIds.size} Medien</strong> für das Template &quot;{purchasedTemplates.find(t => t.id === mediaSelectionTemplateId)?.name || mediaSelectionTemplateId}&quot; ausgewählt.
                  </p>
                  <div className="bg-orange-50 border border-orange-200 rounded-lg p-3 mb-6">
                    <p className="text-orange-800 text-sm">
                      <strong>Möchten Sie die vorherige Auswahl löschen</strong> und mit der Auswahl für &quot;{purchasedTemplates.find(t => t.id === selectionConflictConfirm.newTemplateId)?.name || selectionConflictConfirm.newTemplateId}&quot; beginnen?
                    </p>
                  </div>
                  <div className="flex space-x-3">
                    <motion.button
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      onClick={cancelSelectionConflict}
                      className="flex-1 py-3 px-4 rounded-xl bg-gray-200 text-gray-700 font-semibold hover:bg-gray-300 transition-colors"
                    >
                      Abbrechen
                    </motion.button>
                    <motion.button
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      onClick={confirmSelectionConflict}
                      className="flex-1 py-3 px-4 rounded-xl bg-gradient-to-r from-orange-500 to-red-500 text-white font-semibold hover:from-orange-600 hover:to-red-600 transition-colors"
                    >
                      Neu starten
                    </motion.button>
                  </div>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* All Media Modal */}
        <AnimatePresence>
          {showAllMediaModal && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4"
              onClick={() => setShowAllMediaModal(false)}
            >
              <motion.div
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.9, opacity: 0 }}
                className="bg-gradient-to-br from-amber-50 to-orange-50 rounded-2xl shadow-2xl w-full max-w-6xl max-h-[90vh] overflow-hidden"
                onClick={(e) => e.stopPropagation()}
              >
                {/* Modal Header */}
                <div className="flex items-center justify-between p-4 sm:p-6 border-b border-amber-200 bg-white/50 backdrop-blur-sm">
                  <div>
                    <h2 className="text-lg sm:text-2xl font-bold text-gray-800">
                      Alle Medien ({uploadedMedia.length})
                    </h2>
                    {selectedMediaIds.size > 0 && (
                      <p className="text-xs sm:text-sm text-amber-600 font-medium mt-0.5">
                        {selectedMediaIds.size} ausgewählt
                      </p>
                    )}
                  </div>
                  <button
                    onClick={() => setShowAllMediaModal(false)}
                    className="p-2 hover:bg-gray-200 rounded-lg transition-colors"
                  >
                    <HiX className="text-xl sm:text-2xl text-gray-600" />
                  </button>
                </div>

                {/* Modal Content */}
                <div className={`p-4 sm:p-6 overflow-y-auto ${selectedMediaIds.size > 0 ? "max-h-[calc(90vh-180px)] sm:max-h-[calc(90vh-160px)]" : "max-h-[calc(90vh-100px)] sm:max-h-[calc(90vh-120px)]"}`}>
                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3 sm:gap-4">
                    {uploadedMedia.map((media) => {
                      const isSelected = selectedMediaIds.has(media._id);
                      const isAllowed = isMediaAllowedForTemplate(media, selectedTemplateId);
                      const isVideo = media.mediaType === "video";
                      return (
                        <motion.div
                          key={media._id}
                          initial={{ opacity: 0, scale: 0.8 }}
                          animate={{ opacity: 1, scale: 1 }}
                          className={`relative group aspect-square rounded-lg overflow-hidden ${
                            isAllowed ? "cursor-pointer" : "cursor-not-allowed"
                          }`}
                          onClick={() => isAllowed && toggleMediaSelection(media._id)}
                        >
                          {media.mediaType === "video" ? (
                            // Use poster image for video thumbnail for faster loading
                            <div className="relative w-full h-full">
                              <Image
                                src={media.thumbnailPath || (media.mediaPath || media.imagePath).replace('/upload/', '/upload/w_400,h_400,c_fill,so_0/').replace(/\.[^.]+$/, '.jpg')}
                                alt="Video thumbnail"
                                width={200}
                                height={200}
                                className={`w-full h-full object-cover transition duration-300 ${
                                  !isAllowed ? "grayscale opacity-50" : isSelected ? "scale-95" : "group-hover:scale-110"
                                }`}
                              />
                              {/* Video play indicator */}
                              <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                                <div className="w-10 h-10 bg-black/50 rounded-full flex items-center justify-center">
                                  <HiPlay className="text-white text-lg ml-0.5" />
                                </div>
                              </div>
                            </div>
                          ) : (
                            <Image
                              src={media.thumbnailPath || (media.mediaPath || media.imagePath).replace('/upload/', '/upload/w_400,h_400,c_fill,q_auto:low,f_auto/')}
                              alt="Gallery media"
                              width={200}
                              height={200}
                              className={`w-full h-full object-cover transition duration-300 ${
                                !isAllowed ? "grayscale opacity-50" : isSelected ? "scale-95" : "group-hover:scale-110"
                              }`}
                              loading="lazy"
                            />
                          )}
                          
                          {/* Disabled Overlay with Message */}
                          {!isAllowed && (
                            <div className="absolute inset-0 bg-black/60 flex items-center justify-center z-10">
                              <div className="text-center px-2">
                                <HiExclamationCircle className="text-2xl text-red-400 mx-auto mb-1" />
                                <p className="text-white text-xs font-medium">
                                  {isVideo ? "Videos nicht erlaubt" : "Bilder nicht erlaubt"}
                                </p>
                              </div>
                            </div>
                          )}
                          
                          {/* Selection Checkbox - Only show if allowed */}
                          {isAllowed && (
                            <div className="absolute top-2 left-2 z-20">
                              <motion.div
                                whileHover={{ scale: 1.1 }}
                                whileTap={{ scale: 0.9 }}
                                className={`w-8 h-8 rounded-lg flex items-center justify-center border-2 transition-all ${
                                  isSelected
                                    ? "bg-amber-500 border-amber-500"
                                    : "bg-white/20 backdrop-blur-sm border-white/40 hover:bg-white/30"
                                }`}
                              >
                                {isSelected && (
                                  <HiCheckCircle className="text-white text-xl" />
                                )}
                              </motion.div>
                            </div>
                          )}

                          {/* Action Buttons */}
                          <div className="absolute top-2 right-2 flex gap-2 z-20">
                            <motion.button
                              whileHover={{ scale: 1.1 }}
                              whileTap={{ scale: 0.9 }}
                              onClick={(e) => downloadMedia(media, e)}
                              className="w-8 h-8 bg-blue-500/80 hover:bg-blue-600 text-white rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity shadow-lg"
                              title="Medien herunterladen"
                            >
                              <HiDownload className="text-lg" />
                            </motion.button>
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                handleDeleteClick(media._id);
                              }}
                              className="w-8 h-8 bg-red-500/80 hover:bg-red-600 text-white rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                              title="Medien löschen"
                            >
                              <HiX className="text-lg" />
                            </button>
                          </div>

                          {/* Selection Overlay */}
                          {isAllowed && (
                            <div
                              className={`absolute inset-0 transition-all duration-300 rounded-lg ${
                                isSelected
                                  ? "border-4 border-amber-500"
                                  : "bg-black/20 opacity-0 group-hover:opacity-100"
                              }`}
                            />
                          )}
                        </motion.div>
                      );
                    })}
                  </div>
                </div>

                {/* Selection Footer - Shows when items are selected */}
                {selectedMediaIds.size > 0 && (
                  <div className="border-t border-amber-200 bg-gradient-to-r from-amber-50 to-orange-50 p-3 sm:p-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2 sm:gap-3">
                        <div className="w-8 h-8 sm:w-10 sm:h-10 bg-amber-500 rounded-lg flex items-center justify-center">
                          <HiCheckCircle className="text-white text-lg sm:text-xl" />
                        </div>
                        <div>
                          <p className="text-xs sm:text-sm text-gray-500 font-medium">Ausgewählt</p>
                          <p className="text-sm sm:text-lg font-bold text-gray-800">{selectedMediaIds.size} Medien</p>
                        </div>
                      </div>
                      <button
                        onClick={() => setShowAllMediaModal(false)}
                        className="px-4 py-2 sm:px-6 sm:py-2.5 bg-amber-500 hover:bg-amber-600 text-white rounded-lg font-semibold text-sm sm:text-base transition-colors shadow-md"
                      >
                        Fertig
                      </button>
                    </div>
                  </div>
                )}
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Music Picker Modal */}
        <AnimatePresence>
          {showMusicPicker && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm"
              onClick={() => setShowMusicPicker(false)}
            >
              <motion.div
                initial={{ scale: 0.9, y: 20 }}
                animate={{ scale: 1, y: 0 }}
                exit={{ scale: 0.9, y: 20 }}
                className="bg-gradient-to-br from-amber-50 to-orange-50 rounded-2xl shadow-2xl w-full max-w-6xl max-h-[90vh] overflow-hidden"
                onClick={(e) => e.stopPropagation()}
              >
                {/* Modal Header */}
                <div className="flex items-center justify-between p-6 border-b border-amber-200 bg-white/50 backdrop-blur-sm">
                  <div className="flex items-center gap-3">
                    <HiMusicNote className="text-3xl text-amber-600" />
                    <div>
                      <h2 className="text-2xl font-bold text-gray-800">
                        Hintergrundmusik auswählen
                      </h2>
                      <p className="text-sm text-gray-600">
                        Wählen Sie einen Titel aus unserer lizenzfreien Bibliothek
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={() => setShowMusicPicker(false)}
                    className="p-2 hover:bg-gray-200 rounded-lg transition-colors"
                  >
                    <HiX className="text-2xl text-gray-600" />
                  </button>
                </div>

                {/* Modal Content */}
                <div className="p-6 overflow-y-auto max-h-[calc(90vh-120px)]">
                  <MusicPicker onPick={handleMusicSelect} defaultTab="featured" />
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
              onClick={() => {
                setShowVideoPreview(false);
                setPreviewVideoUrl("");
              }}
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
                    onClick={() => {
                      setShowVideoPreview(false);
                      setPreviewVideoUrl("");
                    }}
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

        {/* Decorative Elements */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 1, delay: 0.8 }}
          className="absolute bottom-8 left-8 text-white/30"
        >
          <HiHeart className="text-2xl animate-pulse" />
        </motion.div>
        
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 1, delay: 1 }}
          className="absolute bottom-8 right-8 text-white/30"
        >
          <HiSparkles className="text-2xl animate-pulse" />
        </motion.div>

        {/* Fixed Bottom Counter Bar - For Selected Media (Video Generation) */}
        <AnimatePresence>
          {selectedMediaIds.size > 0 && (
            <motion.div
              initial={{ opacity: 0, y: 100 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 100 }}
              transition={{ type: "spring", stiffness: 300, damping: 30 }}
              className="fixed bottom-[3rem] sm:bottom-[5.5rem] left-0 right-0 z-40 bg-gradient-to-t from-white via-white to-white/95 backdrop-blur-md border-t border-gray-200 shadow-lg px-3 py-3 sm:px-6 sm:py-4 mx-0 sm:mx-4 sm:rounded-2xl"
            >
              <div className="max-w-4xl mx-auto flex items-center justify-between gap-2 sm:gap-4">
                {/* Media Counter */}
                <div className="flex items-center space-x-2 sm:space-x-3">
                  <div className="w-9 h-9 sm:w-12 sm:h-12 bg-gradient-to-br from-amber-500 to-orange-600 rounded-lg sm:rounded-xl flex items-center justify-center shadow-md">
                    <span className="text-white font-bold text-sm sm:text-xl">{selectedMediaIds.size}</span>
                  </div>
                  <div>
                    <p className="font-semibold text-gray-800 text-xs sm:text-base">
                      {selectedMediaIds.size} ausgewählt
                    </p>
                    <p className="text-gray-500 text-[10px] sm:text-sm">
                      Bereit zur Video-Erstellung
                    </p>
                  </div>
                </div>

                {/* Generate Video Button */}
                <motion.button
                  whileHover={{ scale: 1.03 }}
                  whileTap={{ scale: 0.97 }}
                  onClick={handleCreateVideo}
                  disabled={rendering || !selectedTemplateId}
                  className="flex items-center space-x-1.5 sm:space-x-2 px-3 py-2 sm:px-6 sm:py-3 bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 disabled:from-amber-400 disabled:to-orange-400 text-white font-medium sm:font-semibold rounded-lg sm:rounded-xl shadow-md transition-all duration-200 text-xs sm:text-base"
                >
                  {rendering ? (
                    <>
                      <div className="animate-spin rounded-full h-4 w-4 sm:h-5 sm:w-5 border-2 border-white border-t-transparent"></div>
                      <span className="sm:hidden">...</span>
                      <span className="hidden sm:inline">Generiere...</span>
                    </>
                  ) : (
                    <>
                      <HiSparkles className="text-base sm:text-xl" />
                      <span className="sm:hidden">Video</span>
                      <span className="hidden sm:inline">Video erstellen</span>
                    </>
                  )}
                </motion.button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Fixed Bottom Counter Bar - For File Upload */}
        <AnimatePresence>
          {selectedFiles.length > 0 && selectedMediaIds.size === 0 && (
            <motion.div
              initial={{ opacity: 0, y: 100 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 100 }}
              transition={{ type: "spring", stiffness: 300, damping: 30 }}
              className="fixed bottom-[3rem] sm:bottom-[5.5rem] left-0 right-0 z-40 bg-gradient-to-t from-white via-white to-white/95 backdrop-blur-md border-t border-gray-200 shadow-lg px-3 py-3 sm:px-6 sm:py-4 mx-0 sm:mx-4 sm:rounded-2xl"
            >
              <div className="max-w-4xl mx-auto flex items-center justify-between gap-2 sm:gap-4">
                {/* File Counter */}
                <div className="flex items-center space-x-2 sm:space-x-3">
                  <div className="w-9 h-9 sm:w-12 sm:h-12 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-lg sm:rounded-xl flex items-center justify-center shadow-md">
                    <span className="text-white font-bold text-sm sm:text-xl">{selectedFiles.length}</span>
                  </div>
                  <div>
                    <p className="font-semibold text-gray-800 text-xs sm:text-base">
                      {selectedFiles.length} {selectedFiles.length === 1 ? "Datei" : "Dateien"}
                    </p>
                    <p className="text-gray-500 text-[10px] sm:text-sm">
                      Bereit zum Hochladen
                    </p>
                  </div>
                </div>

                {/* Upload Button */}
                <motion.button
                  whileHover={{ scale: 1.03 }}
                  whileTap={{ scale: 0.97 }}
                  onClick={handleUpload}
                  disabled={isUploading}
                  className="flex items-center space-x-1.5 sm:space-x-2 px-3 py-2 sm:px-6 sm:py-3 bg-gradient-to-r from-blue-500 to-indigo-500 hover:from-blue-600 hover:to-indigo-600 disabled:from-blue-400 disabled:to-indigo-400 text-white font-medium sm:font-semibold rounded-lg sm:rounded-xl shadow-md transition-all duration-200 text-xs sm:text-base"
                >
                  {isUploading ? (
                    <>
                      <div className="animate-spin rounded-full h-4 w-4 sm:h-5 sm:w-5 border-2 border-white border-t-transparent"></div>
                      <span className="sm:hidden">...</span>
                      <span className="hidden sm:inline">Lädt...</span>
                    </>
                  ) : (
                    <>
                      <HiUpload className="text-base sm:text-xl" />
                      <span className="sm:hidden">Upload</span>
                      <span className="hidden sm:inline">Hochladen</span>
                    </>
                  )}
                </motion.button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

function AlbumPage() {
  return (
    <Suspense
      fallback={
        <div className="w-full min-h-screen flex items-center justify-center">
          <div className="text-white text-xl">Loading...</div>
        </div>
      }
    >
      <AlbumPageContent />
    </Suspense>
  );
}

export default withLayout(AlbumPage);
