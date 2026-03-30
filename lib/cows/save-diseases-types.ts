export type SaveCowDiseasesState = {
  error: string | null;
  success?: boolean;
};

export const saveCowDiseasesInitialState: SaveCowDiseasesState = { error: null };
