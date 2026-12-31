import type { ComponentProps } from "react";

const styles = {
  primary: "bg-emerald-800 text-white hover:bg-emerald-900",
  outline: "border border-neutral-400 text-neutral-900 hover:bg-neutral-100",
  danger: "border border-red-700 text-red-700 hover:bg-red-50",
};

export function buttonClass(variant: keyof typeof styles = "primary") {
  return `inline-flex min-h-11 items-center justify-center rounded-lg px-4 text-sm font-medium focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700 disabled:opacity-60 ${styles[variant]}`;
}

export function Button({ variant, className = "", ...props }: ComponentProps<"button"> & { variant?: keyof typeof styles }) {
  return <button className={`${buttonClass(variant)} ${className}`} {...props} />;
}
