export type Product = {
  id: number;
  name: string;
  slug: string;
  price: number;
  description: string;
  /** Cloudinary public ID or ImageKit file path, or null when the product has no photo. */
  image: string | null;
  /** Set only for ImageKit photos. */
  imageFileId: string | null;
  imageUrl: string | null;
  updatedAt: Date;
};

export type ProductInput = Pick<Product, "name" | "price" | "description" | "image" | "imageFileId">;

export type FormState = {
  errors?: Partial<Record<keyof ProductInput, string>>;
  values?: Record<keyof ProductInput, string>;
};
