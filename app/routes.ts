import { type RouteConfig, index, route } from "@react-router/dev/routes";

export default [
  index("routes/home.tsx"),
  route("projets", "routes/projets.tsx"),
  route("projets/:slug", "routes/projet.tsx"),
  route("mentions-legales", "routes/mentions-legales.tsx"),
] satisfies RouteConfig;
