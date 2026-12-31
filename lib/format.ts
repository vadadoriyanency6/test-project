const inr = new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR" });

export function formatPrice(price: number) {
  return inr.format(price);
}

export function slugify(text: string) {
  const slug = text
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
  return slug || "product";
}
