"use client";

import { useState } from "react";
import MusicPicker, { JamendoTrack } from "../../components/MusicPicker";
import { useRouter } from "next/navigation";
import { HiArrowLeft } from "react-icons/hi";

export default function MusicPickerTestPage() {
  const router = useRouter();
  const [selectedTrack, setSelectedTrack] = useState<JamendoTrack | null>(null);

  const handleTrackSelect = (track: JamendoTrack) => {
    console.log("Selected track:", track);
    setSelectedTrack(track);
    alert(`Selected: ${track.name} by ${track.artist_name}`);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-pink-50 to-blue-50">
      {/* Header */}
      <div className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 py-4 flex items-center gap-4">
          <button
            onClick={() => router.back()}
            className="flex items-center gap-2 text-gray-600 hover:text-gray-900 transition-colors"
          >
            <HiArrowLeft className="text-2xl" />
            <span>Back</span>
          </button>
          <h1 className="text-2xl font-bold text-gray-800">
            🎵 Music Picker Test
          </h1>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-6xl mx-auto p-6">
        <div className="bg-white rounded-2xl shadow-lg p-6 mb-6">
          <h2 className="text-xl font-semibold text-gray-800 mb-4">
            Search for Music from Jamendo
          </h2>
          <p className="text-gray-600 mb-4">
            Search for royalty-free music tracks from Jamendo&apos;s library. 
            You can preview tracks and select one for your video.
          </p>

          {selectedTrack && (
            <div className="bg-green-50 border border-green-200 rounded-lg p-4 mb-4">
              <h3 className="font-semibold text-green-800 mb-2">
                ✅ Currently Selected Track:
              </h3>
              <div className="flex items-center gap-3">
                <img 
                  src={selectedTrack.image} 
                  alt="" 
                  width={50} 
                  height={50} 
                  className="rounded"
                />
                <div>
                  <div className="font-medium text-gray-800">
                    {selectedTrack.name}
                  </div>
                  <div className="text-sm text-gray-600">
                    {selectedTrack.artist_name}
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        <div className="bg-white rounded-2xl shadow-lg p-6">
          <MusicPicker onPick={handleTrackSelect} />
        </div>

        {/* Instructions */}
        <div className="mt-6 bg-blue-50 border border-blue-200 rounded-lg p-4">
          <h3 className="font-semibold text-blue-800 mb-2">
            💡 How to use:
          </h3>
          <ul className="text-sm text-blue-700 space-y-1 list-disc list-inside">
            <li>Type a search term (genre, mood, artist, etc.)</li>
            <li>Preview tracks by clicking the audio player</li>
            <li>Click &quot;Use this track&quot; to select a track</li>
            <li>The selected track will be displayed above</li>
          </ul>
        </div>

        {/* Environment Check */}
        <div className="mt-6 bg-yellow-50 border border-yellow-200 rounded-lg p-4">
          <h3 className="font-semibold text-yellow-800 mb-2">
            ⚙️ Configuration Status:
          </h3>
          <p className="text-sm text-yellow-700">
            Jamendo Client ID: {" "}
            {process.env.NEXT_PUBLIC_JAMENDO_CLIENT_ID 
              ? "✅ Configured" 
              : "❌ Not configured - Please add NEXT_PUBLIC_JAMENDO_CLIENT_ID to your .env file"}
          </p>
        </div>
      </div>
    </div>
  );
}

