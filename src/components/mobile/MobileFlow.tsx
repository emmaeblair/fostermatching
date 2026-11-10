"use client";

import { Pet, Species } from "@/types/pet";
import { User } from "@/types/auth";
import { UserLocation } from "@/hooks/usePetDeck";
import { PetCard } from "@/components/PetCard";
import { SessionTray } from "@/components/SessionTray";
import { LocationDropdown } from "@/components/location/LocationDropdown";
import { RotateCcw, LogIn, MapPin } from "lucide-react";
import { useState } from "react";

interface MobileFlowProps {
  activePet?: Pet;
  isDeckEmpty: boolean;
  savedPets: Pet[];
  selectedSpecies: Species | "all";
  onSelectSpecies: (species: Species | "all") => void;
  onPass: () => void;
  onSave: () => void;
  onRestart: () => void;
  toastMessage: string | null;
  onViewProfile: (pet: Pet) => void;
  isApplied: (petId: string) => boolean;
  onOpenDrop?: () => void;
  user?: User | null;
  isAuthenticated?: boolean;
  onOpenSignIn?: () => void;
  onOpenDashboard?: () => void;
  userLocation?: UserLocation | null;
  onChangeLocation?: () => void;
  onUpdateLocation?: (loc: UserLocation) => void;
  canUndo?: boolean;
  onUndo?: () => void;
  currentNumber?: number;
  totalNumber?: number;
}

export function MobileFlow({
  activePet,
  isDeckEmpty,
  savedPets,
  selectedSpecies,
  onSelectSpecies,
  onPass,
  onSave,
  onRestart,
  toastMessage,
  onViewProfile,
  isApplied,
  onOpenDrop,
  user,
  isAuthenticated,
  onOpenSignIn,
  onOpenDashboard,
  userLocation,
  onChangeLocation,
  onUpdateLocation,
  canUndo,
  onUndo,
  currentNumber,
  totalNumber,
}: MobileFlowProps) {
  const [isLocationDropdownOpen, setIsLocationDropdownOpen] = useState(false);
  return (
    <main className="min-h-screen px-4 py-4 flex flex-col justify-between max-w-sm mx-auto bg-biscuit selection:bg-candy selection:text-white">
      {/* Top Mobile Bar */}
      <header className="flex items-center justify-between pb-2 gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <div className="w-8 h-8 rounded-xl bg-white text-periwinkle flex items-center justify-center text-sm shadow-md border border-white/40 font-black shrink-0">
            🐾
          </div>
          <h1 className="font-extrabold text-base tracking-tight text-white truncate">
            AdoptionMatch
          </h1>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          {isAuthenticated && user ? (
            <button
              type="button"
              onClick={onOpenDashboard}
              className="px-2.5 py-1 rounded-full bg-white/95 text-cocoa text-xs font-black shadow-xs"
              title="View your saved pack dashboard"
            >
              Pack ({savedPets.length})
            </button>
          ) : (
            <button
              type="button"
              onClick={onOpenSignIn}
              className="px-2.5 py-1 rounded-full bg-white/95 text-cocoa text-xs font-black shadow-xs flex items-center gap-1"
            >
              <LogIn className="w-3 h-3 text-sunset" />
              <span>Sign In</span>
            </button>
          )}

          {/* Mini Species Toggle */}
          <div className="flex items-center gap-1 bg-white/95 p-0.5 rounded-full border border-white/20 text-xs font-bold shadow-sm">
          <button
            onClick={() => onSelectSpecies("all")}
            className={`px-2.5 py-1 rounded-full transition-all ${
              selectedSpecies === "all" ? "bg-sunset text-white shadow-xs" : "text-cocoa"
            }`}
          >
            All
          </button>
          <button
            onClick={() => onSelectSpecies("dog")}
            className={`px-2.5 py-1 rounded-full transition-all ${
              selectedSpecies === "dog" ? "bg-sunset text-white shadow-xs" : "text-cocoa"
            }`}
          >
            🐶
          </button>
            <button
              onClick={() => onSelectSpecies("cat")}
              className={`px-2.5 py-1 rounded-full transition-all ${
                selectedSpecies === "cat" ? "bg-sunset text-white shadow-xs" : "text-cocoa"
              }`}
            >
              🐱
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Location Bar */}
      <div className="relative pb-1 px-1">
        <button
          type="button"
          onClick={() => setIsLocationDropdownOpen((prev) => !prev)}
          className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/20 hover:bg-white/30 text-white text-xs font-black backdrop-blur-sm border border-white/25 active:scale-95 transition-all"
          title="Change search location"
          aria-expanded={isLocationDropdownOpen}
        >
          <MapPin className="w-3.5 h-3.5 text-buttercup shrink-0" />
          <span>{userLocation ? `${userLocation.city}, ${userLocation.state} (${userLocation.radiusMiles}mi)` : "Seattle, WA • 25mi"}</span>
          <span className="text-white/70 underline underline-offset-2 ml-0.5 font-bold">Edit</span>
        </button>

        {onUpdateLocation && (
          <LocationDropdown
            isOpen={isLocationDropdownOpen}
            onClose={() => setIsLocationDropdownOpen(false)}
            currentLocation={userLocation || null}
            onSaveLocation={onUpdateLocation}
          />
        )}
      </div>

      {/* Toast */}
      <div className="h-6 flex items-center justify-center">
        {toastMessage && (
          <div className="text-xs font-extrabold px-3.5 py-1 rounded-full bg-white text-cocoa shadow-lg border border-cocoa/20 animate-fade-in">
            {toastMessage}
          </div>
        )}
      </div>

      {/* Main Deck Container */}
      <div className="flex-1 flex flex-col justify-center my-auto py-1">
        {!isDeckEmpty && activePet ? (
          <PetCard
            pet={activePet}
            isApplied={isApplied(activePet.id)}
            onPass={onPass}
            onSave={onSave}
            onViewProfile={() => onViewProfile(activePet)}
            canUndo={canUndo}
            onUndo={onUndo}
            currentNumber={currentNumber}
            totalNumber={totalNumber}
          />
        ) : (
          <div className="bg-white rounded-[32px] p-6 text-center shadow-xl border border-cocoa/15 space-y-4 my-auto text-cocoa">
            <div className="w-14 h-14 rounded-full bg-mango text-white mx-auto flex items-center justify-center text-2xl shadow-sm">
              🎉
            </div>
            <div className="space-y-1">
              <h2 className="text-xl font-extrabold tracking-tight">Deck Completed!</h2>
              <p className="text-xs text-cocoa-muted font-medium leading-relaxed">
                You saved {savedPets.length} companions to your pack.
              </p>
            </div>
            <button
              type="button"
              onClick={onRestart}
              className="py-2.5 px-4 rounded-full bg-candy text-white text-xs font-extrabold shadow-md flex items-center justify-center gap-2 mx-auto hover:bg-candy-dark transition-all"
            >
              <RotateCcw className="w-4 h-4 text-white" />
              <span>Review Deck Again</span>
            </button>
          </div>
        )}
      </div>

      {/* Bottom Session Tray */}
      <footer className="pt-2">
        <SessionTray 
          savedPets={savedPets} 
          isApplied={isApplied}
          onSelectPet={onViewProfile}
        />
      </footer>
    </main>
  );
}
