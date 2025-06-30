const templates = {
  slideshow: {
    id: "slideshow",
    name: "Slideshow Template",
    description: "A basic image slideshow with zoom and fade transitions.",
    img: "https://cdn.shotstack.io/examples/image.jpg", // 👈 Add this
    data: {
      timeline: {
        background: "#000000",
        tracks: [
          [
            {
              asset: {
                type: "image",
                src: "https://cdn.shotstack.io/examples/image.jpg",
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
    },
  },
  promo: {
    id: "promo",
    name: "Promo Template",
    description: "Promo-style template with slide effect.",
    img: "https://cdn.shotstack.io/examples/promo.jpg",
    data: {
      timeline: {
        background: "#ffffff",
        tracks: [
          [
            {
              asset: {
                type: "image",
                src: "https://cdn.shotstack.io/examples/promo.jpg",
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
    },
  },
  textOverlay: {
    id: "textOverlay",
    name: "Text Overlay Template",
    description: "Image with a text title overlay.",
    img: "https://cdn.shotstack.io/examples/overlay.jpg",
    data: {
      timeline: {
        background: "#111111",
        tracks: [
          [
            {
              asset: {
                type: "image",
                src: "https://cdn.shotstack.io/examples/overlay.jpg",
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
    },
  },
  quote: {
    id: "quote",
    name: "Quote Template",
    description: "Quote card with title and author.",
    img: "https://cdn.shotstack.io/examples/quote.jpg", // If this doesn't exist, use a fallback
    data: {
      timeline: {
        background: "#222222",
        tracks: [
          [
            {
              asset: {
                type: "title",
                text: "“Creativity is intelligence having fun.”",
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
    },
  },
};

export default templates;
