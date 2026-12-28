import { defineBlock } from "../../blocks/schema.ts";

export const closingPhotoDefinition = defineBlock({
  type: "closing-photo",
  title: "Closing invitation on dark",
  description: "The last block on a page: a large centered heading and one button on black, over a darkened photo if one is given, with the studio's phone number if wanted.",
  source: "site",
  fields: {
    image: { kind: "image", shape: "16:9", label: "The photo", required: false, help: "Darkened behind the words. Used by the photo variant." },
    eyebrow: { kind: "text", label: "The small line above the headline", max: 40, required: false },
    heading: { kind: "text", label: "The headline", max: 60 },
    body: { kind: "text", label: "The words under the headline", max: 220, required: false },
    action: { kind: "action", label: "The button", labelMax: 40 },
    callLead: { kind: "text", label: "The words before the phone number", max: 40, required: false, help: "Like Or call. The number comes from the business details. Leave out for no phone line." },
  },
  variants: [
    { name: "photo", description: "Over the photo, darkened by 70%." },
    { name: "plain", description: "On plain black." },
  ],
  placement: { position: "last", maxPerPage: 1, rhythm: "band" },
  motion: { entrance: "none", reason: "A full-width band: rising into place would open a gap against the block above it." },
  example: {
    image: { src: "/images/stock/torch-band.webp", alt: "Stock photo: a jeweler's torch flame heating a ring on a worn workbench", focus: "right" },
    eyebrow: "A small line",
    heading: "A short invitation",
    body: "One or two plain sentences that say what happens next.",
    action: { label: "A button label", href: "/contact" },
    callLead: "Or call",
  },
});
