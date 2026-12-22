import { createSlice, PayloadAction } from "@reduxjs/toolkit";

export interface User {
  name: string;
  email: string;
  /** Playing without an account. Guests have no email address. */
  isGuest: boolean;
  /** False for people who only sign in with Google. */
  hasPassword: boolean;
}

interface UserState {
  /** "loading" until Firebase has restored the session after a page load. */
  status: "loading" | "ready";
  user: User | null;
}

const initialState: UserState = { status: "loading", user: null };

const userSlice = createSlice({
  name: "user",
  initialState,
  reducers: {
    setUser: (_state, action: PayloadAction<User | null>): UserState => ({
      status: "ready",
      user: action.payload,
    }),
  },
});

export const { setUser } = userSlice.actions;

export const selectUser = (state: { user: UserState }) => state.user.user;
export const selectUserLoading = (state: { user: UserState }) => state.user.status === "loading";

export default userSlice.reducer;
