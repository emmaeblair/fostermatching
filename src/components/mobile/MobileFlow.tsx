"use client";

import { Pet, Species } from "@/types/pet";
import { User } from "@/types/auth";
import { LifestyleFilterState, UserLocation, PetAttributeFilters } from "@/hooks/usePetDeck";
import { PetCard } from "@/components/PetCard";
import { SessionTray } from "@/components/SessionTray";
import { LocationDropdown } from "@/components/location/LocationDropdown";
import { PetAttributeFilter } from "@/components/filters/PetAttributeFilter";
import { LogIn, MapPin, SlidersHorizontal, X, Filter, Compass, ArrowRight } from "lucide-react";
import { useState } from "react";

interface MobileFlowProps {
  activePet?: Pet;
  isDeckEmpty: boolean;
  savedPets: Pet[];
  selectedSpecies: Species | "all";
  onSelectSpecies: (species: Species | "all") => void;
  onPass: () => void;
  onSave: () => void;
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
  lifestyleFilters?: LifestyleFilterState;
  onToggleLifestyleFilter?: (key: keyof LifestyleFilterState) => void;
  onResetFilters?: () => void;
  attributeFilters?: PetAttributeFilters;
  onSetAttributeFilter?: <K extends keyof PetAttributeFilters>(
    key: K,
    value: PetAttributeFilters[K]
  ) => void;
  onResetAttributeFilters?: () => void;
  hasActiveAttributeFilters?: boolean;
  canUndo?: boolean;
  onUndo?: () => void;
  canPrev?: boolean;
  onPrev?: () => void;
  canNext?: boolean;
  onNext?: () => void;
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
  lifestyleFilters,
  onToggleLifestyleFilter,
  onResetFilters,
  attributeFilters,
  onSetAttributeFilter,
  onResetAttributeFilters,
  hasActiveAttributeFilters,
  canUndo,
  onUndo,
  canPrev,
  onPrev,
  canNext,
  onNext,
  currentNumber,
  totalNumber,
}: MobileFlowProps) {
  const [isLocationDropdownOpen, setIsLocationDropdownOpen] = useState(false);
  const [isFilterDrawerOpen, setIsFilterDrawerOpen] = useState(false);

  const activeLifestyleCount = [
    lifestyleFilters?.apartmentOnly,
    lifestyleFilters?.catFriendlyOnly,
    lifestyleFilters?.dogFriendlyOnly,
  ].filter(Boolean).length;

  const activeFilterCount = activeLifestyleCount + (hasActiveAttributeFilters ? 1 : 0);
  const hasAnyActiveFilters = selectedSpecies !== "all" || activeFilterCount > 0;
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

      {/* Mobile Location & Filter Bar */}
      <div className="relative pb-1 px-1 flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={() => setIsLocationDropdownOpen((prev) => !prev)}
          className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/20 hover:bg-white/30 text-white text-xs font-black backdrop-blur-sm border border-white/25 active:scale-95 transition-all truncate"
          title="Change search location"
          aria-expanded={isLocationDropdownOpen}
        >
          <MapPin className="w-3.5 h-3.5 text-buttercup shrink-0" />
          <span className="truncate">{userLocation ? `${userLocation.city} (${userLocation.radiusMiles}mi)` : "Seattle (25mi)"}</span>
          <span className="text-white/70 underline underline-offset-2 ml-0.5 font-bold shrink-0">Edit</span>
        </button>

        {/* Filter Drawer Trigger Button */}
        <button
          type="button"
          onClick={() => setIsFilterDrawerOpen(true)}
          className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-black shadow-xs border transition-all active:scale-95 shrink-0 ${
            activeFilterCount > 0
              ? "bg-mango text-cocoa border-mango/60 font-black shadow-sm"
              : "bg-white/20 hover:bg-white/30 text-white border-white/25 backdrop-blur-sm"
          }`}
          title="Open filters & preferences drawer"
        >
          <SlidersHorizontal className="w-3.5 h-3.5" />
          <span>Filters</span>
          {activeFilterCount > 0 && (
            <span className="w-4 h-4 rounded-full bg-sunset text-white text-xs font-black flex items-center justify-center">
              {activeFilterCount}
            </span>
          )}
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
            canPrev={canPrev}
            onPrev={onPrev}
            canNext={canNext}
            onNext={onNext}
            currentNumber={currentNumber}
            totalNumber={totalNumber}
            isAuthenticated={isAuthenticated}
          />
        ) : (
          <div className="bg-white rounded-[28px] p-6 text-center shadow-xl border border-cocoa/15 space-y-4 my-auto text-cocoa">
            <div className="w-12 h-12 rounded-2xl bg-periwinkle-light text-periwinkle-dark mx-auto flex items-center justify-center border border-periwinkle/20">
              <Compass className="w-6 h-6" />
            </div>
            <div className="space-y-1.5">
              <h2 className="text-lg font-extrabold tracking-tight text-cocoa">
                {hasAnyActiveFilters && totalNumber === 0
                  ? "No pets match these filters"
                  : "No more pets to look through"}
              </h2>
              <p className="text-xs text-cocoa-muted font-medium leading-relaxed">
                {hasAnyActiveFilters && totalNumber === 0
                  ? `None of the available pets near ${userLocation ? `${userLocation.city} (${userLocation.radiusMiles} mi)` : "your area"} match your current filters. Try clearing a filter or widening your radius.`
                  : `You've seen all available pets near ${userLocation ? `${userLocation.city} (${userLocation.radiusMiles} mi)` : "your area"} for now. Check back soon or widen your search radius.`}
              </p>
            </div>
            <div className="flex flex-col gap-2 pt-1">
              {hasAnyActiveFilters && onResetFilters && (
                <button
                  type="button"
                  onClick={onResetFilters}
                  className="w-full py-2.5 px-4 rounded-full bg-sunset hover:bg-sunset-dark text-white text-xs font-extrabold shadow-sm transition-all active:scale-95"
                >
                  Reset Filters
                </button>
              )}
              {isAuthenticated && savedPets.length > 0 && onOpenDashboard && (
                <button
                  type="button"
                  onClick={onOpenDashboard}
                  className={`w-full py-2.5 px-4 rounded-full text-xs font-extrabold transition-all active:scale-95 inline-flex items-center justify-center gap-1.5 ${
                    hasAnyActiveFilters
                      ? "bg-slate-100 hover:bg-slate-200 text-cocoa border border-slate-200"
                      : "bg-sunset hover:bg-sunset-dark text-white shadow-sm"
                  }`}
                >
                  <span>View Saved Pack ({savedPets.length})</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              )}
              <button
                type="button"
                onClick={() => setIsLocationDropdownOpen(true)}
                className="w-full py-2.5 px-4 rounded-full bg-white hover:bg-slate-50 text-cocoa text-xs font-extrabold border border-cocoa/20 transition-all active:scale-95 inline-flex items-center justify-center gap-1.5"
              >
                <MapPin className="w-3.5 h-3.5 text-sunset" />
                <span>Adjust Search Radius</span>
              </button>
            </div>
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

      {/* Mobile Filter Drawer (Bottom Sheet) */}
      {isFilterDrawerOpen && (
        <div className="fixed inset-0 z-50 flex flex-col justify-end bg-black/60 backdrop-blur-xs animate-fade-in">
          {/* Backdrop click to close */}
          <div 
            className="flex-1" 
            onClick={() => setIsFilterDrawerOpen(false)} 
            aria-hidden="true" 
          />

          {/* Sheet Panel */}
          <div className="bg-white rounded-t-[32px] p-5 shadow-2xl max-h-[85vh] flex flex-col text-cocoa border-t border-slate-200 animate-slide-up">
            {/* Sheet Handle */}
            <div className="w-12 h-1.5 rounded-full bg-slate-300 mx-auto mb-3" />

            {/* Header */}
            <div className="flex items-center justify-between pb-3 border-b border-slate-200">
              <div className="flex items-center gap-2">
                <SlidersHorizontal className="w-4 h-4 text-sunset" />
                <h3 className="font-extrabold text-base text-cocoa">
                  Filters &amp; Preferences
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setIsFilterDrawerOpen(false)}
                className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-cocoa transition-colors"
                aria-label="Close filters drawer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Scrollable Filters Body */}
            <div className="overflow-y-auto py-4 space-y-4 flex-1">
              {/* Pet Attribute Filter */}
              {attributeFilters && onSetAttributeFilter && onResetAttributeFilters && (
                <PetAttributeFilter
                  attributeFilters={attributeFilters}
                  onSetFilter={onSetAttributeFilter}
                  onResetFilters={onResetAttributeFilters}
                  hasActiveFilters={!!hasActiveAttributeFilters}
                />
              )}

              {/* Lifestyle Compatibility Filters */}
              {lifestyleFilters && onToggleLifestyleFilter && (
                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-2.5">
                  <div className="flex items-center justify-between">
                    <span className="font-extrabold text-xs text-cocoa flex items-center gap-1.5">
                      <Filter className="w-3.5 h-3.5 text-sunset" />
                      Lifestyle Compatibility
                    </span>
                  </div>
                  <div className="flex flex-wrap gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => onToggleLifestyleFilter("apartmentOnly")}
                      className={`px-3 py-1.5 rounded-full text-xs font-extrabold transition-all border ${
                        lifestyleFilters.apartmentOnly
                          ? "bg-sunset text-white border-sunset shadow-xs"
                          : "bg-white text-cocoa border-slate-200"
                      }`}
                    >
                      🏢 Apartment Friendly
                    </button>
                    <button
                      type="button"
                      onClick={() => onToggleLifestyleFilter("catFriendlyOnly")}
                      className={`px-3 py-1.5 rounded-full text-xs font-extrabold transition-all border ${
                        lifestyleFilters.catFriendlyOnly
                          ? "bg-sunset text-white border-sunset shadow-xs"
                          : "bg-white text-cocoa border-slate-200"
                      }`}
                    >
                      🐱 Safe with Cats
                    </button>
                    <button
                      type="button"
                      onClick={() => onToggleLifestyleFilter("dogFriendlyOnly")}
                      className={`px-3 py-1.5 rounded-full text-xs font-extrabold transition-all border ${
                        lifestyleFilters.dogFriendlyOnly
                          ? "bg-sunset text-white border-sunset shadow-xs"
                          : "bg-white text-cocoa border-slate-200"
                      }`}
                    >
                      🐶 Friendly with Dogs
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Sheet Footer */}
            <div className="pt-3 border-t border-slate-200 flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  onResetFilters?.();
                  onResetAttributeFilters?.();
                }}
                className="py-3 px-4 rounded-full bg-slate-100 hover:bg-slate-200 text-cocoa text-xs font-black transition-all"
              >
                Reset
              </button>
              <button
                type="button"
                onClick={() => setIsFilterDrawerOpen(false)}
                className="flex-1 py-3 px-5 rounded-full bg-sunset hover:bg-sunset-dark text-white text-xs font-black shadow-md transition-all active:scale-95 text-center"
              >
                Show {totalNumber !== undefined ? `${totalNumber} Companions` : "Results"}
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
