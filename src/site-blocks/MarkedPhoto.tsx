import type { ReactNode } from "react";
import type { FieldMark } from "@/edit-mode/markers";

/**
 * Carries an image field's mark around a photo that has no box of its own (a photo filling its section). With no mark (every
 * production build) it renders `children` alone, so the page's HTML is unchanged; with one, a wrapper that
 * fills its section like the photo does and holds the `img` the editor finds inside.
 */
export function MarkedPhoto({ mark, children }: { mark: FieldMark; children: ReactNode }) {
  return Object.keys(mark).length > 0 ? (
    <div className="absolute inset-0" {...mark}>
      {children}
    </div>
  ) : (
    <>{children}</>
  );
}
