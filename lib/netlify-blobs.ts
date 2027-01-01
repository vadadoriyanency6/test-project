import { getStore } from "@netlify/blobs";

const store = () => getStore("product-images");

export const save = (key: string, file: Blob) => store().set(key, file);
export const read = (key: string) => store().get(key, { type: "arrayBuffer" });
export const remove = (key: string) => store().delete(key);