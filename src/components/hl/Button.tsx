import type { FieldMark, LookMark } from "@/edit-mode/markers";
import { pressClass } from "@/motion/attrs";
import { ArrowLabel } from "./Arrow";
import { HlLink } from "./HlLink";

type ButtonProps = {
  href: string;
  /** The label as written in the copy, with its trailing arrow character when it has one. */
  children: string;
  fullWidthOnMobile?: boolean;
  /** White on a photo or a dark band, black everywhere else. */
  tone?: "ink" | "paper";
  className?: string;
  /** Edit mode mark for the label: it lands on the label text, never on the arrow. */
  mark?: FieldMark;
  /** Edit mode mark for the look (ActionLink passes it). */
  look?: LookMark;
};

const TONES = {
  ink: "bg-ink text-silver [--hl-u-color:var(--hl-silver)]",
  paper: "bg-white text-ink [--hl-u-color:var(--hl-ink)] focus-visible:outline-white",
} as const;

/** Primary button (§7.10): solid, square, uppercase, 54px tall. Hover and focus draw an underline; no color change. */
export function Button({ href, children, fullWidthOnMobile = false, tone = "ink", className = "", mark, look }: ButtonProps) {
  const width = fullWidthOnMobile ? "w-full md:w-auto" : "";
  return (
    <HlLink
      href={href}
      look={look}
      className={`inline-flex min-h-13.5 items-center justify-center rounded-btn px-7.5 py-3 text-center font-ui text-btn font-semibold ${TONES[tone]} ${width} ${className}${pressClass}`}
    >
      <ArrowLabel mark={mark}>{children}</ArrowLabel>
    </HlLink>
  );
}
