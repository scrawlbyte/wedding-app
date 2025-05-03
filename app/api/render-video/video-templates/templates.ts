export const videoTemplates = [
    {
      id: "classicFade",
      name: "Classic Fade",
      description: "Fade in and out between photos",
      transition: {
        in: "fade",
        out: "fade",
      },
      transform: {},
      filter: null,
    },
    {
      id: "zoomInSlide",
      name: "Zoom + Slide",
      description: "Zoom in with slide left transitions",
      transition: {
        in: "slideLeft",
        out: "slideLeft",
      },
      filter: null,
    },
    {
      id: "cinematicGrey",
      name: "Cinematic Greyscale",
      description: "Fade with greyscale filter",
      transition: {
        in: "fade",
        out: "fade",
      },
      transform: {},
      filter: "greyscale",
    },
  ];
  
  