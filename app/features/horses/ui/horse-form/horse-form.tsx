import {
  getFormProps,
  getInputProps,
  useForm,
  type DefaultValue,
  type FieldMetadata,
  type SubmissionResult,
} from "@conform-to/react";
import { getZodConstraint, parseWithZod } from "@conform-to/zod/v4";
import { Form, useNavigation } from "react-router";

import { horseFormSchema, type HorseFormValues } from "../../utils/horse-form-schema";
import { Button } from "../button/button";

export interface HorseFormProps {
  // Conform keeps uncontrolled inputs while the id stays the same, so pages
  // showing different horses must pass different ids to reset the inputs.
  id: string;
  lastResult: SubmissionResult<string[]> | undefined;
  defaultValue?: DefaultValue<HorseFormValues>;
  submitLabel: string;
  pendingLabel: string;
}

export function HorseForm({
  id,
  lastResult,
  defaultValue,
  submitLabel,
  pendingLabel,
}: HorseFormProps) {
  // Also covers loading the redirect target, so submit can't send a second request.
  const isSubmitting = useNavigation().formData !== undefined;

  const [form, fields] = useForm<HorseFormValues>({
    id,
    lastResult,
    defaultValue,
    constraint: getZodConstraint(horseFormSchema),
    shouldValidate: "onBlur",
    shouldRevalidate: "onInput",
    onValidate: ({ formData }) => parseWithZod(formData, { schema: horseFormSchema }),
  });

  return (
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
      <TextField label="Name" field={fields.name} />
      <TextField label="Favourite food" field={fields.favouriteFood} />
      {/* The backend doesn't state units; its values fit centimetres and kilograms. */}
      <TextField label="Height (cm)" field={fields.height} inputMode="decimal" />
      <TextField label="Weight (kg)" field={fields.weight} inputMode="decimal" />
      <Button type="submit" disabled={isSubmitting}>
        {isSubmitting ? pendingLabel : submitLabel}
      </Button>
    </Form>
  );
}

interface TextFieldProps {
  label: string;
  field: FieldMetadata<string | number | undefined>;
  // Numbers use text inputs: a number input submits unparsable text such as
  // "180cm" as "", which would silently clear the saved value.
  inputMode?: "decimal";
}

function TextField({ label, field, inputMode }: TextFieldProps) {
  // React warns when `key` is spread into JSX, so pass it separately.
  const { key, ...inputProps } = getInputProps(field, { type: "text" });

  return (
    <div className="space-y-1">
      <label htmlFor={field.id} className="block font-medium">
        {label}
      </label>
      <input
        key={key}
        {...inputProps}
        inputMode={inputMode}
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
