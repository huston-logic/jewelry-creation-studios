import Image from "next/image";
import { Button } from "@/components/hl/Button";
import { HlLink } from "@/components/hl/HlLink";
import { Text } from "@/components/ui/Text";
import { Marked } from "@/edit-mode/Marked";
import { field } from "@/edit-mode/markers";
import { resolveHref } from "@/blocks/links";
import { contactLines } from "@/lib/chrome-view";
import { getBusiness } from "@/lib/settings";
import type { BlockProps } from "@/blocks/types";
import type { ContentOf } from "@/blocks/schema";
import { MarkedPhoto } from "../MarkedPhoto";
import { FOCUS } from "../focus";
import type { closingPhotoDefinition } from "./definition";

export function ClosingPhotoBlock({ content, variant, anchor, headingId, labelId, business }: BlockProps<ContentOf<typeof closingPhotoDefinition.fields>>) {
  const image = variant === "photo" ? content.image : undefined;
  const phone = content.callLead ? contactLines(business ?? getBusiness()).phone : null;
  return (
    <section id={anchor} aria-labelledby={labelId} className="relative scroll-mt-24 overflow-clip bg-dark text-paper">
      {image ? (
        <>
          {/* A backdrop under a 70% veil: decorative, so its alt text is empty whatever the page file says. */}
          <MarkedPhoto mark={field("/image")}>
            <Image src={image.src} alt="" fill sizes="100vw" className={`object-cover ${FOCUS[image.focus ?? "center"]}`} />
            <div aria-hidden="true" className="hl-closing-veil absolute inset-0" />
          </MarkedPhoto>
        </>
      ) : null}
      <div className={`relative mx-auto max-w-closing px-5.5 text-center md:px-14 ${image ? "py-22 md:py-40" : "py-20 md:py-28"}`}>
        {content.eyebrow ? (
          <p className="mb-5 text-eyebrow font-medium text-on-dark-2" {...field("/eyebrow")}>
            <Text>{content.eyebrow}</Text>
          </p>
        ) : null}
        <h2 id={headingId} className="text-closing" {...field("/heading")}>
          <Text>{content.heading}</Text>
        </h2>
        {content.body ? (
          <p className="mx-auto mt-4.5 max-w-line text-blurb text-on-dark-2 md:mt-6.5" {...field("/body")}>
            <Text>{content.body}</Text>
          </p>
        ) : null}
        <div className="mt-6.5 md:mt-9">
          <Button href={resolveHref(content.action.href)} tone="paper" fullWidthOnMobile mark={field("/action/label")}>
            {content.action.label}
          </Button>
        </div>
        {phone ? (
          <p className="mt-3 text-small text-on-dark-2">
            <Marked mark={field("/callLead")}>
              <Text>{content.callLead ?? ""}</Text>
            </Marked>{" "}
            {phone.href ? (
              <HlLink href={phone.href} className="inline-flex min-h-11 items-center whitespace-nowrap text-on-dark underline underline-offset-4 focus-visible:outline-white">
                {phone.text}
              </HlLink>
            ) : (
              <Text>{phone.text}</Text>
            )}
          </p>
        ) : null}
      </div>
    </section>
  );
}
