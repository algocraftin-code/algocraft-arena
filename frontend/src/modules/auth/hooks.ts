"use client";

import { useCallback, useEffect, useState } from "react";
import { getStoredToken, setStoredToken } from "@/lib/api";
import { fetchMe } from "@/modules/auth/api";
import type { UserProfile } from "@/modules/auth/types";

export function useAuth() {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    const token = getStoredToken();
    if (!token) {
      setUser(null);
      setLoading(false);
      return;
    }
    try {
      const profile = await fetchMe();
      setUser(profile);
    } catch {
      setStoredToken(null);
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    const load = async () => {
      const token = getStoredToken();
      if (!token) {
        if (active) {
          setUser(null);
          setLoading(false);
        }
        return;
      }
      try {
        const profile = await fetchMe();
        if (active) setUser(profile);
      } catch {
        setStoredToken(null);
        if (active) setUser(null);
      } finally {
        if (active) setLoading(false);
      }
    };
    const timer = setTimeout(() => {
      void load();
    }, 0);
    const handler = () => void refresh();
    window.addEventListener("algocraft-auth", handler);
    return () => {
      active = false;
      clearTimeout(timer);
      window.removeEventListener("algocraft-auth", handler);
    };
  }, [refresh]);

  const logout = () => {
    setStoredToken(null);
    setUser(null);
  };

  return { user, loading, refresh, logout };
}
