export type CreateCowState = {
  error: string | null;
  success?: boolean;
};

export const createCowInitialState: CreateCowState = { error: null };
