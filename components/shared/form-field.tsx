import type { ComponentProps } from "react";

type Props = { label: string; name: string; error?: string; multiline?: boolean } & ComponentProps<"input"> &
  ComponentProps<"textarea">;

export function FormField({ label, name, error, multiline, ...props }: Props) {
  const Tag = multiline ? "textarea" : "input";
  return (
    <div>
      <label htmlFor={name} className="mb-1 block text-sm font-medium">
        {label}
      </label>
      <Tag
        id={name}
        name={name}
        rows={multiline ? 5 : undefined}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? `${name}-error` : undefined}
        className="w-full rounded-lg border border-neutral-400 bg-white px-3 py-2.5 text-base"
        {...props}
      />
      {error && (
        <p id={`${name}-error`} className="mt-1 text-sm text-red-700">
          {error}
        </p>
      )}
    </div>
  );
}
