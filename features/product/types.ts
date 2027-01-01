export type Product = {
  id: number;
  name: string;
  slug: string;
  price: number;
  description: string;
  /** Cloudinary public ID, or null when the product has no photo. */
  image: string | null;
  imageUrl: string | null;
  updatedAt: Date;
};

export type ProductInput = Pick<Product, "name" | "price" | "description" | "image">;

export type FormState = {
  errors?: Partial<Record<keyof ProductInput, string>>;
  values?: Record<keyof ProductInput, string>;
};
