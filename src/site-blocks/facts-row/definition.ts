import { defineBlock } from "../../blocks/schema.ts";

export const factsRowDefinition = defineBlock({
  type: "facts-row",
  title: "Facts row",
  description: "A quiet row of short facts, each a large value with a line under it. It can open with the Google rating, which is set in one place (src/content/google-rating.json).",
  source: "site",
  fields: {
    rating: { kind: "boolean", label: "Start with the Google rating", required: false },
    facts: {
      kind: "list",
      label: "The facts",
      min: 2,
      max: 4,
      of: {
        kind: "object",
        label: "One fact",
        fields: {
          value: { kind: "text", label: "The large words or number", max: 20 },
          label: { kind: "text", label: "The line under it", max: 60 },
        },
      },
    },
  },
  variants: [{ name: "default", description: "Four across on wide screens, two across on phones, on the surface color." }],
  placement: { position: "any", maxPerPage: 1, rhythm: "band" },
  motion: { entrance: "none", reason: "A full-width band: rising into place would open a gap against the block above it." },
  example: {
    rating: true,
    facts: [
      { value: "A fact", label: "a line that explains it" },
      { value: "A number", label: "what the number counts" },
      { value: "A time", label: "what takes that long" },
    ],
  },
});
