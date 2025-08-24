"use client";
import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { HiArrowLeft, HiPlay, HiDownload, HiShare, HiHeart, HiClock, HiUser, HiVideoCamera } from "react-icons/hi";
import { withLayout } from "../../components/withLayout";

interface VideoData {
  _id: string;
  fileURL: string;
  fileName: string;
  uploadedByUserId: { email: string };
  createdAt: string;
}

const VideosGallery = () => {
  const [videos, setVideos] = useState<VideoData[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedVideo, setSelectedVideo] = useState<VideoData | null>(null);
  const [filter, setFilter] = useState<'all' | 'recent' | 'favorites'>('all');
  const router = useRouter();

  useEffect(() => {
    const fetchVideos = async () => {
      try {
        setLoading(true);
        const res = await fetch("/api/get-videos");
        const data = await res.json();
        if (data.success) {
          setVideos(data.videos);
        } else {
          console.log("Failed to fetch videos");
        }
      } catch (err) {
        console.error("Error fetching videos:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchVideos();
  }, []);

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('de-DE', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric'
    });
  };

  const filteredVideos = videos.filter(video => {
    if (filter === 'recent') {
      const videoDate = new Date(video.createdAt);
      const weekAgo = new Date();
      weekAgo.setDate(weekAgo.getDate() - 7);
      return videoDate > weekAgo;
    }
    return true;
  });

  return (
    <div className="w-full min-h-screen relative overflow-hidden">
      {/* Background Image with Overlay */}
      <div 
        className="absolute inset-0 bg-cover bg-center bg-no-repeat"
        style={{ backgroundImage: "url('/home_3.png')" }}
      />
      
      {/* Gradient Overlay */}
      <div className="absolute inset-0 bg-gradient-to-b from-black/50 via-black/30 to-black/60" />
      
      {/* Content */}
      <div className="relative z-10 w-full min-h-screen p-4 sm:p-6">
        {/* Header Section */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="text-center mb-8"
        >
          <h1 className="text-3xl sm:text-4xl font-poiret font-bold text-white drop-shadow-2xl" style={{ fontFamily: "'Poiret One', cursive" }}>
            Video Galerie
          </h1>
        </motion.div>

        {/* Filter Tabs */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.1 }}
          className="flex justify-center mb-8"
        >
          <div className="bg-white/10 backdrop-blur-sm rounded-2xl p-1 border border-white/20">
            {['all', 'recent', 'favorites'].map((tab) => (
              <button
                key={tab}
                onClick={() => setFilter(tab as any)}
                className={`px-6 py-2 rounded-xl text-sm font-medium transition-all duration-200 ${
                  filter === tab
                    ? 'bg-white/20 text-white shadow-lg'
                    : 'text-white/70 hover:text-white hover:bg-white/10'
                }`}
              >
                {tab === 'all' ? 'Alle' : tab === 'recent' ? 'Neu' : 'Favoriten'}
              </button>
            ))}
          </div>
        </motion.div>

        {/* Stats Section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8 max-w-4xl mx-auto"
        >
          <div className="bg-white/10 backdrop-blur-sm rounded-2xl p-6 text-center border border-white/20">
            <HiVideoCamera className="text-3xl text-amber-400 mx-auto mb-3" />
            <div className="text-2xl font-bold text-white">{videos.length}</div>
            <div className="text-white/70 text-sm">Videos</div>
          </div>
          <div className="bg-white/10 backdrop-blur-sm rounded-2xl p-6 text-center border border-white/20">
            <HiUser className="text-3xl text-amber-400 mx-auto mb-3" />
            <div className="text-2xl font-bold text-white">
              {new Set(videos.map(v => v.uploadedByUserId?.email)).size}
            </div>
            <div className="text-white/70 text-sm">Uploader</div>
          </div>
          <div className="bg-white/10 backdrop-blur-sm rounded-2xl p-6 text-center border border-white/20">
            <HiClock className="text-3xl text-amber-400 mx-auto mb-3" />
            <div className="text-2xl font-bold text-white">
              {videos.filter(v => {
                const videoDate = new Date(v.createdAt);
                const weekAgo = new Date();
                weekAgo.setDate(weekAgo.getDate() - 7);
                return videoDate > weekAgo;
              }).length}
            </div>
            <div className="text-white/70 text-sm">Diese Woche</div>
          </div>
        </motion.div>

        {/* Videos Grid */}
        {loading ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-center text-white/70"
          >
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-white mx-auto"></div>
            <p className="mt-4">Lade Videos...</p>
          </motion.div>
        ) : filteredVideos.length === 0 ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-center text-white/70 py-12"
          >
            <HiVideoCamera className="text-6xl mx-auto mb-4 opacity-50" />
            <p className="text-xl">Keine Videos gefunden</p>
            <p className="text-sm mt-2">Lade dein erstes Video hoch!</p>
          </motion.div>
        ) : (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.3 }}
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 max-w-7xl mx-auto"
          >
            {filteredVideos.map((video, index) => (
              <motion.div
                key={video._id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.4 + index * 0.1 }}
                whileHover={{ scale: 1.02, y: -5 }}
                className="bg-white/10 backdrop-blur-sm rounded-2xl overflow-hidden border border-white/20 hover:border-white/40 transition-all duration-300 group cursor-pointer"
                onClick={() => setSelectedVideo(video)}
              >
                {/* Video Thumbnail */}
                <div className="relative h-48 bg-gray-800 overflow-hidden">
                  <video
                    src={video.fileURL}
                    className="w-full h-full object-cover"
                    muted
                    onMouseEnter={(e) => (e.target as HTMLVideoElement).play()}
                    onMouseLeave={(e) => (e.target as HTMLVideoElement).pause()}
                  />
                  <div className="absolute inset-0 bg-black/30 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                    <HiPlay className="text-4xl text-white" />
                  </div>
                </div>
                
                {/* Video Info */}
                <div className="p-4">
                  <h3 className="text-lg font-semibold text-white mb-2 line-clamp-2">
                    {video.fileName}
                  </h3>
                  <div className="flex items-center justify-between text-sm text-white/70 mb-3">
                    <div className="flex items-center space-x-1">
                      <HiUser className="text-xs" />
                      <span className="truncate max-w-24">
                        {video.uploadedByUserId?.email?.split('@')[0]}
                      </span>
                    </div>
                    <div className="flex items-center space-x-1">
                      <HiClock className="text-xs" />
                      <span>{formatDate(video.createdAt)}</span>
                    </div>
                  </div>
                  
                  {/* Action Buttons */}
                  <div className="flex space-x-2">
                    <motion.button
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      onClick={(e) => {
                        e.stopPropagation();
                        setSelectedVideo(video);
                      }}
                      className="flex-1 bg-amber-500 hover:bg-amber-600 text-white py-2 px-3 rounded-lg text-sm font-medium transition-colors duration-200 flex items-center justify-center space-x-1"
                    >
                      <HiPlay className="text-xs" />
                      <span>Abspielen</span>
                    </motion.button>
                    <motion.button
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      onClick={(e) => e.stopPropagation()}
                      className="bg-white/20 hover:bg-white/30 text-white p-2 rounded-lg transition-colors duration-200"
                    >
                      <HiDownload className="text-xs" />
                    </motion.button>
                  </div>
                </div>
              </motion.div>
            ))}
          </motion.div>
        )}
      </div>

      {/* Video Modal */}
      <AnimatePresence>
        {selectedVideo && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4"
            onClick={() => setSelectedVideo(null)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="bg-white rounded-2xl shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-hidden"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="p-6">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-xl font-bold text-gray-800">
                    {selectedVideo.fileName}
                  </h3>
                  <motion.button
                    whileHover={{ scale: 1.1 }}
                    whileTap={{ scale: 0.9 }}
                    onClick={() => setSelectedVideo(null)}
                    className="text-gray-500 hover:text-gray-700 text-2xl"
                  >
                    ×
                  </motion.button>
                </div>
                
                <video
                  src={selectedVideo.fileURL}
                  controls
                  className="w-full rounded-lg mb-4"
                  autoPlay
                />
                
                <div className="flex items-center justify-between text-sm text-gray-600">
                  <span>Uploaded by: {selectedVideo.uploadedByUserId?.email}</span>
                  <span>{formatDate(selectedVideo.createdAt)}</span>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default withLayout(VideosGallery);
