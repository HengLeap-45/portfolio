import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { onAuthStateChanged, signInWithPopup, signOut, User } from 'firebase/auth';
import { auth, googleProvider, testConnection } from '../firebase';
import {
  checkIsUserAdmin,
  ensureUserProfile,
  listSavedProjects,
  toggleSavedProjectRemote,
} from '../services/firestoreService';
import { UserProfile } from '../types';

interface AuthContextValue {
  user: User | null;
  profile: UserProfile | null;
  isAdmin: boolean;
  authReady: boolean;
  authBusy: boolean;
  needsOnboarding: boolean;
  savedIds: Set<string>;
  signInWithGoogle: () => Promise<{ isNew: boolean; displayName: string }>;
  logout: () => Promise<void>;
  refreshProfile: () => Promise<void>;
  dismissOnboarding: () => void;
  toggleSaveProject: (projectId: string, projectTitle: string) => Promise<boolean>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

function loadLocalSaved(): string[] {
  try {
    const raw = localStorage.getItem('savedProjects');
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed.filter((x): x is string => typeof x === 'string') : [];
  } catch {
    return [];
  }
}

function storeLocalSaved(ids: Set<string>) {
  try {
    localStorage.setItem('savedProjects', JSON.stringify([...ids]));
  } catch {
    // Ignore restricted storage
  }
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [authReady, setAuthReady] = useState(false);
  const [authBusy, setAuthBusy] = useState(false);
  const [needsOnboarding, setNeedsOnboarding] = useState(false);
  const [savedIds, setSavedIds] = useState<Set<string>>(() => new Set(loadLocalSaved()));

  useEffect(() => {
    void testConnection();
  }, []);

  const inFlightHydrateRef = useRef<{
    uid: string;
    promise: Promise<{ isNew: boolean; displayName: string }>;
  } | null>(null);

  const hydrateUser = useCallback(async (firebaseUser: User | null, promptOnboarding = false) => {
    if (!firebaseUser) {
      inFlightHydrateRef.current = null;
      setUser(null);
      setProfile(null);
      setIsAdmin(false);
      setNeedsOnboarding(false);
      setSavedIds(new Set(loadLocalSaved()));
      return { isNew: false, displayName: '' };
    }
    const existing = inFlightHydrateRef.current;
    if (existing && existing.uid === firebaseUser.uid) {
      const result = await existing.promise;
      if (result.isNew && promptOnboarding) {
        setNeedsOnboarding(true);
      }
      return result;
    }
    setUser(firebaseUser);
    let run: Promise<{ isNew: boolean; displayName: string }> | null = null;
    run = (async () => {
      try {
        const [{ profile: nextProfile, isNew }, adminFlag] = await Promise.all([
          ensureUserProfile(firebaseUser),
          checkIsUserAdmin(firebaseUser),
        ]);
        setProfile(nextProfile);
        setIsAdmin(adminFlag);
        if (isNew && promptOnboarding) {
          setNeedsOnboarding(true);
        }
        const remoteSaved = await listSavedProjects(firebaseUser.uid);
        const merged = new Set(remoteSaved);
        setSavedIds(merged);
        storeLocalSaved(merged);
        return { isNew, displayName: nextProfile.displayName };
      } catch (err) {
        console.error('Failed to hydrate user profile:', err);
        setProfile(null);
        setIsAdmin(false);
        if (promptOnboarding) throw err;
        return { isNew: false, displayName: firebaseUser.displayName || 'User' };
      } finally {
        if (inFlightHydrateRef.current?.promise === run) {
          inFlightHydrateRef.current = null;
        }
      }
    })();
    inFlightHydrateRef.current = { uid: firebaseUser.uid, promise: run };
    return run;
  }, []);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      await hydrateUser(firebaseUser, false);
      setAuthReady(true);
    });
    return unsubscribe;
  }, [hydrateUser]);

  const signInWithGoogle = useCallback(async () => {
    setAuthBusy(true);
    try {
      const result = await signInWithPopup(auth, googleProvider);
      return await hydrateUser(result.user, true);
    } finally {
      setAuthBusy(false);
    }
  }, [hydrateUser]);

  const logout = useCallback(async () => {
    setAuthBusy(true);
    try {
      await signOut(auth);
      setProfile(null);
      setIsAdmin(false);
      setNeedsOnboarding(false);
    } finally {
      setAuthBusy(false);
    }
  }, []);

  const refreshProfile = useCallback(async () => {
    if (auth.currentUser) {
      await hydrateUser(auth.currentUser, false);
    }
  }, [hydrateUser]);

  const dismissOnboarding = useCallback(() => setNeedsOnboarding(false), []);

  const toggleSaveProject = useCallback(
    async (projectId: string, projectTitle: string) => {
      const willSave = !savedIds.has(projectId);
      setSavedIds((prev) => {
        const next = new Set(prev);
        if (willSave) next.add(projectId);
        else next.delete(projectId);
        storeLocalSaved(next);
        return next;
      });
      if (user) {
        try {
          await toggleSavedProjectRemote(user.uid, projectId, projectTitle, willSave);
        } catch (err) {
          // Revert on failure
          setSavedIds((prev) => {
            const next = new Set(prev);
            if (willSave) next.delete(projectId);
            else next.add(projectId);
            storeLocalSaved(next);
            return next;
          });
          throw err;
        }
      }
      return willSave;
    },
    [savedIds, user],
  );

  const value = useMemo(
    () => ({
      user,
      profile,
      isAdmin,
      authReady,
      authBusy,
      needsOnboarding,
      savedIds,
      signInWithGoogle,
      logout,
      refreshProfile,
      dismissOnboarding,
      toggleSaveProject,
    }),
    [
      user,
      profile,
      isAdmin,
      authReady,
      authBusy,
      needsOnboarding,
      savedIds,
      signInWithGoogle,
      logout,
      refreshProfile,
      dismissOnboarding,
      toggleSaveProject,
    ],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
