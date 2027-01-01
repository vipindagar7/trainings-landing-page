// Links, contacts and photos. Fill these in when you have them.
// Anything left as null shows a dashed "pending" label while
// NEXT_PUBLIC_SHOW_PLACEHOLDERS=true, and is hidden when it is false.

export const site = {
  name: "Echelon Institute of Technology",
  shortName: "EIT",
  place: "Faridabad",
  url: process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3010",

  logo: { src: "/images/eit-logo.png", width: 1163, height: 279 },

  links: {
    website: "https://www.eitfaridabad.com",
    video: null, // "https://www.youtube.com/watch?v=..."
    labs: null, // "https://..."
  },

  contact: {
    phone: "+91 99997 53763",
    whatsapp: null, // "9199XXXXXXXX" (country code, digits only)
    email: null, // "trainings@..."
  },

  // Shown as "Industry-integrated labs at EIT". Names are plain text. To use an
  // official logo you have permission for, put it in public/images and set logo.
  industryNames: [
    { name: "GitHub", logo: null }, // "/images/github.png"
    { name: "Cisco", logo: null },
    { name: "Intel", logo: null },
    { name: "IBM", logo: null },
  ],

  // Put the files in public/images
  labPhotos: [
    { label: "Drones", src: null }, // "/images/lab-drones.jpg"
    { label: "Robots", src: null },
    { label: "Industry-integrated labs", src: null },
  ],
};

export const showPlaceholders =
  process.env.NEXT_PUBLIC_SHOW_PLACEHOLDERS === "true";
