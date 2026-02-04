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
    description: "Elegante Foto-Slideshow mit sanften Übergängen. Perfekt für Ihre schönsten Hochzeitsmomente. Unterstützt nur Bilder.",
    img: "/templates/template1.jpg",
    price: 69,
    previewVideoUrl: "/vidoes/Basic.mp4",
    data: {
      timeline: {
        background: "#000000",
        tracks: [
          {
            clips: [
              {
                asset: {
                  type: "image",
                },
                start: 0,
                length: 3,
                position: "center",
                scale: 1,
              },
            ],
          },
        ],
      },
      output: { format: "mp4", resolution: "sd" },
    },
  },
  {
    id: "promo",
    name: "Premium",
    price: 99,
    description:
      "Modernes Video-Template im cinematischen Stil. Ideal für bewegte Aufnahmen Ihrer Hochzeit. Unterstützt nur Videos.",
    img: "/templates/template2.jpg",
    previewVideoUrl: "/vidoes/Classic.mp4",
    data: {
      timeline: {
        background: "#ffffff",
        tracks: [
          {
            clips: [
              {
                asset: {
                  type: "image",
                },
                start: 0,
                length: 4,
                position: "center",
                scale: 1,
              },
            ],
          },
        ],
      },
      output: { format: "mp4", resolution: "sd" },
    },
  },
  {
    id: "textOverlay",
    name: "Deluxe",
    description: "Unser bestes Template! Professionelle Produktion mit cinematischen Effekten. Kombinieren Sie Fotos & Videos für ein einzigartiges Hochzeitsvideo.",
    img: "/templates/template3.jpg",
    price: 129,
    previewVideoUrl: "/vidoes/Premium.mp4",
    data: {
      timeline: {
        background: "#111111",
        tracks: [
          {
            clips: [
              {
                asset: {
                  type: "image",
                },
                start: 0,
                length: 4,
                position: "center",
                scale: 1,
              },
            ],
          },
        ],
      },
      output: { format: "mp4", resolution: "sd" },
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
