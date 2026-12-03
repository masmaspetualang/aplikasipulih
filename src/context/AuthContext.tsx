import React, { createContext, useContext, useEffect, useState } from 'react';
import { Session, User } from '@supabase/supabase-js';
import { supabase } from '@/lib/supabase';
import { ProfileRow, UserRole } from '@/types/database';

// ─── Context Types ────────────────────────────────────────────────────────────

interface AuthContextType {
  // State
  user: User | null;
  profile: ProfileRow | null;
  role: UserRole | null;
  session: Session | null;
  loading: boolean;
  // Actions
  signIn: (email: string, password: string) => Promise<{ error: string | null }>;
  signUp: (email: string, password: string, fullName: string) => Promise<{ error: string | null; authenticated: boolean }>;
  signOut: () => Promise<void>;
  forgotPassword: (email: string) => Promise<{ error: string | null }>;
  refreshProfile: () => Promise<void>;
  updateProfileData: (updates: Partial<Pick<ProfileRow, 'full_name' | 'phone' | 'avatar_url'>>) => Promise<{ error: string | null }>;
  // Legacy compat helpers (used in old screens)
  isAuthenticated: boolean;
  login: (email: string, password: string) => Promise<boolean>;
  register: (name: string, email: string, password: string) => Promise<boolean>;
  logout: () => void;
  updateProfile: (updates: Partial<{ fullName: string; phone: string }>) => void;
  updateNotifications: (updates: Record<string, unknown>) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

// ─── Provider ─────────────────────────────────────────────────────────────────

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<ProfileRow | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);

  // ── Fetch profile from DB ──────────────────────────────────────────────────
  const fetchProfile = async (userId: string): Promise<ProfileRow | null> => {
    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', userId)
      .single();

    if (error) {
      console.warn('[AuthContext] fetchProfile error:', error.message);
      return null;
    }
    return data as ProfileRow;
  };

  // ── On mount: listen to auth state changes ─────────────────────────────────
  useEffect(() => {
    let active = true;
    let profileRequest = 0;
    let profileUserId: string | null = null;

    // Keep this callback synchronous. Supabase auth calls made while its auth
    // lock is held can block later requests, including sign-in and profile reads.
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, s) => {
      if (!active) return;

      setSession(s);
      setUser(s?.user ?? null);

      if (!s?.user) {
        profileRequest += 1;
        profileUserId = null;
        setProfile(null);
        setLoading(false);
        return;
      }

      const userId = s.user.id;
      if (profileUserId === userId) return;

      profileUserId = userId;
      const requestId = ++profileRequest;
      setProfile(null);
      setLoading(true);

      // Defer the database request until after Supabase has released its auth lock.
      setTimeout(() => {
        void fetchProfile(userId)
          .then((nextProfile) => {
            if (active && profileRequest === requestId) setProfile(nextProfile);
          })
          .catch((error: unknown) => {
            console.warn('[AuthContext] profile load failed:', error);
          })
          .finally(() => {
            if (active && profileRequest === requestId) setLoading(false);
          });
      }, 0);
    });

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, []);

  // ── signIn ─────────────────────────────────────────────────────────────────
  const signIn = async (email: string, password: string): Promise<{ error: string | null }> => {
    const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
    if (error) return { error: error.message };
    return { error: null };
  };

  // ── signUp ─────────────────────────────────────────────────────────────────
  const signUp = async (
    email: string,
    password: string,
    fullName: string
  ): Promise<{ error: string | null; authenticated: boolean }> => {
    const { data, error } = await supabase.auth.signUp({
      email: email.trim(),
      password,
      options: {
        data: { full_name: fullName.trim() },
      },
    });
    if (error) return { error: error.message, authenticated: false };
    return { error: null, authenticated: Boolean(data.session) };
  };

  // ── signOut ────────────────────────────────────────────────────────────────
  const signOut = async () => {
    const { error } = await supabase.auth.signOut();
    if (error) throw error;
    setProfile(null);
    setUser(null);
    setSession(null);
  };

  // ── forgotPassword ─────────────────────────────────────────────────────────
  const forgotPassword = async (email: string): Promise<{ error: string | null }> => {
    const { error } = await supabase.auth.resetPasswordForEmail(email.trim());
    if (error) return { error: error.message };
    return { error: null };
  };

  // ── refreshProfile ─────────────────────────────────────────────────────────
  const refreshProfile = async () => {
    if (!user) return;
    const p = await fetchProfile(user.id);
    setProfile(p);
  };

  // ── updateProfileData ──────────────────────────────────────────────────────
  const updateProfileData = async (
    updates: Partial<Pick<ProfileRow, 'full_name' | 'phone' | 'avatar_url'>>
  ): Promise<{ error: string | null }> => {
    if (!user) return { error: 'Tidak ada sesi pengguna.' };
    const { error } = await supabase
      .from('profiles')
      .update({ ...updates, updated_at: new Date().toISOString() })
      .eq('id', user.id);
    if (error) return { error: error.message };
    await refreshProfile();
    return { error: null };
  };

  // ── Legacy compat wrappers ─────────────────────────────────────────────────
  const login = async (email: string, password: string): Promise<boolean> => {
    const { error } = await signIn(email, password);
    return !error;
  };

  const register = async (name: string, email: string, password: string): Promise<boolean> => {
    const { error } = await signUp(email, password, name);
    return !error;
  };

  const logout = () => { signOut(); };

  const updateProfile = (updates: Partial<{ fullName: string; phone: string }>) => {
    if (!updates) return;
    const mapped: Partial<Pick<ProfileRow, 'full_name' | 'phone'>> = {};
    if (updates.fullName) mapped.full_name = updates.fullName;
    if (updates.phone) mapped.phone = updates.phone;
    updateProfileData(mapped);
  };

  const updateNotifications = (_updates: Record<string, unknown>) => {
    // Notification preferences are stored locally (device-side) in this version
    // Could be extended to store in a user_settings table later
  };

  const role = profile?.role ?? null;

  return (
    <AuthContext.Provider
      value={{
        user,
        profile,
        role,
        session,
        loading,
        signIn,
        signUp,
        signOut,
        forgotPassword,
        refreshProfile,
        updateProfileData,
        // legacy compat
        isAuthenticated: !!user,
        login,
        register,
        logout,
        updateProfile,
        updateNotifications,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

// ─── Hook ─────────────────────────────────────────────────────────────────────

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within AuthProvider');
  return context;
};
