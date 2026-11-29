import { type RouteConfig, index, route } from "@react-router/dev/routes";

export default [
  index("features/home/home.route.tsx"),
  route("horses", "features/horses/list-horses.route.tsx"),
] satisfies RouteConfig;
