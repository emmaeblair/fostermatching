export interface User {
  id: string;
  name: string;
  email: string;
  avatar?: string;
  joinedDate?: string;
}

export type AuthProvider = "google" | "apple" | "email";
