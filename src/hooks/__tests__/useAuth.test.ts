import { describe, it, expect, beforeEach } from "vitest";
import { renderHook, act } from "@testing-library/react";
import { useAuth } from "../useAuth";
import { MOCK_PETS } from "@/data/mock-pets";

describe("useAuth", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it("tracks pending target pet, signs in via email/google, persists session, and signs out", () => {
    const { result } = renderHook(() => useAuth());
    const targetPet = MOCK_PETS[0];

    expect(result.current.isAuthenticated).toBe(false);

    act(() => result.current.openAuthModal(targetPet));
    expect(result.current.isAuthModalOpen).toBe(true);
    expect(result.current.pendingPetToSave?.id).toBe(targetPet.id);

    act(() => result.current.signIn("email", "alex.chen@example.com"));
    expect(result.current.isAuthenticated).toBe(true);
    expect(result.current.isAuthModalOpen).toBe(false);
    expect(result.current.user?.email).toBe("alex.chen@example.com");

    // Re-mounting restores session from localStorage
    const { result: reloaded } = renderHook(() => useAuth());
    expect(reloaded.current.isAuthenticated).toBe(true);
    expect(reloaded.current.user?.email).toBe("alex.chen@example.com");

    act(() => result.current.signOut());
    expect(result.current.isAuthenticated).toBe(false);
    expect(localStorage.getItem("adoptionmatch_user_session")).toBeNull();
  });
});
