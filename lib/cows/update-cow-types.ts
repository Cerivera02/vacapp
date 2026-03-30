export type UpdateCowState = {
  error: string | null;
  success?: boolean;
};

export const updateCowInitialState: UpdateCowState = { error: null };
