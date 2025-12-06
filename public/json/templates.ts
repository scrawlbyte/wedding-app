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
    name: "Slideshow Template",
    description: "A dynamic image slideshow with zoom and fade transitions.",
    img: "/templates/template1.jpg",
    price: 34.99,
    previewVideoUrl: "https://shotstack-api-stage-output.s3-ap-southeast-2.amazonaws.com/4hty2yev9s/6ccc79a8-5f8c-48a5-9835-65d491002339.mp4",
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
                transition: { in: "fade", out: "fade" },
                effect: "zoomIn",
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
    name: "Promo Template",
    price: 44.99,
    description:
      "Promo-style template with sliding images and smooth transitions.",
    img: "/templates/template2.jpg",
    previewVideoUrl: "https://shotstack-api-stage-output.s3-ap-southeast-2.amazonaws.com/4hty2yev9s/151b1840-b9f5-475b-9161-b6afef581716.mp4",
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
                transition: { in: "slideLeft", out: "slideRight" },
                effect: "slideRight",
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
    name: "Text Overlay Template",
    description: "Image slideshow with an animated text title overlay.",
    img: "/templates/template3.jpg",
    price: 54.99,
    previewVideoUrl: "https://shotstack-api-stage-output.s3-ap-southeast-2.amazonaws.com/4hty2yev9s/8153fae1-7b55-4e29-b558-903fd661736b.mp4",
    data: {
      timeline: {
        background: "#111111",
        tracks: [
          {
            clips: [
              {
                asset: {
                  type: "title",
                  text: "Your Title Here",
                  style: "minimal",
                  size: "large",
                  color: "#ffffff",
                },
                start: 0,
                length: 5,
                transition: { in: "fade", out: "fade" },
                effect: "zoomIn",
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
    id: "quote",
    name: "Quote Template",
    description: "Quote card with animated title and author text.",
    img: "/templates/template4.jpg",
    price: 64.99,
    previewVideoUrl: "https://shotstack-api-stage-output.s3-ap-southeast-2.amazonaws.com/4hty2yev9s/39107d6d-feb1-4643-9893-30bf39400d21.mp4",
    data: {
      timeline: {
        background: "#222222",
        tracks: [
          {
            clips: [
              {
                asset: {
                  type: "title",
                  text: '"Creativity is intelligence having fun."',
                  style: "blockbuster",
                  size: "medium",
                  color: "#ffffff",
                },
                start: 0,
                length: 5,
                transition: { in: "fade", out: "fade" },
                position: "center",
                effect: "zoomIn",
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
                transition: { in: "fade", out: "fade" },
                position: "bottomRight",
              },
            ],
          },
        ],
      },
      output: { format: "mp4", resolution: "sd" },
    },
  },
];
