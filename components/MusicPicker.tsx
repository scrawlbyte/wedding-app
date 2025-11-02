"use client";

import React, { useEffect, useMemo, useState } from "react";

const JAMENDO_BASE = "https://api.jamendo.com/v3.0/tracks";

/** ---------- Jamendo Types ---------- */
type JamendoTrack = {
  id: string;
  name: string;
  artist_name: string;
  duration: number;
  image: string;
  audio: string;
  audiodownload: string;
  audiodownload_allowed: boolean;
  license_ccurl?: string;
};

type Collection = {
  key: string;
  label: string;
  icon: string;
  query: Partial<{
    search: string;
    tags: string;
    vocalinstrumental: "vocal" | "instrumental";
    min_duration: string;
    max_duration: string;
    order: "popularity_total" | "downloads_total" | "relevance";
  }>;
};

/** ---------- Config ---------- */
const FEATURED_COLLECTIONS: Collection[] = [
  { key: "romantic", label: "Romantic", icon: "💕", query: { search: "romantic love wedding", order: "popularity_total" } },
  { key: "cinematic", label: "Cinematic", icon: "🎬", query: { search: "cinematic orchestral", order: "popularity_total" } },
  { key: "upbeat", label: "Upbeat", icon: "🎉", query: { search: "upbeat party celebration", order: "popularity_total" } },
  { key: "acoustic", label: "Acoustic", icon: "🎸", query: { search: "acoustic guitar folk", order: "popularity_total" } },
  { key: "piano", label: "Piano", icon: "🎹", query: { search: "piano classical", order: "popularity_total" } },
  { key: "instrumental", label: "Instrumental", icon: "🎵", query: { vocalinstrumental: "instrumental", order: "popularity_total" } },
];

function buildJamendoUrl(params: Record<string, string | undefined>) {
  const clientId = process.env.NEXT_PUBLIC_JAMENDO_CLIENT_ID;
  if (!clientId) {
    console.error("NEXT_PUBLIC_JAMENDO_CLIENT_ID is not configured");
    return "";
  }

  const p = new URLSearchParams({
    client_id: clientId,
    format: "json",
    limit: params.limit ?? "10",
    include: "licenses",
    audioformat: "mp32",
  });

  // Add all other parameters
  Object.entries(params).forEach(([k, v]) => {
    if (v && k !== "limit") {
      p.set(k, v);
    }
  });

  const url = `${JAMENDO_BASE}/?${p.toString()}`;
  console.log("Jamendo API URL:", url); // Debug log
  return url;
}

/** ---------- Track List Component ---------- */
function TrackList({
  rows,
  onPick,
  loading,
}: {
  rows: JamendoTrack[];
  onPick: (track: JamendoTrack) => void;
  loading?: boolean;
}) {
  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-amber-500"></div>
      </div>
    );
  }

  if (!rows.length) {
    return (
      <div className="text-center text-gray-500 py-12">
        <p className="text-lg">No tracks found.</p>
        <p className="text-sm mt-2">Try a different search term or collection.</p>
      </div>
    );
  }

  return (
    <ul className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
      {rows.map((t) => (
        <li key={t.id} className="border border-amber-100 rounded-2xl p-4 bg-white shadow-sm hover:shadow-md transition-shadow">
          <div className="flex gap-3 mb-3">
            <img src={t.image} alt="" className="w-16 h-16 rounded-lg object-cover flex-shrink-0" />
            <div className="flex-1 min-w-0">
              <div className="font-semibold text-gray-800 leading-tight truncate">{t.name}</div>
              <div className="text-sm text-gray-600 truncate">{t.artist_name}</div>
            </div>
          </div>

          <audio src={t.audio} controls preload="none" className="w-full mb-3" />

          <div className="flex items-center justify-between gap-2">
            <div/>
            <button
              className="px-4 py-2 rounded-lg bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-white text-sm font-medium disabled:opacity-50 disabled:cursor-not-allowed transition-all"
              onClick={() => onPick(t)}
              disabled={!t.audio && !t.audiodownload}
              title={
                t.audiodownload_allowed
                  ? "Select this track"
                  : "Streaming URL only; confirm license before use"
              }
            >
              Use Track
            </button>
          </div>
        </li>
      ))}
    </ul>
  );
}

/** ---------- Featured Browser ---------- */
function FeaturedBrowser({
  onPick,
}: {
  onPick: (track: JamendoTrack) => void;
}) {
  const [activeKey, setActiveKey] = useState(FEATURED_COLLECTIONS[0].key);
  const [rows, setRows] = useState<JamendoTrack[]>([]);
  const [loading, setLoading] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [offset, setOffset] = useState(0);
  const [hasMore, setHasMore] = useState(true);

  const active = FEATURED_COLLECTIONS.find((c) => c.key === activeKey)!;

  const fetchTracks = async (currentOffset: number, append: boolean = false) => {
    if (append) {
      setLoadingMore(true);
    } else {
      setLoading(true);
    }

    try {
      const url = buildJamendoUrl({
        limit: "10",
        offset: currentOffset.toString(),
        search: active.query.search,
        tags: active.query.tags,
        vocalinstrumental: active.query.vocalinstrumental,
        order: active.query.order,
        ...(active.query.min_duration ? { min_duration: active.query.min_duration } : {}),
        ...(active.query.max_duration ? { max_duration: active.query.max_duration } : {}),
      });

      if (!url) {
        if (append) {
          setHasMore(false);
        } else {
          setRows([]);
        }
        return;
      }

      const r = await fetch(url);
      const j = await r.json();
      const newResults = j.results || [];

      if (append) {
        setRows((prev) => [...prev, ...newResults]);
      } else {
        setRows(newResults);
      }

      // Check if there are more results
      setHasMore(newResults.length === 10);
    } catch (e) {
      console.error("Error fetching tracks:", e);
      if (!append) setRows([]);
    } finally {
      setLoading(false);
      setLoadingMore(false);
    }
  };

  useEffect(() => {
    // Reset when collection changes
    setRows([]);
    setOffset(0);
    setHasMore(true);
    fetchTracks(0, false);
  }, [activeKey, active.query]);

  const handleLoadMore = () => {
    const newOffset = offset + 10;
    setOffset(newOffset);
    fetchTracks(newOffset, true);
  };

  return (
    <div className="flex flex-col gap-6">
      {/* Collection Buttons */}
      <div className="flex flex-wrap gap-2">
        {FEATURED_COLLECTIONS.map((c) => (
          <button
            key={c.key}
            className={`px-4 py-2 rounded-full border-2 font-medium transition-all ${activeKey === c.key
              ? "bg-gradient-to-r from-amber-500 to-orange-500 text-white border-amber-500"
              : "bg-white text-gray-700 border-amber-200 hover:border-amber-400 hover:bg-amber-50"
              }`}
            onClick={() => setActiveKey(c.key)}
          >
            <span className="mr-1">{c.icon}</span>
            {c.label}
          </button>
        ))}
      </div>

      {/* Track List */}
      <TrackList rows={rows} onPick={onPick} loading={loading} />

      {/* Load More Button */}
      {!loading && rows.length > 0 && hasMore && (
        <div className="flex justify-center">
          <button
            onClick={handleLoadMore}
            disabled={loadingMore}
            className="px-6 py-3 rounded-full bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-white font-semibold shadow-lg hover:shadow-xl transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
          >
            {loadingMore ? (
              <>
                <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                Loading...
              </>
            ) : (
              <span>Load More</span>
            )}
          </button>
        </div>
      )}
    </div>
  );
}

/** ---------- Search Browser ---------- */
function SearchBrowser({
  onPick,
}: {
  onPick: (track: JamendoTrack) => void;
}) {
  const [q, setQ] = useState("");
  const [rows, setRows] = useState<JamendoTrack[]>([]);
  const [loading, setLoading] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [offset, setOffset] = useState(0);
  const [hasMore, setHasMore] = useState(true);

  const fetchTracks = async (query: string, currentOffset: number, append: boolean = false) => {
    if (!query) {
      setRows([]);
      return;
    }

    if (append) {
      setLoadingMore(true);
    } else {
      setLoading(true);
    }

    try {
      const url = buildJamendoUrl({
        limit: "10",
        offset: currentOffset.toString(),
        search: query,
      });

      if (!url) {
        if (append) {
          setHasMore(false);
        } else {
          setRows([]);
        }
        return;
      }

      const r = await fetch(url);
      const j = await r.json();
      const newResults = j.results || [];

      if (append) {
        setRows((prev) => [...prev, ...newResults]);
      } else {
        setRows(newResults);
      }

      // Check if there are more results
      setHasMore(newResults.length === 10);
    } catch (e) {
      console.error("Error searching tracks:", e);
      if (!append) setRows([]);
    } finally {
      setLoading(false);
      setLoadingMore(false);
    }
  };

  useEffect(() => {
    // Reset when query changes
    setOffset(0);
    setHasMore(true);

    // Debounce search
    const timer = setTimeout(() => {
      fetchTracks(q, 0, false);
    }, 500);

    return () => clearTimeout(timer);
  }, [q]);

  const handleLoadMore = () => {
    const newOffset = offset + 10;
    setOffset(newOffset);
    fetchTracks(q, newOffset, true);
  };

  return (
    <div className="flex flex-col gap-6">
      {/* Search Input */}
      <div className="flex gap-2">
        <input
          className="border-2 border-amber-200 focus:border-amber-400 focus:ring-2 focus:ring-amber-200 rounded-xl px-4 py-3 w-full text-gray-800 outline-none transition-all"
          placeholder='Search tracks, genres, moods… (e.g. "romantic", "acoustic", "uplifting")'
          value={q}
          onChange={(e) => setQ(e.target.value)}
        />
      </div>

      {/* Track List */}
      <TrackList rows={rows} onPick={onPick} loading={loading} />

      {/* Load More Button */}
      {!loading && rows.length > 0 && hasMore && (
        <div className="flex justify-center">
          <button
            onClick={handleLoadMore}
            disabled={loadingMore}
            className="px-6 py-3 rounded-full bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-white font-semibold shadow-lg hover:shadow-xl transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
          >
            {loadingMore ? (
              <>
                <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                Loading...
              </>
            ) : (
              <span>Load More</span>
            )}
          </button>
        </div>
      )}
    </div>
  );
}

/** ---------- Main Music Picker Component ---------- */
export default function MusicPicker({
  onPick,
  defaultTab = "featured",
}: {
  onPick: (track: JamendoTrack) => void;
  defaultTab?: "featured" | "search";
}) {
  const [tab, setTab] = useState<"featured" | "search">(defaultTab);

  return (
    <div className="flex flex-col gap-6">
      {/* Tab Buttons */}
      <div className="flex gap-3 border-b-2 border-amber-100 pb-2">
        <button
          className={`px-6 py-3 rounded-t-xl font-semibold transition-all ${tab === "featured"
            ? "bg-gradient-to-r from-amber-500 to-orange-500 text-white shadow-md"
            : "bg-amber-50 text-gray-700 hover:bg-amber-100"
            }`}
          onClick={() => setTab("featured")}
        >
          🎵 Featured Collections
        </button>
        <button
          className={`px-6 py-3 rounded-t-xl font-semibold transition-all ${tab === "search"
            ? "bg-gradient-to-r from-amber-500 to-orange-500 text-white shadow-md"
            : "bg-amber-50 text-gray-700 hover:bg-amber-100"
            }`}
          onClick={() => setTab("search")}
        >
          🔍 Search
        </button>
      </div>

      {/* Content */}
      {tab === "featured" ? (
        <FeaturedBrowser onPick={onPick} />
      ) : (
        <SearchBrowser onPick={onPick} />
      )}
    </div>
  );
}

export type { JamendoTrack };

