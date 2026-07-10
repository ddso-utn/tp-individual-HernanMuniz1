import { createContext, useContext, useEffect, useState } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { setAuthToken } from "../api/client";
import * as authApi from "../api/auth.api";

const STORAGE_KEY = "aidoit.session";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  // accounts: every account the user has logged into on this device, so switching
  // between them doesn't require re-entering a password each time.
  const [accounts, setAccounts] = useState([]);
  const [activeUserId, setActiveUserId] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  const activeAccount = accounts.find((a) => a.user.id === activeUserId) || null;
  const user = activeAccount?.user || null;
  const token = activeAccount?.token || null;

  useEffect(() => {
    restoreSession();
  }, []);

  async function restoreSession() {
    try {
      const raw = await AsyncStorage.getItem(STORAGE_KEY);
      if (raw) {
        const saved = JSON.parse(raw);
        setAccounts(saved.accounts || []);
        setActiveUserId(saved.activeUserId || null);
        const active = (saved.accounts || []).find((a) => a.user.id === saved.activeUserId);
        setAuthToken(active?.token || null);
      }
    } finally {
      setIsLoading(false);
    }
  }

  async function persist(nextAccounts, nextActiveUserId) {
    const active = nextAccounts.find((a) => a.user.id === nextActiveUserId) || null;
    setAuthToken(active?.token || null);
    await AsyncStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({ accounts: nextAccounts, activeUserId: nextActiveUserId })
    );
  }

  async function upsertAccount(session) {
    const withoutExisting = accounts.filter((a) => a.user.id !== session.user.id);
    const nextAccounts = [...withoutExisting, session];
    setAccounts(nextAccounts);
    setActiveUserId(session.user.id);
    await persist(nextAccounts, session.user.id);
  }

  async function login(credentials) {
    const session = await authApi.login(credentials);
    await upsertAccount(session);
  }

  async function register(fields) {
    const session = await authApi.register(fields);
    await upsertAccount(session);
  }

  async function switchAccount(userId) {
    if (!accounts.some((a) => a.user.id === userId)) return;
    setActiveUserId(userId);
    await persist(accounts, userId);
  }

  async function logout() {
    const remaining = accounts.filter((a) => a.user.id !== activeUserId);
    const nextActiveUserId = remaining.length ? remaining[0].user.id : null;
    setAccounts(remaining);
    setActiveUserId(nextActiveUserId);
    await persist(remaining, nextActiveUserId);
  }

  async function updateProfile(fields) {
    const { user: updatedUser } = await authApi.updateMe(fields);
    const nextAccounts = accounts.map((a) =>
      a.user.id === updatedUser.id ? { ...a, user: updatedUser } : a
    );
    setAccounts(nextAccounts);
    await persist(nextAccounts, activeUserId);
  }

  const value = {
    user,
    token,
    accounts,
    isLoading,
    login,
    register,
    logout,
    updateProfile,
    switchAccount,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
