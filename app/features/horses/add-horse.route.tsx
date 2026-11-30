import { parseWithZod } from "@conform-to/zod/v4";
import { data, Link, redirect } from "react-router";

import { createHorse } from "./services/horse/horse.server";

import type { Route } from "./+types/add-horse.route";
import { HorseForm } from "./ui/horse-form/horse-form";
import { horseFormSchema } from "./utils/horse-form-schema";

export function meta(_args: Route.MetaArgs) {
  return [{ title: "Add horse" }];
}

export async function action({ request }: Route.ActionArgs) {
  const submission = parseWithZod(await request.formData(), { schema: horseFormSchema });
  if (submission.status !== "success") {
    return data(submission.reply(), { status: 400 });
  }

  const result = await createHorse(submission.value);
  if (!result.ok) {
    return data(submission.reply({ formErrors: [result.error] }), { status: result.status });
  }

  throw redirect(`/horses/${encodeURIComponent(result.id)}`);
}

export default function AddHorse({ actionData }: Route.ComponentProps) {
  return (
    <main className="container mx-auto max-w-xl space-y-6 px-4 pt-16 pb-4">
      <Link to="/horses" className="inline-block text-blue-700 hover:underline dark:text-blue-500">
        Back to horses
      </Link>
      <h1 className="text-2xl font-semibold">Add horse</h1>
      <HorseForm
        id="add-horse"
        lastResult={actionData}
        submitLabel="Add horse"
        pendingLabel="Adding…"
      />
    </main>
  );
}
