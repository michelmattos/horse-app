import { type RouteConfig, index, route } from "@react-router/dev/routes";

export default [
  index("features/horses/index-redirect.route.tsx"),
  route("horses", "features/horses/list-horses.route.tsx"),
  route("horses/compare/:firstId/:secondId", "features/horses/compare-horses.route.tsx"),
  route("horses/add", "features/horses/add-horse.route.tsx"),
  route("horses/:id", "features/horses/view-horse.route.tsx"),
  route("horses/:id/edit", "features/horses/edit-horse.route.tsx"),
] satisfies RouteConfig;
