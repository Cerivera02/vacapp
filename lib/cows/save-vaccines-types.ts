export type SaveCowVaccinesState = {
  error: string | null;
  success?: boolean;
};

export const saveCowVaccinesInitialState: SaveCowVaccinesState = { error: null };
