import { defineBlock } from "../../blocks/schema.ts";

export const questionsDefinition = defineBlock({
  type: "questions",
  title: "Questions beside a headline",
  description: "A heading at the left and questions at the right that open to show their answers, with a link under the heading if wanted.",
  source: "site",
  serves: ["faq"],
  fields: {
    heading: { kind: "text", label: "The headline", max: 60 },
    link: { kind: "action", label: "The link under the headline", labelMax: 40, required: false },
    items: {
      kind: "list",
      label: "The questions",
      itemWord: "Question",
      min: 1,
      max: 12,
      of: {
        kind: "object",
        label: "One question and its answer",
        fields: {
          question: { kind: "text", label: "The question", max: 140 },
          answer: { kind: "text", label: "The answer", max: 900 },
        },
      },
    },
  },
  variants: [{ name: "default", description: "Two columns on wide screens, one on phones. Works without JavaScript." }],
  placement: { position: "any", maxPerPage: 3, rhythm: "section" },
  motion: { entrance: "default" },
  example: {
    heading: "A heading for the questions",
    link: { label: "A link that says where it goes", href: "/contact" },
    items: [
      { question: "A question a visitor might ask?", answer: "A plain answer that describes itself." },
      { question: "Another question a visitor might ask?", answer: "A second plain answer." },
    ],
  },
});
