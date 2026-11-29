import { useEffect } from "react";

import type { Route } from "./+types/home.route";
import { getHorses } from "./services/horse/horse.server";
import { Welcome } from "./ui/welcome/welcome";

export function meta(_args: Route.MetaArgs) {
  return [
    { title: "New React Router App" },
    { name: "description", content: "Welcome to React Router!" },
  ];
}

export async function loader() {
  return { horses: await getHorses() };
}

export default function Home({ loaderData }: Route.ComponentProps) {
  useEffect(() => {
    console.log("Horses from backend API:", loaderData.horses);
  }, [loaderData.horses]);

  return <Welcome />;
}
