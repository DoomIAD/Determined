import {
  createContext,
  useContext,
  useState,
  type ReactNode,
} from "react";

import type { UserResponse } from "../api/users";

// Information shared between screens.
type UserContextType = {
  user: UserResponse | null;
  setUser: (user: UserResponse | null) => void;
  clearUser: () => void;
};

const UserContext = createContext<UserContextType | undefined>(
  undefined
);

// Wrap the application so every screen can access the user.
export function UserProvider({
  children,
}: {
  children: ReactNode;
}) {
  const [user, setUser] = useState<UserResponse | null>(null);

  const clearUser = () => {
    setUser(null);
  };

  return (
    <UserContext.Provider value={{ user, setUser, clearUser }}>
      {children}
    </UserContext.Provider>
  );
}

// Custom hook for accessing the current user.
export function useUser() {
  const context = useContext(UserContext);

  if (context === undefined) {
    throw new Error("useUser must be used inside UserProvider");
  }

  return context;
}