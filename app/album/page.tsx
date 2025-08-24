"use client";
import { useRouter } from "next/navigation";
import { withLayout } from "../../components/withLayout";
import { motion } from "framer-motion";
import { HiPhotograph, HiUpload, HiSparkles, HiHeart, HiEye } from "react-icons/hi";

function AlbumPage() {
  const router = useRouter();

  const handleNavigate = () => {
    router.push("/template");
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
      
      {/* Content */}
      <div className="relative z-10 w-full min-h-screen flex flex-col items-center justify-center px-6 py-20">
        {/* Main Heading */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="text-center mb-8"
        >
          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-poiret font-bold text-white mb-6 drop-shadow-2xl" style={{ fontFamily: "'Poiret One', cursive" }}>
            Euer Hochzeitsalbum
          </h1>
          <p className="text-lg sm:text-xl lg:text-2xl text-white/90 max-w-4xl mx-auto leading-relaxed drop-shadow-lg mb-8">
            Spart euch den Fotografen – eure Gäste halten die schönsten Momente fest, 
            per QR Code vereint in einer einzigartigen Erinnerung und ein unvergessliches Videoclip
          </p>
          
          {/* CTA Button - Now prominently placed */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.3 }}
            className="text-center mb-8"
          >
            <motion.button
              onClick={handleNavigate}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className="group bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-white font-semibold text-xl px-12 py-5 rounded-2xl transition-all duration-300 shadow-lg hover:shadow-2xl flex items-center space-x-4 mx-auto"
            >
              <HiUpload className="text-2xl group-hover:rotate-12 transition-transform duration-300" />
              <span>Jetzt hochladen</span>
              <HiEye className="text-2xl group-hover:scale-110 transition-transform duration-300" />
            </motion.button>
            
            <p className="text-white/70 text-sm mt-4 max-w-md mx-auto">
              Erstellt euer persönliches Hochzeitsalbum mit Fotos von allen Gästen
            </p>
          </motion.div>
        </motion.div>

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
      </div>
    </div>
  );
}

export default withLayout(AlbumPage);
