export type Template = {
  id: string;
  name: string;
  description: string;
  img: string;
  price: number;
  previewVideoUrl?: string; // Optional preview video URL for each template
  data?: any;
};

export const localTemplates: Template[] = [
  {
    id: "slideshow",
    name: "Standard",
    description: "Hochformat-Slideshow mit harten Schnitten, 3 Sekunden pro Foto und Vollbild-Darstellung. Unterstützt nur Bilder.",
    img: "/templates/template1.jpg",
    price: 69,
    previewVideoUrl: "/vidoes/Basic.mp4",
    data: {
      // Visual recipe is applied in lib/shotstackCinematicRecipes.ts
      timeline: { background: "#14110e", tracks: [] },
      output: { format: "mp4", resolution: "hd" },
    },
  },
  {
    id: "promo",
    name: "Premium",
    price: 99,
    description:
      "Dynamischer filmischer Schnitt mit kräftigen Übergängen und HD-Qualität. Ideal für bewegte Aufnahmen. Unterstützt nur Videos.",
    img: "/templates/template2.jpg",
    previewVideoUrl: "/vidoes/Classic.mp4",
    data: {
      timeline: { background: "#050505", tracks: [] },
      output: { format: "mp4", resolution: "hd" },
    },
  },
  {
    id: "textOverlay",
    name: "Deluxe",
    description: "Premium-Produktion in Full HD mit elegantem Hochzeitsbild am Anfang und Ende sowie gemischten Foto- & Video-Clips.",
    img: "/templates/template3.jpg",
    price: 129,
    previewVideoUrl: "/vidoes/Premium.mp4",
    data: {
      timeline: { background: "#0a0a0a", tracks: [] },
      output: { format: "mp4", resolution: "1080" },
    },
  },
  // Deluxe template - temporarily disabled for purchase
  // {
  //   id: "quote",
  //   name: "Deluxe",
  //   description: "Quote card with animated title and author text.",
  //   img: "/templates/template4.jpg",
  //   price: 149,
  //   previewVideoUrl: "/vidoes/Deluxe.mp4",
  //   data: {
  //     timeline: {
  //       background: "#222222",
  //       tracks: [
  //         {
  //           clips: [
  //             {
  //               asset: {
  //                 type: "title",
  //                 text: '"Creativity is intelligence having fun."',
  //                 style: "blockbuster",
  //                 size: "medium",
  //                 color: "#ffffff",
  //               },
  //               start: 0,
  //               length: 5,
  //               transition: { in: "fade", out: "fade" },
  //               position: "center",
  //               effect: "zoomIn",
  //             },
  //             {
  //               asset: {
  //                 type: "title",
  //                 text: "- Albert Einstein",
  //                 style: "minimal",
  //                 size: "small",
  //                 color: "#cccccc",
  //               },
  //               start: 3,
  //               length: 2,
  //               transition: { in: "fade", out: "fade" },
  //               position: "bottomRight",
  //             },
  //           ],
  //         },
  //       ],
  //     },
  //     output: { format: "mp4", resolution: "sd" },
  //   },
  // },
];
