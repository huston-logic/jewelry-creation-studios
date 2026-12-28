import { defineBlock } from "../../blocks/schema.ts";

export const slideshowHeroDefinition = defineBlock({
  type: "slideshow-hero",
  title: "Top of the home page: three photos that take turns",
  description: "The top of the home page: three full-screen photos that crossfade slowly behind a large headline, with a button and a second link. It has a pause button.",
  source: "site",
  fields: {
    kicker: { kind: "text", label: "The small line above the headline", max: 60 },
    title: { kind: "text", label: "The headline", max: 70, help: "The page's one main heading, in white." },
    titleAccent: { kind: "text", label: "The last words of the headline", max: 30, required: false, help: "Shown in gold italic after the headline." },
    line: { kind: "text", label: "The line under the headline", max: 90 },
    action: { kind: "action", label: "The button", labelMax: 30 },
    link: { kind: "action", label: "The link beside the button", labelMax: 40 },
    slides: {
      kind: "list",
      label: "The photos",
      itemWord: "Photo",
      min: 3,
      max: 3,
      of: {
        kind: "object",
        label: "One photo",
        fields: {
          image: { kind: "image", shape: "3:2", label: "The photo on a computer", help: "The first photo loads first; the other two after the page is ready." },
          phone: { kind: "image", shape: "4:5", label: "The photo on a phone", required: false, editInPlace: false, help: "Without one, the wide photo is cropped." },
        },
      },
    },
  },
  variants: [{ name: "default", description: "Full screen, words at the bottom left over a dark gradient." }],
  placement: { position: "first", maxPerPage: 1, rhythm: "band" },
  motion: {
    entrance: "none",
    reason: "The first block is the first paint, so it shows at once and never waits on motion.",
    signature: { keyframes: "slideshow", reason: "Three photos of the bench crossfade on an 18 second loop. It has a pause button and is off under reduced motion." },
  },
  interactive: "The pause button, and the second and third photo, which load only after the page is ready.",
  example: {
    kicker: "A small line in gold italic",
    title: "A headline that says what this place is.",
    titleAccent: "Two words.",
    line: "One line that says what it is and where",
    action: { label: "A short button label", href: "/contact" },
    link: { label: "A second link", href: "/contact" },
    slides: [
      { image: { src: "/images/stock/torch-wide.webp", alt: "Stock photo: a jeweler's torch flame heating a ring on a worn workbench" }, phone: { src: "/images/stock/torch-phone.webp", alt: "Stock photo: a jeweler's torch flame heating a ring on a worn workbench" } },
      { image: { src: "/images/stock/bench-wide.webp", alt: "Stock photo: a jeweler's hands polishing a gold ring over a wooden bench" } },
      { image: { src: "/images/stock/bands-wide.webp", alt: "Stock photo: two gold bands beside sprigs of baby's breath" } },
    ],
  },
});
