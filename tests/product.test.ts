import { test } from "node:test";
import assert from "node:assert/strict";
import { signParams } from "../lib/cloudinary-sign.ts";
import { checkImageFile, readProductForm } from "../features/product/schema.ts";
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

test("accepts only small JPG, PNG or WebP photos", () => {
  assert.equal(checkImageFile({ type: "image/webp", size: 1000 }), null);
  assert.ok(checkImageFile({ type: "image/svg+xml", size: 1000 }));
  assert.ok(checkImageFile({ type: "image/jpeg", size: 6 * 1024 * 1024 }));
});

test("rejects an image ID this app did not create", () => {
  const result = readProductForm(form({ name: "Kaju Katli", price: "450", description: "Fresh sweet, 500 grams.", image: "../other" }));
  assert.deepEqual(Object.keys(result.errors), ["image"]);
});

test("signs Cloudinary parameters in sorted order", () => {
  // Example from Cloudinary's signature documentation.
  assert.equal(signParams({ timestamp: "1315060510", public_id: "sample_image" }, "abcd"), "b4ad47fb4e25c7bf5f92a20089f9db59bc302313");
});

test("accepts an ImageKit photo and rejects a path outside the products folder", () => {
  const product = { name: "Kaju Katli", price: "450", description: "Fresh sweet, 500 grams.", imageFileId: "6673f8a1c2d3e4f5a6b7c8d9" };
  assert.equal(readProductForm(form({ ...product, image: "/products/kaju_Ab1.jpg" })).ok, true);
  assert.equal(readProductForm(form({ ...product, image: "/other/kaju.jpg" })).ok, false);
});

test("accepts a Netlify Blobs photo name", () => {
  const image = "netlify/3f2b8c1a-9d4e-4f6a-8b2c-1a2b3c4d5e6f.webp";
  assert.equal(readProductForm(form({ name: "Kaju Katli", price: "450", description: "Fresh sweet, 500 grams.", image })).ok, true);
});
