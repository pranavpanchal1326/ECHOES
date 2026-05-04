import { createContext, useContext, useEffect, useState, ReactNode } from "react";
import { User } from "@workspace/api-client-react";
import { useGetCurrentUser, useLogoutUser } from "@workspace/api-client-react";

// Extended user type — includes fields from our enhanced /auth/me endpoint
export interface ExtendedUser extends User {
  memberConfirmed?: boolean;
  adminName?: string | null;
  // familyId and id are inherited from User but re-declared for clarity
  familyId?: string | null;
  id: string;
}

interface AuthContextType {
  user: ExtendedUser | null;
  isLoading: boolean;
  login: (user: ExtendedUser) => void;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<ExtendedUser | null>(null);
  const [isInitializing, setIsInitializing] = useState(true);
  
  const { data: currentUser, isLoading } = useGetCurrentUser({
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    query: { retry: false } as any,
  });

  const logoutMutation = useLogoutUser();

  useEffect(() => {
    if (!isLoading) {
      if (currentUser) {
        setUser(currentUser as ExtendedUser);
      }
      setIsInitializing(false);
    }
  }, [currentUser, isLoading]);

  const login = (newUser: ExtendedUser) => {
    setUser(newUser);
  };

  const logout = async () => {
    try {
      await logoutMutation.mutateAsync();
      setUser(null);
    } catch (e) {
      console.error(e);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isLoading: isInitializing || isLoading,
        login,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
