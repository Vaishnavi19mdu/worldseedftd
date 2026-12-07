import {
  createContext,
  useCallback,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import {
  demoAuthService,
  type AuthResult,
  type DemoAccountProfile,
  type DemoAuthSession,
  type LoginInput,
  type SignupInput,
} from '../services/demoAuth';

interface AuthContextValue {
  session: DemoAuthSession | null;
  accounts: DemoAccountProfile[];
  isAuthenticated: boolean;
  login: (input: LoginInput) => Promise<AuthResult>;
  signup: (input: SignupInput) => Promise<AuthResult>;
  logout: () => void;
}

export const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<DemoAuthSession | null>(() =>
    demoAuthService.getActiveSession()
  );
  const [accounts, setAccounts] = useState<DemoAccountProfile[]>(() =>
    demoAuthService.listLocalAccounts()
  );

  const login = useCallback(async (input: LoginInput) => {
    const result = await demoAuthService.login(input);
    if (result.ok && result.session) {
      setSession(result.session);
    }
    return result;
  }, []);

  const signup = useCallback(async (input: SignupInput) => {
    const result = await demoAuthService.signup(input);
    if (result.ok) {
      setAccounts(demoAuthService.listLocalAccounts());
    }
    return result;
  }, []);

  const logout = useCallback(() => {
    demoAuthService.logout();
    setSession(null);
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      session,
      accounts,
      isAuthenticated: Boolean(session),
      login,
      signup,
      logout,
    }),
    [session, accounts, login, signup, logout]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
