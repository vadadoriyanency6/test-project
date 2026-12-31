export const SITE_NAME = "Product Store";
export const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

/** JSON-LD for a <script> tag. "<" is escaped so user text cannot close the tag. */
export function jsonLd(data: object) {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}
