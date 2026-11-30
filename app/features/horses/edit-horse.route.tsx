import { parseWithZod } from "@conform-to/zod/v4";
import { data, Link, redirect } from "react-router";

import { getHorse, updateHorse } from "./services/horse/horse.server";

import type { Route } from "./+types/edit-horse.route";
import { HorseForm } from "./ui/horse-form/horse-form";
import { formatValue } from "./utils/format-value";
import { horseFormSchema } from "./utils/horse-form-schema";

export function meta({ loaderData }: Route.MetaArgs) {
  return [{ title: `Edit ${loaderData ? formatValue(loaderData.horse.name) : "horse"}` }];
}

export async function loader({ params }: Route.LoaderArgs) {
  return { horse: await getHorse(params.id) };
}

export async function action({ request, params }: Route.ActionArgs) {
  const submission = parseWithZod(await request.formData(), { schema: horseFormSchema });
  if (submission.status !== "success") {
    return data(submission.reply(), { status: 400 });
  }

  const result = await updateHorse(params.id, submission.value);
  if (!result.ok) {
    return data(submission.reply({ formErrors: [result.error] }), { status: result.status });
  }

  throw redirect(`/horses/${encodeURIComponent(params.id)}`);
}

export default function EditHorse({ loaderData, actionData }: Route.ComponentProps) {
  const { horse } = loaderData;

  return (
    <main className="container mx-auto max-w-xl space-y-6 px-4 pt-16 pb-4">
      <Link
        to={`/horses/${encodeURIComponent(horse.id)}`}
        className="inline-block text-blue-700 hover:underline dark:text-blue-500"
      >
        Back to horse
      </Link>
      <h1 className="text-2xl font-semibold">Edit {formatValue(horse.name)}</h1>
      <HorseForm
        id={`edit-horse-${horse.id}`}
        lastResult={actionData}
        defaultValue={{
          name: horse.name,
          favouriteFood: horse.profile?.favouriteFood,
          height: horse.profile?.physical?.height,
          weight: horse.profile?.physical?.weight,
        }}
        submitLabel="Save"
        pendingLabel="Saving…"
      />
    </main>
  );
}
