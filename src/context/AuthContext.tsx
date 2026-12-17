import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  useCallback,
  type ReactNode,
} from 'react';
import type { Session, User } from '@supabase/supabase-js';
import { supabase } from '@/lib/supabase';
import type { Profile, UserRole } from '@/lib/types';

interface AuthContextValue {
  session: Session | null;
  user: User | null;
  profile: Profile | null;
  loading: boolean;
  signUp: (opts: {
    email: string;
    password: string;
    role: Exclude<UserRole, 'admin'>;
    fullName: string;
    phone: string;
    dateOfBirth: string;
    guardianName?: string;
    guardianPhone?: string;
    guardianConsent?: boolean;
    organizationName?: string;
  }) => Promise<{ error: string | null }>;
  signIn: (email: string, password: string) => Promise<{ error: string | null }>;
  signOut: () => Promise<void>;
  refreshProfile: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);

  const loadProfile = useCallback(async (userId: string) => {
    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', userId)
      .maybeSingle();
    if (!error) setProfile((data as Profile) ?? null);
  }, []);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session);
      if (data.session?.user) {
        (async () => await loadProfile(data.session.user.id))();
      }
      setLoading(false);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, nextSession) => {
      setSession(nextSession);
      if (nextSession?.user) {
        (async () => await loadProfile(nextSession.user.id))();
      } else {
        setProfile(null);
      }
      if (event === 'SIGNED_OUT') setProfile(null);
    });

    return () => subscription.unsubscribe();
  }, [loadProfile]);

  const signUp = useCallback<AuthContextValue['signUp']>(
    async (opts) => {
      const { error } = await supabase.auth.signUp({
        email: opts.email,
        password: opts.password,
        options: {
          data: {
            role: opts.role,
            full_name: opts.fullName,
            phone: opts.phone,
            date_of_birth: opts.dateOfBirth,
            guardian_name: opts.guardianName ?? '',
            guardian_phone: opts.guardianPhone ?? '',
            guardian_consent: opts.guardianConsent ? 'true' : 'false',
            organization_name: opts.organizationName ?? '',
          },
        },
      });
      if (error) return { error: friendlyAuthError(error.message) };
      return { error: null };
    },
    []
  );

  const signIn = useCallback(async (email: string, password: string) => {
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) return { error: friendlyAuthError(error.message) };
    return { error: null };
  }, []);

  const signOut = useCallback(async () => {
    await supabase.auth.signOut();
    setProfile(null);
  }, []);

  const refreshProfile = useCallback(async () => {
    if (session?.user) await loadProfile(session.user.id);
  }, [session, loadProfile]);

  const value = useMemo(
    () => ({
      session,
      user: session?.user ?? null,
      profile,
      loading,
      signUp,
      signIn,
      signOut,
      refreshProfile,
    }),
    [session, profile, loading, signUp, signIn, signOut, refreshProfile]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}

function friendlyAuthError(message: string): string {
  if (message.includes('already registered')) {
    return 'This email already has an account. Please log in instead.';
  }
  if (message.includes('password')) {
    return 'Password must be at least 6 characters.';
  }
  if (message.includes('Invalid login credentials')) {
    return 'Incorrect email or password. Please try again.';
  }
  if (message.toLowerCase().includes('rate limit')) {
    return 'Too many attempts. Please wait a minute and try again.';
  }
  return message;
}
