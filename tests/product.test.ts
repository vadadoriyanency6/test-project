import { test } from "node:test";
import assert from "node:assert/strict";
import { readProductForm } from "../features/product/schema.ts";
import { slugify } from "../lib/format.ts";

function form(values: Record<string, string>) {
  const data = new FormData();
  for (const [key, value] of Object.entries(values)) data.set(key, value);
  return data;
}

test("accepts a correct product", () => {
  const result = readProductForm(form({ name: "Kaju Katli", price: "450.50", description: "Fresh sweet, 500 grams." }));
  assert.equal(result.ok, true);
  assert.equal(result.data.price, 450.5);
});

test("rejects empty and wrong values", () => {
  const result = readProductForm(form({ name: "", price: "-5", description: "short" }));
  assert.deepEqual(Object.keys(result.errors), ["name", "price", "description"]);
});

test("makes clean URLs", () => {
  assert.equal(slugify("  Kaju Katli (500g)! "), "kaju-katli-500g");
  assert.equal(slugify("કાજુ"), "product");
});
