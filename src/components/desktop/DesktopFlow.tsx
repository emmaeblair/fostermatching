"use client";

import { useState } from "react";
import { Pet, Species } from "@/types/pet";
import { User } from "@/types/auth";
import { LifestyleFilterState, UserLocation, PetAttributeFilters } from "@/hooks/usePetDeck";
import { PetCard } from "@/components/PetCard";
import { LocalRescuesSidebar } from "@/components/public/LocalRescuesSidebar";
import { LocationDropdown } from "@/components/location/LocationDropdown";
import { PetAttributeFilter } from "@/components/filters/PetAttributeFilter";
import { 
  Sparkles, 
  MapPin, 
  Heart, 
  ExternalLink, 
  RotateCcw, 
  HelpCircle, 
  Keyboard, 
  ChevronRight, 
  ChevronDown,
  Filter,
  LogIn,
  ArrowRight
} from "lucide-react";

const SHELTER_SPEAK_TIPS = [
  {
    term: "Needs patient decompression",
    meaning: "The 3-3-3 Rule: 3 days to stop feeling overwhelmed, 3 weeks to settle into your home routine, and 3 months to realize they are truly safe and home forever.",
    tag: "Essential Rule"
  },
  {
    term: "Velcro companion / Super shadow",
    meaning: "Decoded: Wants to be in whatever room you are in. Will curl under your desk while you work and follow you to the kitchen. Zero personal space, maximum love!",
    tag: "Remote Work Favorite"
  },
  {
    term: "High prey drive / Squirrel enthusiast",
    meaning: "Decoded: Chases anything that scurries! Keep them securely leashed on neighborhood walks and avoid homes with resident cats or free-roaming bunnies.",
    tag: "Safety First"
  },
  {
    term: "Lots of enthusiasm / Big energy",
    meaning: "Decoded: Needs an outlet for their joy! Perfect for runners, hikers, or families with a backyard for daily fetch sessions.",
    tag: "Active Lifestyle"
  }
];

interface DesktopFlowProps {
  activePet?: Pet;
  isDeckEmpty: boolean;
  savedPets: Pet[];
  selectedSpecies: Species | "all";
  onSelectSpecies: (species: Species | "all") => void;
  lifestyleFilters: LifestyleFilterState;
  onToggleLifestyleFilter: (key: keyof LifestyleFilterState) => void;
  onResetFilters: () => void;
  totalCount: number;
  currentIndex: number;
  onPass: () => void;
  onSave: () => void;
  onRestart: () => void;
  toastMessage: string | null;
  onViewProfile: (pet: Pet) => void;
  isApplied: (petId: string) => boolean;
  onOpenDrop?: () => void;
  onOutboundApply?: (pet: Pet) => void;
  user?: User | null;
  isAuthenticated?: boolean;
  onOpenSignIn?: () => void;
  onOpenDashboard?: () => void;
  userLocation?: UserLocation | null;
  onChangeLocation?: () => void;
  onUpdateLocation?: (loc: UserLocation) => void;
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
}

export function DesktopFlow({
  activePet,
  isDeckEmpty,
  savedPets,
  selectedSpecies,
  onSelectSpecies,
  lifestyleFilters,
  onToggleLifestyleFilter,
  onResetFilters,
  totalCount,
  currentIndex,
  onPass,
  onSave,
  onRestart,
  toastMessage,
  onViewProfile,
  isApplied,
  onOpenDrop,
  onOutboundApply,
  user,
  isAuthenticated,
  onOpenSignIn,
  onOpenDashboard,
  userLocation,
  onChangeLocation,
  onUpdateLocation,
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
}: DesktopFlowProps) {
  const [tipIndex, setTipIndex] = useState(0);
  const [isLocationDropdownOpen, setIsLocationDropdownOpen] = useState(false);

  const appliedCount = savedPets.filter((p) => isApplied(p.id)).length;
  const currentTip = SHELTER_SPEAK_TIPS[tipIndex];

  const hasActiveFilters = 
    selectedSpecies !== "all" || 
    lifestyleFilters.apartmentOnly || 
    lifestyleFilters.catFriendlyOnly || 
    lifestyleFilters.dogFriendlyOnly;

  return (
    <div className="min-h-screen bg-biscuit px-6 sm:px-8 py-6 sm:py-7 flex flex-col justify-between max-w-7xl mx-auto selection:bg-candy selection:text-white">
      {/* Top Desktop Navigation */}
      <header className="flex items-center justify-between pb-5 border-b border-white/20">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-2xl bg-white text-periwinkle flex items-center justify-center text-xl shadow-md border border-white/40 font-black">
            🐾
          </div>
          <div>
            <h1 className="font-extrabold text-2xl tracking-tight text-white">
              AdoptionMatch
            </h1>
            <p className="text-xs font-bold text-white/80">
              Find the companion who fits the rhythm of your day.
            </p>
          </div>
        </div>

        {/* Center: Species Selector Tabs */}
        <div className="flex items-center gap-1.5 bg-white/95 p-1.5 rounded-full shadow-md border border-white/20">
          <button
            onClick={() => onSelectSpecies("all")}
            className={`px-4 py-1.5 rounded-full text-xs font-extrabold transition-all ${
              selectedSpecies === "all"
                ? "bg-sunset text-white shadow-sm"
                : "text-cocoa hover:text-sunset"
            }`}
          >
            All Pets
          </button>
          <button
            onClick={() => onSelectSpecies("dog")}
            className={`px-4 py-1.5 rounded-full text-xs font-extrabold transition-all ${
              selectedSpecies === "dog"
                ? "bg-sunset text-white shadow-sm"
                : "text-cocoa hover:text-sunset"
            }`}
          >
            🐶 Dogs
          </button>
          <button
            onClick={() => onSelectSpecies("cat")}
            className={`px-4 py-1.5 rounded-full text-xs font-extrabold transition-all ${
              selectedSpecies === "cat"
                ? "bg-sunset text-white shadow-sm"
                : "text-cocoa hover:text-sunset"
            }`}
          >
            🐱 Cats
          </button>
        </div>

        {/* Right Actions: Auth Status, Dashboard & Location Badge */}
        <div className="flex items-center gap-2.5">
          <div className="relative">
            <button
              type="button"
              onClick={() => setIsLocationDropdownOpen((prev) => !prev)}
              className="flex items-center gap-1.5 text-xs font-extrabold px-3.5 py-1.5 rounded-full bg-white/95 hover:bg-white text-cocoa shadow-md border border-white/20 transition-all active:scale-95 group cursor-pointer"
              title="Click to adjust your search location or radius"
              aria-expanded={isLocationDropdownOpen}
            >
              <MapPin className="w-3.5 h-3.5 text-sunset group-hover:scale-110 transition-transform" />
              <span>
                {userLocation ? `${userLocation.city}, ${userLocation.state} • ${userLocation.radiusMiles} mi` : "Seattle, WA • 25 mi"}
              </span>
              <ChevronDown className={`w-3.5 h-3.5 text-cocoa/60 group-hover:text-cocoa transition-transform ${isLocationDropdownOpen ? "rotate-180" : ""}`} />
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

          {isAuthenticated && user ? (
            <button
              type="button"
              onClick={onOpenDashboard}
              className="px-3.5 py-1.5 rounded-full bg-white/95 hover:bg-white text-cocoa text-xs font-extrabold shadow-md border border-white/20 transition-all flex items-center gap-2 active:scale-95"
              title="Open your Saved Pack Dashboard"
            >
              <span className="w-5 h-5 rounded-full bg-periwinkle text-white text-xs font-black flex items-center justify-center">
                {user.name.charAt(0)}
              </span>
              <span>My Pack ({savedPets.length})</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={onOpenSignIn}
              className="px-4 py-1.5 rounded-full bg-white/95 hover:bg-white text-cocoa text-xs font-extrabold shadow-md border border-white/20 transition-all flex items-center gap-1.5 active:scale-95"
            >
              <LogIn className="w-3.5 h-3.5 text-sunset" />
              <span>Sign In</span>
            </button>
          )}
        </div>
      </header>

      {/* Floating Toast */}
      <div className="h-7 flex items-center justify-center my-1">
        {toastMessage && (
          <div className="text-xs font-extrabold px-4 py-1.5 rounded-full bg-white text-cocoa shadow-lg animate-fade-in flex items-center gap-2 border border-cocoa/20">
            <Sparkles className="w-3.5 h-3.5 text-candy fill-candy" />
            <span>{toastMessage}</span>
          </div>
        )}
      </div>

      {/* Main Desktop Grid: Rebalanced Hero-First Hierarchy */}
      <main className={`grid grid-cols-12 ${isAuthenticated ? "gap-6" : "gap-8"} items-start my-auto py-2`}>
        
        {/* Left Column (When Authenticated): Filters & Educational Tips */}
        {isAuthenticated && (
          <div className="col-span-12 lg:col-span-3 space-y-4">
            {/* Pet Attribute Filter: Baseline filters for breed, size ranges, male/female, age, color, good with dogs/cats/kids */}
            {attributeFilters && onSetAttributeFilter && onResetAttributeFilters && (
              <PetAttributeFilter
                attributeFilters={attributeFilters}
                onSetFilter={onSetAttributeFilter}
                onResetFilters={onResetAttributeFilters}
                hasActiveFilters={!!hasActiveAttributeFilters}
              />
            )}

            {/* Lifestyle Compatibility Filters */}
            <div className="bg-white/95 rounded-[28px] p-5 shadow-xl border border-cocoa/15 text-cocoa space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Filter className="w-4 h-4 text-cocoa" />
                  <h2 className="font-extrabold text-sm tracking-tight">
                    Lifestyle Compatibility
                  </h2>
                </div>
                {hasActiveFilters && (
                  <button
                    type="button"
                    onClick={onResetFilters}
                    className="text-xs font-extrabold text-sunset hover:underline"
                  >
                    Reset All
                  </button>
                )}
              </div>

              <div className="flex flex-wrap gap-2 pt-0.5">
                <button
                  type="button"
                  onClick={() => onToggleLifestyleFilter("apartmentOnly")}
                  className={`px-3 py-1.5 rounded-full text-xs font-extrabold transition-all flex items-center gap-1.5 border ${
                    lifestyleFilters.apartmentOnly
                      ? "bg-sunset text-white border-sunset shadow-sm"
                      : "bg-slate-100 text-cocoa border-slate-200 hover:bg-slate-200"
                  }`}
                >
                  <span>🏢 Apartment Friendly</span>
                </button>

                <button
                  type="button"
                  onClick={() => onToggleLifestyleFilter("catFriendlyOnly")}
                  className={`px-3 py-1.5 rounded-full text-xs font-extrabold transition-all flex items-center gap-1.5 border ${
                    lifestyleFilters.catFriendlyOnly
                      ? "bg-sunset text-white border-sunset shadow-sm"
                      : "bg-slate-100 text-cocoa border-slate-200 hover:bg-slate-200"
                  }`}
                >
                  <span>🐱 Safe with Cats</span>
                </button>

                <button
                  type="button"
                  onClick={() => onToggleLifestyleFilter("dogFriendlyOnly")}
                  className={`px-3 py-1.5 rounded-full text-xs font-extrabold transition-all flex items-center gap-1.5 border ${
                    lifestyleFilters.dogFriendlyOnly
                      ? "bg-sunset text-white border-sunset shadow-sm"
                      : "bg-slate-100 text-cocoa border-slate-200 hover:bg-slate-200"
                  }`}
                >
                  <span>🐶 Friendly with Dogs</span>
                </button>
              </div>
            </div>

            {/* Interactive Shelter-Speak Decoder Carousel */}
            <div className="bg-white/95 rounded-[28px] p-5 border border-cocoa/15 text-cocoa shadow-xl space-y-2">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-6 h-6 rounded-full bg-mango flex items-center justify-center text-white shadow-xs">
                    <HelpCircle className="w-3.5 h-3.5" />
                  </div>
                  <h3 className="font-extrabold text-xs text-sunset uppercase tracking-wider">
                    Decoder: &ldquo;{currentTip.term}&rdquo;
                  </h3>
                </div>
                <span className="text-xs font-extrabold px-2.5 py-0.5 rounded-full bg-lilac/50 text-cocoa border border-lilac">
                  {currentTip.tag}
                </span>
              </div>

              <p className="text-xs text-cocoa-muted leading-relaxed font-medium pt-1">
                {currentTip.meaning}
              </p>

              <div className="flex items-center justify-between pt-2">
                <span className="text-xs font-bold text-cocoa-muted">
                  Tip {tipIndex + 1} of {SHELTER_SPEAK_TIPS.length}
                </span>
                <button
                  type="button"
                  onClick={() => setTipIndex((prev) => (prev + 1) % SHELTER_SPEAK_TIPS.length)}
                  className="text-xs font-extrabold text-sunset hover:text-sunset-dark flex items-center gap-1 transition-colors"
                >
                  <span>Next Tip</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Center / Hero Column: The Dominant Card Deck & Navigation */}
        <div className={`${isAuthenticated ? "col-span-12 lg:col-span-6" : "col-span-12 lg:col-span-6"} flex flex-col items-center`}>
          {!isDeckEmpty && activePet ? (
            <div className="w-full max-w-lg mx-auto flex flex-col items-center gap-3">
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
                totalNumber={totalCount}
              />

              {/* Keyboard Navigation Tip */}
              <div className="flex items-center gap-2 text-xs font-bold text-white/90 mt-0.5">
                <Keyboard className="w-3.5 h-3.5 text-white/90" />
                <span className="flex items-center gap-1">
                  Use <kbd className="px-1.5 py-0.5 rounded bg-white/20 text-white font-mono shadow-xs border border-white/30">←</kbd> <kbd className="px-1.5 py-0.5 rounded bg-white/20 text-white font-mono shadow-xs border border-white/30">→</kbd> for photos • click card for full profile
                </span>
              </div>
            </div>
          ) : (
            <div className="w-full max-w-lg mx-auto bg-white rounded-[32px] p-8 text-center shadow-xl border border-cocoa/15 space-y-4 my-auto text-cocoa">
              <div className="w-16 h-16 rounded-full bg-mango text-white mx-auto flex items-center justify-center text-3xl shadow-sm">
                🎉
              </div>
              <div className="space-y-1.5">
                <h2 className="text-2xl font-extrabold tracking-tight">Deck Completed!</h2>
                <p className="text-xs font-semibold text-cocoa-muted leading-relaxed">
                  You reviewed all available pets matching your filters. You have <strong>{savedPets.length} companions</strong> saved in your pack!
                </p>
              </div>
              <div className="flex justify-center gap-2 pt-2">
                <button
                  type="button"
                  onClick={onRestart}
                  className="py-3 px-5 rounded-full bg-candy text-white text-xs font-extrabold shadow-md flex items-center justify-center gap-2 hover:bg-candy-dark transition-all"
                >
                  <RotateCcw className="w-4 h-4 text-white" />
                  <span>Review Deck Again</span>
                </button>
                {hasActiveFilters && (
                  <button
                    type="button"
                    onClick={onResetFilters}
                    className="py-3 px-4 rounded-full bg-biscuit/50 hover:bg-biscuit text-cocoa text-xs font-extrabold transition-all border border-cocoa/20"
                  >
                    Reset Filters
                  </button>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Right Column: Public Visitor Local Rescues Sidebar OR Authenticated Saved Pack */}
        {!isAuthenticated ? (
          <div className="col-span-12 lg:col-span-6 space-y-5">
            <LocalRescuesSidebar onOpenSignIn={onOpenSignIn!} />
          </div>
        ) : (
          <div className="col-span-12 lg:col-span-3">
              <div className="bg-white/95 rounded-[28px] p-5 shadow-xl border border-cocoa/15 text-cocoa flex flex-col max-h-[calc(100vh-140px)] sticky top-6">
                {/* Header */}
                <div className="flex items-center justify-between pb-3 border-b border-cocoa/10">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-xl bg-candy/15 text-candy flex items-center justify-center font-bold">
                      <Heart className="w-4 h-4 text-candy fill-candy" />
                    </div>
                    <div>
                      <h2 className="font-extrabold text-sm tracking-tight text-cocoa">
                        Saved Pack ({savedPets.length})
                      </h2>
                      {appliedCount > 0 && (
                        <p className="text-xs font-black text-sunset">
                          {appliedCount} Applied 💌
                        </p>
                      )}
                    </div>
                  </div>
                </div>

                {/* Vertical List of Saved Pets */}
                <div className="flex-1 overflow-y-auto py-3 space-y-2.5 pr-1">
                  {savedPets.length > 0 ? (
                    savedPets.map((pet) => {
                      const hasApplied = isApplied(pet.id);
                      return (
                        <div
                          key={pet.id}
                          onClick={() => onViewProfile(pet)}
                          className="p-3 rounded-2xl bg-slate-50 hover:bg-slate-100 border border-slate-200/80 transition-all cursor-pointer group flex flex-col gap-2"
                        >
                          <div className="flex items-center gap-2.5">
                            <img
                              src={pet.photos[0]}
                              alt={pet.name}
                              className="w-12 h-12 rounded-xl object-cover shrink-0 shadow-xs group-hover:scale-105 transition-transform"
                            />
                            <div className="min-w-0 flex-1">
                              <div className="flex items-center justify-between gap-1">
                                <h3 className="font-extrabold text-xs text-cocoa truncate">
                                  {pet.name}
                                </h3>
                                {hasApplied && (
                                  <span className="bg-candy text-white text-xs font-black px-1.5 py-0.5 rounded-full shrink-0">
                                    Applied
                                  </span>
                                )}
                              </div>
                              <p className="text-xs text-cocoa-muted font-medium truncate">
                                {pet.breed}
                              </p>
                              <span className="text-xs font-black text-sunset">
                                ★ {pet.matchScore}% Match
                              </span>
                            </div>
                          </div>

                          <div className="flex items-center justify-between pt-1 border-t border-slate-200/60">
                            <span className="text-xs font-bold text-cocoa-muted">
                              {pet.size} • {pet.gender}
                            </span>
                            <a
                              href={pet.shelter.applicationUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              onClick={(e) => {
                                e.stopPropagation();
                                if (!hasApplied) {
                                  onOutboundApply?.(pet);
                                }
                              }}
                              className={`px-2.5 py-1 rounded-xl text-xs font-black transition-colors flex items-center gap-1 shadow-xs ${
                                hasApplied
                                  ? "bg-candy hover:bg-candy-dark text-white"
                                  : "bg-sunset hover:bg-sunset-dark text-white"
                              }`}
                            >
                              <span>{hasApplied ? "Applied" : "Apply"}</span>
                              <ExternalLink className="w-3 h-3" />
                            </a>
                          </div>
                        </div>
                      );
                    })
                  ) : (
                    <div className="py-8 text-center text-cocoa-muted space-y-2">
                      <div className="w-12 h-12 rounded-2xl bg-slate-100 text-cocoa-muted mx-auto flex items-center justify-center text-xl">
                        🐾
                      </div>
                      <p className="text-xs font-bold text-cocoa">Your pack is empty</p>
                      <p className="text-xs font-medium text-cocoa-muted max-w-[200px] mx-auto">
                        Click <strong>Save &amp; Match</strong> on the card deck to shortlist companions here!
                      </p>
                    </div>
                  )}
                </div>

                {/* Footer link to Full Dashboard */}
                {savedPets.length > 0 && onOpenDashboard && (
                  <div className="pt-3 border-t border-cocoa/10">
                    <button
                      type="button"
                      onClick={onOpenDashboard}
                      className="w-full py-2 px-3 rounded-xl bg-slate-100 hover:bg-slate-200 text-cocoa text-xs font-black flex items-center justify-center gap-1.5 transition-colors"
                    >
                      <span>Full Dashboard ({savedPets.length})</span>
                      <ArrowRight className="w-3.5 h-3.5 text-sunset" />
                    </button>
                  </div>
                )}
              </div>
            </div>
        )}

      </main>

      {/* Footer */}
      <footer className="pt-5 border-t border-white/20 flex items-center justify-between text-xs font-bold text-white/80">
        <span>Rescue inventory sourced from public rescue syndication (RescueGroups.org v5 format)</span>
        <span className="font-extrabold text-white">AdoptionMatch</span>
      </footer>
    </div>
  );
}
