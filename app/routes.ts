import { index, route, type RouteConfig } from "@react-router/dev/routes";
import { homePath, mounted, PICK } from "./designs/config";

export default [
  ...(PICK ? [] : [index("compare/compare.tsx")]),
  ...mounted.flatMap((d) => [
    PICK
      ? index(`designs/${d}/home.tsx`)
      : route(homePath(d), `designs/${d}/home.tsx`),
    route(`${PICK ? "" : homePath(d)}/tvshow/:id`, `designs/${d}/show.tsx`),
  ]),
  route("sitemap.xml", "sitemap.ts"),
] satisfies RouteConfig;
