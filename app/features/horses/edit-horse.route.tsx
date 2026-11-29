import { getFormProps, getInputProps, useForm, type FieldMetadata } from "@conform-to/react";
import { getZodConstraint, parseWithZod } from "@conform-to/zod/v4";
import { data, Form, Link, redirect, useNavigation } from "react-router";

import { getHorse, updateHorse } from "./services/horse/horse.server";

import type { Route } from "./+types/edit-horse.route";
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
    return data(submission.reply({ formErrors: [result.error] }), { status: 400 });
  }

  throw redirect(`/horses/${encodeURIComponent(params.id)}`);
}

export default function EditHorse({ loaderData, actionData }: Route.ComponentProps) {
  const { horse } = loaderData;
  const isSaving = useNavigation().state === "submitting";

  const [form, fields] = useForm({
    lastResult: actionData,
    defaultValue: {
      name: horse.name,
      favouriteFood: horse.profile?.favouriteFood,
      height: horse.profile?.physical?.height,
      weight: horse.profile?.physical?.weight,
    },
    constraint: getZodConstraint(horseFormSchema),
    shouldValidate: "onBlur",
    shouldRevalidate: "onInput",
    onValidate: ({ formData }) => parseWithZod(formData, { schema: horseFormSchema }),
  });

  return (
    <main className="container mx-auto max-w-xl space-y-6 px-4 pt-16 pb-4">
      <Link
        to={`/horses/${encodeURIComponent(horse.id)}`}
        className="inline-block text-blue-700 hover:underline dark:text-blue-500"
      >
        Back to horse
      </Link>
      <h1 className="text-2xl font-semibold">Edit {formatValue(horse.name)}</h1>
      <Form method="post" {...getFormProps(form)} className="space-y-4">
        {form.errors && (
          <div
            id={form.errorId}
            role="alert"
            className="rounded-lg border border-red-300 bg-red-50 px-4 py-3 text-red-800 dark:border-red-800 dark:bg-red-950 dark:text-red-200"
          >
            {form.errors.join(" ")}
          </div>
        )}
        <TextField label="Name" field={fields.name} type="text" />
        <TextField label="Favourite food" field={fields.favouriteFood} type="text" />
        {/* The backend doesn't state units; its values fit centimetres and kilograms. */}
        <TextField label="Height (cm)" field={fields.height} type="number" />
        <TextField label="Weight (kg)" field={fields.weight} type="number" />
        <button
          type="submit"
          disabled={isSaving}
          className="rounded-lg bg-blue-700 px-4 py-2 font-medium text-white hover:bg-blue-800 disabled:opacity-60 dark:bg-blue-600 dark:hover:bg-blue-700"
        >
          {isSaving ? "Saving…" : "Save"}
        </button>
      </Form>
    </main>
  );
}

interface TextFieldProps {
  label: string;
  field: FieldMetadata<string | number | undefined>;
  type: "text" | "number";
}

function TextField({ label, field, type }: TextFieldProps) {
  // React warns when `key` is spread into JSX, so pass it separately.
  const { key, ...inputProps } = getInputProps(field, { type });

  return (
    <div className="space-y-1">
      <label htmlFor={field.id} className="block font-medium">
        {label}
      </label>
      <input
        key={key}
        {...inputProps}
        // Without `step="any"`, browsers flag decimals like 198.99 as invalid.
        step={type === "number" ? "any" : undefined}
        className="block w-full rounded-lg border border-gray-300 px-3 py-2 aria-invalid:border-red-600 dark:border-gray-600 dark:bg-gray-900 dark:aria-invalid:border-red-500"
      />
      {field.errors && (
        <p id={field.errorId} className="text-sm text-red-700 dark:text-red-400">
          {field.errors.join(" ")}
        </p>
      )}
    </div>
  );
}
