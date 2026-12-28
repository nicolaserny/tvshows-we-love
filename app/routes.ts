import { index, route, type RouteConfig } from "@react-router/dev/routes";

export default [
  index("home.tsx"),
  route("tvshow/:id", "show.tsx"),
  route("sitemap.xml", "sitemap.ts"),
] satisfies RouteConfig;
