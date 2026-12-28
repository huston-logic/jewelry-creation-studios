import { Button } from "@/components/hl/Button";
import { Container } from "@/components/hl/Container";
import { TextLink } from "@/components/hl/TextLink";
import { Text } from "@/components/ui/Text";
import { Marked } from "@/edit-mode/Marked";
import { field } from "@/edit-mode/markers";
import { resolveHref } from "@/blocks/links";
import type { BlockProps } from "@/blocks/types";
import type { ContentOf } from "@/blocks/schema";
import type { slideshowHeroDefinition } from "./definition";
import { HeroSlides } from "./HeroSlides";

export function SlideshowHeroBlock({ content, anchor, headingId, labelId, primary }: BlockProps<ContentOf<typeof slideshowHeroDefinition.fields>>) {
  const Heading = primary ? "h1" : "h2";
  return (
    <section id={anchor} aria-labelledby={labelId} className="hl-hero relative flex overflow-clip bg-dark text-on-dark">
      <HeroSlides slides={content.slides} />
      <Container className="relative flex flex-col justify-end pb-8 pt-20 md:pb-14">
        <div className="hl-hero-words relative">
          <p className="font-voice text-kicker italic text-gold" {...field("/kicker")}>
            <Text>{content.kicker}</Text>
          </p>
          <Heading id={headingId} className="mt-3.5 max-w-headline text-wrap text-hero">
            <Marked mark={field("/title")}>
              <Text>{content.title}</Text>
            </Marked>
            {content.titleAccent ? (
              <>
                {" "}
                <em className="font-voice italic text-gold" {...field("/titleAccent")}>
                  <Text>{content.titleAccent}</Text>
                </em>
              </>
            ) : null}
          </Heading>
          <div className="mt-6 flex flex-col gap-x-6 gap-y-4.5 border-t border-on-dark/30 pt-4.5 md:mt-9 md:flex-row md:flex-wrap md:items-center md:justify-between md:pt-5.5">
            <p className="font-label text-mono text-on-dark-2" {...field("/line")}>
              <Text>{content.line}</Text>
            </p>
            <div className="flex flex-wrap items-center gap-x-7 gap-y-2.5">
              <Button href={resolveHref(content.action.href)} tone="paper" fullWidthOnMobile mark={field("/action/label")}>
                {content.action.label}
              </Button>
              <TextLink href={resolveHref(content.link.href)} className="[--hl-u-color:var(--hl-on-dark)] focus-visible:outline-white" mark={field("/link/label")}>
                {content.link.label}
              </TextLink>
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}
