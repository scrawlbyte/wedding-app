import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { HiPlay, HiHeart, HiStar, HiEye, HiCheckCircle } from "react-icons/hi";

type Template = {
  id: string;
  name: string;
  description: string;
  img: string;
  data?: any; // Include the timeline data for video rendering
};

export default function TemplatePicker({
  onSelect,
}: {
  onSelect: (templateId: string) => void;
}) {
  const [templates, setTemplates] = useState<Template[]>([]);
  const [selected, setSelected] = useState<string>("");
  const [hoveredTemplate, setHoveredTemplate] = useState<string | null>(null);

  useEffect(() => {
    // Use the existing templates structure but with local images
    const localTemplates: Template[] = [
      {
        id: "slideshow",
        name: "Slideshow Template",
        description: "A basic image slideshow with zoom and fade transitions.",
        img: "/templates/template_1.jpg",
        data: {
          timeline: {
            background: "#000000",
            tracks: [
              [
                {
                  asset: {
                    type: "image",
                    src: "/templates/template_1.jpg",
                  },
                  start: 0,
                  length: 3,
                  transition: {
                    in: "fade",
                    out: "fade",
                  },
                  effect: "zoomIn",
                  position: "center",
                  scale: 1,
                },
              ],
            ],
          },
          output: {
            format: "mp4",
            resolution: "sd",
          },
        }
      },
      {
        id: "promo", 
        name: "Promo Template",
        description: "Promo-style template with slide effect.",
        img: "/templates/template_2.jpg",
        data: {
          timeline: {
            background: "#ffffff",
            tracks: [
              [
                {
                  asset: {
                    type: "image",
                    src: "/templates/template_2.jpg",
                  },
                  start: 0,
                  length: 4,
                  effect: "slideRight",
                },
              ],
            ],
          },
          output: {
            format: "mp4",
            resolution: "sd",
          },
        }
      },
      {
        id: "textOverlay",
        name: "Text Overlay Template",
        description: "Image with a text title overlay.",
        img: "/templates/template_3.jpg",
        data: {
          timeline: {
            background: "#111111",
            tracks: [
              [
                {
                  asset: {
                    type: "image",
                    src: "/templates/template_3.jpg",
                  },
                  start: 0,
                  length: 5,
                  effect: "zoomIn",
                },
              ],
              [
                {
                  asset: {
                    type: "title",
                    text: "Your Title Here",
                    style: "minimal",
                    size: "large",
                    color: "#ffffff",
                    background: "transparent",
                  },
                  start: 1,
                  length: 3,
                  position: "center",
                },
              ],
            ],
          },
          output: {
            format: "mp4",
            resolution: "sd",
          },
        }
      },
      {
        id: "quote",
        name: "Quote Template",
        description: "Quote card with title and author.",
        img: "/templates/template_4.jpg",
        data: {
          timeline: {
            background: "#222222",
            tracks: [
              [
                {
                  asset: {
                    type: "title",
                    text: "\"Creativity is intelligence having fun.\"",
                    style: "blockbuster",
                    size: "medium",
                    color: "#ffffff",
                    background: "transparent",
                  },
                  start: 0,
                  length: 5,
                  position: "center",
                },
                {
                  asset: {
                    type: "title",
                    text: "- Albert Einstein",
                    style: "minimal",
                    size: "small",
                    color: "#cccccc",
                  },
                  start: 3,
                  length: 2,
                  position: "bottomRight",
                },
              ],
            ],
          },
          output: {
            format: "mp4",
            resolution: "sd",
          },
        }
      }
    ];

    // Shuffle templates for random display
    const shuffledTemplates = localTemplates.sort(() => Math.random() - 0.5);
    setTemplates(shuffledTemplates);
  }, []);

  const handleTemplateSelect = (templateId: string) => {
    setSelected(templateId);
    onSelect(templateId);
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="text-center mb-8">
        <h2 className="text-2xl sm:text-3xl font-bold text-gray-800 mb-3">
          Wählt euer perfektes Template
        </h2>
        <p className="text-gray-600 max-w-2xl mx-auto">
          Jedes Template wurde sorgfältig gestaltet, um eure Hochzeitserinnerungen perfekt zu präsentieren
        </p>
      </div>

      {/* Templates Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {templates.map((template, index) => (
          <motion.div
            key={template.id}
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: index * 0.1 }}
            whileHover={{ scale: 1.02, y: -5 }}
            className={`relative group cursor-pointer transition-all duration-300 ${
              selected === template.id ? 'ring-4 ring-amber-500 ring-offset-4' : ''
            }`}
            onMouseEnter={() => setHoveredTemplate(template.id)}
            onMouseLeave={() => setHoveredTemplate(null)}
          >
            {/* Template Card */}
            <div className="bg-white rounded-2xl overflow-hidden shadow-lg hover:shadow-2xl transition-all duration-300 border border-gray-200">
              {/* Image Section */}
              <div className="relative h-64 overflow-hidden">
                <img
                  src={template.img}
                  alt={template.name}
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                />
                
                {/* Overlay */}
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                
                {/* Hover Actions */}
                <AnimatePresence>
                  {hoveredTemplate === template.id && (
                    <motion.div
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: 20 }}
                      className="absolute inset-0 flex items-center justify-center space-x-4"
                    >
                      <motion.button
                        whileHover={{ scale: 1.1 }}
                        whileTap={{ scale: 0.9 }}
                        onClick={(e) => {
                          e.stopPropagation();
                          handleTemplateSelect(template.id);
                        }}
                        className="bg-amber-500 hover:bg-amber-600 text-white px-6 py-3 rounded-full font-semibold flex items-center space-x-2 transition-colors duration-200"
                      >
                        <HiPlay className="text-lg" />
                        <span>Auswählen</span>
                      </motion.button>
                      
                      <motion.button
                        whileHover={{ scale: 1.1 }}
                        whileTap={{ scale: 0.9 }}
                        className="bg-white/20 backdrop-blur-sm text-white px-4 py-3 rounded-full hover:bg-white/30 transition-colors duration-200"
                      >
                        <HiEye className="text-lg" />
                      </motion.button>
                    </motion.div>
                  )}
                </AnimatePresence>

                {/* Selection Indicator */}
                {selected === template.id && (
                  <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    className="absolute top-4 right-4 bg-green-500 text-white p-2 rounded-full shadow-lg"
                  >
                    <HiCheckCircle className="text-xl" />
                  </motion.div>
                )}

                {/* Template Style Badge */}
                <div className="absolute top-4 left-4">
                  <span className="bg-amber-500/90 backdrop-blur-sm text-white px-3 py-1 rounded-full text-xs font-medium">
                    {template.id}
                  </span>
                </div>
              </div>

              {/* Content Section */}
              <div className="p-6">
                <div className="flex items-start justify-between mb-3">
                  <h3 className="text-xl font-bold text-gray-800 group-hover:text-amber-600 transition-colors duration-200">
                    {template.name}
                  </h3>
                  <div className="flex items-center space-x-1 text-amber-500">
                    <HiStar className="text-sm" />
                    <HiStar className="text-sm" />
                    <HiStar className="text-sm" />
                    <HiStar className="text-sm" />
                    <HiStar className="text-sm" />
                  </div>
                </div>
                
                <p className="text-gray-600 text-sm mb-4 leading-relaxed">
                  {template.description}
                </p>
                
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-4 text-sm text-gray-500">
                    <div className="flex items-center space-x-1">
                      <HiPlay className="text-xs" />
                      <span>Video Template</span>
                    </div>
                    <div className="flex items-center space-x-1">
                      <HiHeart className="text-xs" />
                      <span>4.9/5</span>
                    </div>
                  </div>
                  
                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => handleTemplateSelect(template.id)}
                    className={`px-6 py-2 rounded-lg font-medium transition-all duration-200 ${
                      selected === template.id
                        ? 'bg-green-500 text-white shadow-lg'
                        : 'bg-amber-500 hover:bg-amber-600 text-white hover:shadow-lg'
                    }`}
                  >
                    {selected === template.id ? 'Ausgewählt' : 'Auswählen'}
                  </motion.button>
                </div>
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Selection Summary */}
      {selected && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center p-6 bg-gradient-to-r from-amber-50 to-orange-50 rounded-2xl border border-amber-200"
        >
          <h3 className="text-lg font-semibold text-gray-800 mb-2">
            Template ausgewählt!
          </h3>
          <p className="text-gray-600 mb-4">
            Klicke auf "Weiter" um mit der Bestellung fortzufahren
          </p>
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            className="bg-gradient-to-r from-amber-500 to-orange-500 text-white px-8 py-3 rounded-xl font-semibold shadow-lg hover:shadow-xl transition-all duration-200"
          >
            Weiter zur Bestellung
          </motion.button>
        </motion.div>
      )}
    </div>
  );
}
