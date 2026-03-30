-- branding_photo_path solo existe en information_users, no en users
ALTER TABLE users DROP COLUMN IF EXISTS branding_photo_path;
