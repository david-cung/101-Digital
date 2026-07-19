import { createContext } from "react";
import type { UserProfile } from "../api/types";

export const tokenKey = "simpleinvoice.accessToken";

export type AuthContextValue = {
  token: string | null;
  user: UserProfile | null;
  initializing: boolean;
  login: (email: string, password: string) => Promise<void>;
  logout: () => void;
};

export const AuthContext = createContext<AuthContextValue | undefined>(
  undefined,
);
