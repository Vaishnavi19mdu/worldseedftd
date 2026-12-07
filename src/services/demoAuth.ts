export interface DemoAccountProfile {
  id: string;
  name: string;
  email: string;
  createdAtIso: string;
}

export interface DemoAuthSession {
  id: string;
  name: string;
  email: string;
  mode: 'local-demo';
  signedInAtIso: string;
}

export interface LoginInput {
  email: string;
  password: string;
}

export interface SignupInput {
  name: string;
  email: string;
  password: string;
  confirmPassword: string;
}

export interface AuthValidationErrors {
  name?: string;
  email?: string;
  password?: string;
  confirmPassword?: string;
  form?: string;
}

export interface AuthResult {
  ok: boolean;
  session?: DemoAuthSession;
  account?: DemoAccountProfile;
  errors?: AuthValidationErrors;
}

export interface AuthServiceAdapter {
  getActiveSession: () => DemoAuthSession | null;
  listLocalAccounts: () => DemoAccountProfile[];
  signup: (input: SignupInput) => Promise<AuthResult>;
  login: (input: LoginInput) => Promise<AuthResult>;
  logout: () => void;
}

const DEMO_AUTH_STORAGE_KEY = 'worldseed.demo_auth.v1';

interface StoredDemoAuthState {
  accounts: DemoAccountProfile[];
  activeSession: DemoAuthSession | null;
}

/**
 * Ephemeral in-memory password registry for the current browser tab only.
 * Passwords are NEVER written to localStorage or any persistent browser storage.
 */
const ephemeralSessionPasswords = new Map<string, string>();

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

function readAuthStorage(): StoredDemoAuthState {
  try {
    const raw = window.localStorage.getItem(DEMO_AUTH_STORAGE_KEY);
    if (!raw) return { accounts: [], activeSession: null };
    const parsed = JSON.parse(raw) as Partial<StoredDemoAuthState>;
    const accounts = Array.isArray(parsed.accounts)
      ? parsed.accounts.filter(
          (acc): acc is DemoAccountProfile =>
            Boolean(acc && typeof acc.email === 'string' && typeof acc.name === 'string')
        )
      : [];
    const session =
      parsed.activeSession &&
      typeof parsed.activeSession.email === 'string' &&
      typeof parsed.activeSession.name === 'string' &&
      parsed.activeSession.mode === 'local-demo'
        ? parsed.activeSession
        : null;
    return { accounts, activeSession: session };
  } catch {
    return { accounts: [], activeSession: null };
  }
}

function writeAuthStorage(state: StoredDemoAuthState): void {
  try {
    window.localStorage.setItem(DEMO_AUTH_STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Graceful no-op in restricted storage environments
  }
}

export function validateSignupInput(input: SignupInput): AuthValidationErrors {
  const errors: AuthValidationErrors = {};
  const name = input.name.trim();
  const email = normalizeEmail(input.email);

  if (!name) {
    errors.name = 'Please enter your name.';
  } else if (name.length < 2) {
    errors.name = 'Name must be at least 2 characters.';
  }

  if (!email) {
    errors.email = 'Please enter an email address.';
  } else if (!EMAIL_REGEX.test(email)) {
    errors.email = 'Please enter a valid email address.';
  }

  if (!input.password) {
    errors.password = 'Please create a password.';
  } else if (input.password.length < 6) {
    errors.password = 'Password must be at least 6 characters.';
  }

  if (!input.confirmPassword) {
    errors.confirmPassword = 'Please confirm your password.';
  } else if (input.password !== input.confirmPassword) {
    errors.confirmPassword = 'Passwords do not match.';
  }

  return errors;
}

export function validateLoginInput(input: LoginInput): AuthValidationErrors {
  const errors: AuthValidationErrors = {};
  const email = normalizeEmail(input.email);

  if (!email) {
    errors.email = 'Please enter your email address.';
  } else if (!EMAIL_REGEX.test(email)) {
    errors.email = 'Please enter a valid email address.';
  }

  if (!input.password) {
    errors.password = 'Please enter your password.';
  } else if (input.password.length < 6) {
    errors.password = 'Password must be at least 6 characters.';
  }

  return errors;
}

function waitBriefDemoDelay(): Promise<void> {
  return new Promise((resolve) => {
    window.setTimeout(resolve, 260);
  });
}

export const demoAuthService: AuthServiceAdapter = {
  getActiveSession(): DemoAuthSession | null {
    return readAuthStorage().activeSession;
  },

  listLocalAccounts(): DemoAccountProfile[] {
    return readAuthStorage().accounts;
  },

  async signup(input: SignupInput): Promise<AuthResult> {
    const errors = validateSignupInput(input);
    if (Object.keys(errors).length > 0) {
      return { ok: false, errors };
    }

    await waitBriefDemoDelay();

    const email = normalizeEmail(input.email);
    const name = input.name.trim();
    const state = readAuthStorage();

    if (state.accounts.some((acc) => normalizeEmail(acc.email) === email)) {
      return {
        ok: false,
        errors: {
          email: 'A local demo account with this email already exists.',
        },
      };
    }

    const account: DemoAccountProfile = {
      id: `demo_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`,
      name,
      email,
      createdAtIso: new Date().toISOString(),
    };

    ephemeralSessionPasswords.set(email, input.password);
    writeAuthStorage({
      accounts: [...state.accounts, account],
      activeSession: state.activeSession,
    });

    return { ok: true, account };
  },

  async login(input: LoginInput): Promise<AuthResult> {
    const errors = validateLoginInput(input);
    if (Object.keys(errors).length > 0) {
      return { ok: false, errors };
    }

    await waitBriefDemoDelay();

    const email = normalizeEmail(input.email);
    const state = readAuthStorage();
    const matched = state.accounts.find((acc) => normalizeEmail(acc.email) === email);

    if (!matched) {
      return {
        ok: false,
        errors: {
          form: 'No local demo account found for that email. Create an account below.',
        },
      };
    }

    const sessionPassword = ephemeralSessionPasswords.get(email);
    if (sessionPassword !== undefined && sessionPassword !== input.password) {
      return {
        ok: false,
        errors: {
          password: 'Incorrect password for this local demo account.',
        },
      };
    }

    const session: DemoAuthSession = {
      id: matched.id,
      name: matched.name,
      email: matched.email,
      mode: 'local-demo',
      signedInAtIso: new Date().toISOString(),
    };

    writeAuthStorage({
      accounts: state.accounts,
      activeSession: session,
    });

    return { ok: true, session, account: matched };
  },

  logout(): void {
    const state = readAuthStorage();
    // Clear active demo session only; local island progress remains preserved in worldseed.active_world.v1
    writeAuthStorage({
      accounts: state.accounts,
      activeSession: null,
    });
  },
};
