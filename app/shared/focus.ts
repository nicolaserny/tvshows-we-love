import { useEffect, useRef } from "react";
import { useLocation } from "react-router";

/**
 * After a client-side navigation, moves focus to the new page's title. Screen
 * readers then announce it, and the Tab key starts from the top of the page.
 * Back on the wall, focus returns to the poster of the show that was open.
 */
export function useFocusTitle() {
  const { pathname } = useLocation();
  const previous = useRef(pathname);
  useEffect(() => {
    if (previous.current === pathname) return;
    const poster =
      pathname === "/" &&
      document.querySelector<HTMLElement>(
        `main a[href="${CSS.escape(previous.current)}"]`,
      );
    previous.current = pathname;
    const title = document.querySelector("h1");
    title?.setAttribute("tabindex", "-1");
    (poster || title)?.focus({ preventScroll: true });
  }, [pathname]);
}
