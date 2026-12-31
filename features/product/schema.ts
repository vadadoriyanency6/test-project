import type { ProductInput } from "./types.ts";

export function readProductForm(form: FormData) {
  const values = {
    name: String(form.get("name") ?? "").trim(),
    price: String(form.get("price") ?? "").trim(),
    description: String(form.get("description") ?? "").trim(),
  };

  const errors: Partial<Record<keyof ProductInput, string>> = {};
  if (values.name.length < 2 || values.name.length > 120) errors.name = "Name must be 2 to 120 characters.";
  if (!/^\d{1,8}(\.\d{1,2})?$/.test(values.price) || Number(values.price) <= 0) errors.price = "Enter a price above 0.";
  if (values.description.length < 10 || values.description.length > 2000) {
    errors.description = "Description must be 10 to 2000 characters.";
  }

  const data: ProductInput = { name: values.name, price: Number(values.price), description: values.description };
  return { values, errors, data, ok: Object.keys(errors).length === 0 };
}
