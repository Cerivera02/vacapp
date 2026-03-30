/**
 * Secreto para firmar JWT de sesión (AUTH_SECRET en .env).
 * Debe tener al menos 32 caracteres.
 */
export function getAuthSecretKey(): Uint8Array {
  const raw = process.env.AUTH_SECRET?.trim();
  if (!raw || raw.length < 32) {
    throw new Error(
      "AUTH_SECRET debe estar definida y tener al menos 32 caracteres."
    );
  }
  return new TextEncoder().encode(raw);
}
