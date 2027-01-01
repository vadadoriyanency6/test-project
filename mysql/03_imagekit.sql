-- Set only for photos stored in ImageKit (needed to delete them). NULL means Cloudinary.
ALTER TABLE products ADD COLUMN image_file_id VARCHAR(64) NULL AFTER image;
