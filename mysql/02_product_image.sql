-- Cloudinary public ID of the product photo. The file itself is not stored in the database.
ALTER TABLE products ADD COLUMN image VARCHAR(255) NULL AFTER description;
