/** Estado del formulario de alta de rancho (no va en archivos `use server`). */
export type CreateRanchState = {
  error: string | null;
  success?: boolean;
};

export const createRanchInitialState: CreateRanchState = { error: null };
