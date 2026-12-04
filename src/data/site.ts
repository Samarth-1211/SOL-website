/**
 * Store & contact details — one place for the address, phone, WhatsApp,
 * email and socials used by the Visit Store / Contact sections, the
 * WhatsApp checkout and the footer.
 */
const ADDRESS_QUERY =
  "Soul Of Lifestyle, 37, Atal Path Road, Sector D, Vishwakarma Nagar, Indore, Madhya Pradesh 452009";

export const site = {
  name: "S.O.L — Soul of Lifestyle",
  store: {
    title: "Soul of Lifestyle, Indore",
    lines: ["37, Atal Path Road, Sector D", "Vishwakarma Nagar, Indore", "Madhya Pradesh 452009"],
    /** Google Maps embed (no API key needed). */
    mapEmbed: `https://www.google.com/maps?q=${encodeURIComponent(ADDRESS_QUERY)}&z=16&output=embed`,
    directions: `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(ADDRESS_QUERY)}`,
  },
  phone: { display: "+91 63095 46065", tel: "+916309546065" },
  /** WhatsApp number, digits only with country code — orders are sent here. */
  whatsapp: "916309546065",
  email: "souloflifestyle@gmail.com",
  instagram: { handle: "@souloflifestyle9", url: "https://www.instagram.com/souloflifestyle9/" },
  /**
   * Contact-form submissions are emailed via FormSubmit (formsubmit.co).
   * The very first submission sends an activation email to the address
   * above — open it and click "Activate" once; after that every
   * enquiry lands straight in the inbox.
   */
  formEndpoint: "https://formsubmit.co/ajax/souloflifestyle@gmail.com",
} as const;

export const whatsappLink = (text?: string) =>
  `https://wa.me/${site.whatsapp}${text ? `?text=${encodeURIComponent(text)}` : ""}`;
