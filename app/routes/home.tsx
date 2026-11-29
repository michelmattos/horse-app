import { useEffect } from "react";

import { API_URL } from "~/config.server";

import type { Route } from "./+types/home";
import { Welcome } from "../welcome/welcome";

export function meta(_args: Route.MetaArgs) {
  return [
    { title: "New React Router App" },
    { name: "description", content: "Welcome to React Router!" },
  ];
}

export async function loader() {
  const response = await fetch(`${API_URL}/horse`);
  if (!response.ok) {
    throw new Response("Failed to load horses", { status: 502 });
  }
  return { horses: await response.json() };
}

export default function Home({ loaderData }: Route.ComponentProps) {
  useEffect(() => {
    console.log("Horses from backend API:", loaderData.horses);
  }, [loaderData.horses]);

  return <Welcome />;
}
