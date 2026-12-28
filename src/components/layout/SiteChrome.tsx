import type { ReactNode } from "react";
import { SiteFooter } from "@/components/site/SiteFooter";
import { SiteHeader } from "@/components/site/SiteHeader";
import { Footer } from "./Footer";
import { Header } from "./Header";
import { Notice } from "./Notice";
import type { OwnFrame } from "./own-frame";

/**
 * The header, `main#main` and footer around every site page. Used by `app/(site)/layout.tsx` and the 404.
 * `own` replaces the words and links of all three and of the announcement (the sample page, `app/(sample)/layout.tsx`).
 */
export function SiteChrome({ children, own }: { children: ReactNode; own?: OwnFrame }) {
  return (
    <>
      <Notice notice={own?.notice} />
      {own ? <Header own={own} /> : <SiteHeader />}
      <main id="main" tabIndex={-1} className="flex-1 outline-none">
        {children}
      </main>
      {own ? <Footer own={own} /> : <SiteFooter />}
    </>
  );
}
