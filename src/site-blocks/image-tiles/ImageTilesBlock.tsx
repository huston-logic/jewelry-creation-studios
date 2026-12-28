import Image from "next/image";
import { Container } from "@/components/hl/Container";
import { Eyebrow } from "@/components/hl/Eyebrow";
import { TextLink } from "@/components/hl/TextLink";
import { Text } from "@/components/ui/Text";
import { field } from "@/edit-mode/markers";
import { resolveHref } from "@/blocks/links";
import type { BlockProps } from "@/blocks/types";
import type { ContentOf } from "@/blocks/schema";
import { FOCUS } from "../focus";
import type { imageTilesDefinition } from "./definition";

export function ImageTilesBlock({ content, anchor, headingId, labelId }: BlockProps<ContentOf<typeof imageTilesDefinition.fields>>) {
  return (
    <section id={anchor} aria-labelledby={labelId} className="scroll-mt-24">
      <Container className="mb-7.5 text-center md:mb-14">
        {content.eyebrow ? <Eyebrow className="mb-4" mark={field("/eyebrow")}>{content.eyebrow}</Eyebrow> : null}
        <h2 id={headingId} className="text-h2" {...field("/heading")}>
          <Text>{content.heading}</Text>
        </h2>
      </Container>
      <ul role="list" className={`hl-tiles mx-auto max-w-page gap-4 px-5.5 pb-2 md:px-14 lg:gap-7 ${content.tiles.length === 4 ? "md:grid-cols-2 lg:grid-cols-4" : "md:grid-cols-3"}`}>
        {content.tiles.map((tile, index) => (
          <li key={index}>
            <div className="relative aspect-photo-4-5 overflow-hidden bg-tint" {...field(`/tiles/${index}/image`)}>
              <Image
                src={tile.image.src}
                alt={tile.image.alt}
                fill
                sizes="(min-width: 1024px) 23vw, (min-width: 768px) 45vw, 262px"
                className={`object-cover ${FOCUS[tile.image.focus ?? "center"]}`}
              />
            </div>
            <h3 className="mt-4.5 text-subhead md:mt-6" {...field(`/tiles/${index}/title`)}>
              <Text>{tile.title}</Text>
            </h3>
            <p className="mt-2 text-list text-ink-2" {...field(`/tiles/${index}/body`)}>
              <Text>{tile.body}</Text>
            </p>
            <div className="mt-2">
              <TextLink href={resolveHref(tile.link.href)} mark={field(`/tiles/${index}/link/label`)}>{tile.link.label}</TextLink>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
