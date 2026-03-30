-- Fecha de nacimiento opcional cuando no se conoce.
ALTER TABLE cows ALTER COLUMN birth_date DROP NOT NULL;
