import Image from "next/image";
import { Container } from "@/components/hl/Container";
import { TextLink } from "@/components/hl/TextLink";
import { Text } from "@/components/ui/Text";
import { field } from "@/edit-mode/markers";
import { resolveHref } from "@/blocks/links";
import type { BlockProps } from "@/blocks/types";
import type { ContentOf } from "@/blocks/schema";
import { MarkedPhoto } from "../MarkedPhoto";
import { FOCUS } from "../focus";
import type { photoBandDefinition } from "./definition";

export function PhotoBandBlock({ content, anchor, headingId, labelId }: BlockProps<ContentOf<typeof photoBandDefinition.fields>>) {
  return (
    <section id={anchor} aria-labelledby={labelId} className="hl-photo-band relative flex scroll-mt-24 overflow-clip bg-dark text-on-dark">
      <MarkedPhoto mark={field("/image")}>
        <Image src={content.image.src} alt={content.image.alt} fill sizes="100vw" className={`object-cover ${FOCUS[content.image.focus ?? "center"]}`} />
        <div aria-hidden="true" className="hl-band-veil absolute inset-0" />
      </MarkedPhoto>
      <Container className="relative flex flex-col justify-end pb-10 pt-24 md:justify-center md:py-24">
        <div className="max-w-band">
          {content.eyebrow ? (
            <p className="mb-4 text-eyebrow font-medium text-on-dark-2" {...field("/eyebrow")}>
              <Text>{content.eyebrow}</Text>
            </p>
          ) : null}
          <h2 id={headingId} className="text-h2" {...field("/heading")}>
            <Text>{content.heading}</Text>
          </h2>
          <p className="mt-4 text-body text-on-dark-2" {...field("/body")}>
            <Text>{content.body}</Text>
          </p>
          <div className="mt-5">
            <TextLink href={resolveHref(content.link.href)} className="[--hl-u-color:var(--hl-on-dark)] focus-visible:outline-white" mark={field("/link/label")}>
              {content.link.label}
            </TextLink>
          </div>
        </div>
      </Container>
    </section>
  );
}
