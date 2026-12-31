export type Product = {
  id: number;
  name: string;
  slug: string;
  price: number;
  description: string;
  updatedAt: Date;
};

export type ProductInput = Pick<Product, "name" | "price" | "description">;

export type FormState = {
  errors?: Partial<Record<keyof ProductInput, string>>;
  values?: Record<keyof ProductInput, string>;
};
