import type { ComponentProps } from "react";
import { Link, type LinkProps } from "react-router";

const BASE = "inline-block rounded-lg px-4 py-2 font-medium disabled:opacity-60";

const VARIANTS = {
  primary:
    "bg-blue-700 text-white not-disabled:hover:bg-blue-800 dark:bg-blue-600 dark:not-disabled:hover:bg-blue-700",
  ghost:
    "text-blue-700 not-disabled:hover:bg-blue-50 dark:text-blue-500 dark:not-disabled:hover:bg-gray-800",
};

type Variant = keyof typeof VARIANTS;

export function Button({
  variant = "primary",
  type = "button",
  className = "",
  ...props
}: ComponentProps<"button"> & { variant?: Variant }) {
  return <button type={type} className={`${BASE} ${VARIANTS[variant]} ${className}`} {...props} />;
}

export function ButtonLink({
  variant = "primary",
  className = "",
  children,
  ...props
}: LinkProps & { variant?: Variant }) {
  return (
    <Link className={`${BASE} ${VARIANTS[variant]} ${className}`} {...props}>
      {children}
    </Link>
  );
}
