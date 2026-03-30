export type RegisterRanchUserState = {
  error: string | null;
  success?: boolean;
};

export const registerRanchUserInitialState: RegisterRanchUserState = {
  error: null,
};
