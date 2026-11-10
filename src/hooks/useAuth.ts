"use client";

import { useState, useEffect, useCallback } from "react";
import { User, AuthProvider } from "@/types/auth";
import { Pet } from "@/types/pet";

const STORAGE_KEY = "adoptionmatch_user_session";

export function useAuth() {
  const [user, setUser] = useState<User | null>(null);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [pendingPetToSave, setPendingPetToSave] = useState<Pet | null>(null);

  // Restore user session on mount
  useEffect(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        setUser(JSON.parse(stored));
      }
    } catch {
      // Storage unavailable or disabled
    }
  }, []);

  const signIn = useCallback((provider: AuthProvider, customEmail?: string) => {
    let mockUser: User;
    if (provider === "google") {
      mockUser = {
        id: "user_google_123",
        name: "Emma Blair",
        email: "emma.blair@gmail.com",
        avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=120&q=80",
        joinedDate: "Member since Nov 2026",
      };
    } else if (provider === "apple") {
      mockUser = {
        id: "user_apple_456",
        name: "Emma B.",
        email: "emma@privaterelay.appleid.com",
        joinedDate: "Member since Nov 2026",
      };
    } else {
      const email = customEmail?.trim() || "emma@example.com";
      const name = email.split("@")[0].replace(/[._]/g, " ");
      mockUser = {
        id: `user_email_${Date.now()}`,
        name: name.charAt(0).toUpperCase() + name.slice(1),
        email,
        joinedDate: "Member since Nov 2026",
      };
    }

    setUser(mockUser);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(mockUser));
    } catch {
      // Storage unavailable
    }
    setIsAuthModalOpen(false);
    return mockUser;
  }, []);

  const signOut = useCallback(() => {
    setUser(null);
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Storage unavailable
    }
  }, []);

  const openAuthModal = useCallback((targetPet?: Pet) => {
    if (targetPet) {
      setPendingPetToSave(targetPet);
    }
    setIsAuthModalOpen(true);
  }, []);

  const closeAuthModal = useCallback(() => {
    setIsAuthModalOpen(false);
    setPendingPetToSave(null);
  }, []);

  return {
    user,
    isAuthenticated: !!user,
    isAuthModalOpen,
    pendingPetToSave,
    setPendingPetToSave,
    signIn,
    signOut,
    openAuthModal,
    closeAuthModal,
  };
}
