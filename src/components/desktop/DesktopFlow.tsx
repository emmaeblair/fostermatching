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
  HelpCircle, 
  Keyboard, 
  ChevronRight, 
  ChevronDown,
  Filter,
  LogIn,
  ArrowRight,
  Compass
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

  const hasAnyActiveFilters = hasActiveFilters || !!hasActiveAttributeFilters;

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
        
        {/* Left Column (When Authenticated): Filters */}
        {isAuthenticated && (
          <div className="col-span-12 lg:col-span-3 space-y-3.5">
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
            <div className="bg-white/95 rounded-[24px] p-4 shadow-xl border border-cocoa/15 text-cocoa space-y-2.5">
              <div className="flex items-center justify-between pb-1.5 border-b border-cocoa/10">
                <div className="flex items-center gap-1.5">
                  <Filter className="w-3.5 h-3.5 text-sunset" />
                  <h2 className="font-extrabold text-xs sm:text-sm tracking-tight">
                    Lifestyle Compatibility
                  </h2>
                </div>
                {hasActiveFilters && (
                  <button
                    type="button"
                    onClick={onResetFilters}
                    className="text-xs font-extrabold text-sunset hover:underline"
                  >
                    Reset
                  </button>
                )}
              </div>

              <div className="flex flex-col gap-1.5">
                <button
                  type="button"
                  onClick={() => onToggleLifestyleFilter("apartmentOnly")}
                  className={`w-full py-1.5 px-3 rounded-xl text-xs font-extrabold transition-all flex items-center justify-between border ${
                    lifestyleFilters.apartmentOnly
                      ? "bg-sunset text-white border-sunset shadow-xs"
                      : "bg-slate-50 text-cocoa border-slate-200 hover:bg-slate-100"
                  }`}
                >
                  <span>🏢 Apartment Friendly</span>
                  <span className={`w-3.5 h-3.5 rounded-full flex items-center justify-center text-xs font-black ${lifestyleFilters.apartmentOnly ? "bg-white text-sunset" : "border border-slate-300"}`}>
                    {lifestyleFilters.apartmentOnly && "✓"}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => onToggleLifestyleFilter("catFriendlyOnly")}
                  className={`w-full py-1.5 px-3 rounded-xl text-xs font-extrabold transition-all flex items-center justify-between border ${
                    lifestyleFilters.catFriendlyOnly
                      ? "bg-sunset text-white border-sunset shadow-xs"
                      : "bg-slate-50 text-cocoa border-slate-200 hover:bg-slate-100"
                  }`}
                >
                  <span>🐱 Safe with Cats</span>
                  <span className={`w-3.5 h-3.5 rounded-full flex items-center justify-center text-xs font-black ${lifestyleFilters.catFriendlyOnly ? "bg-white text-sunset" : "border border-slate-300"}`}>
                    {lifestyleFilters.catFriendlyOnly && "✓"}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => onToggleLifestyleFilter("dogFriendlyOnly")}
                  className={`w-full py-1.5 px-3 rounded-xl text-xs font-extrabold transition-all flex items-center justify-between border ${
                    lifestyleFilters.dogFriendlyOnly
                      ? "bg-sunset text-white border-sunset shadow-xs"
                      : "bg-slate-50 text-cocoa border-slate-200 hover:bg-slate-100"
                  }`}
                >
                  <span>🐶 Friendly with Dogs</span>
                  <span className={`w-3.5 h-3.5 rounded-full flex items-center justify-center text-xs font-black ${lifestyleFilters.dogFriendlyOnly ? "bg-white text-sunset" : "border border-slate-300"}`}>
                    {lifestyleFilters.dogFriendlyOnly && "✓"}
                  </span>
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
                isAuthenticated={isAuthenticated}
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
            <div className="w-full max-w-lg mx-auto bg-white rounded-[28px] p-8 text-center shadow-xl border border-cocoa/15 space-y-5 my-auto text-cocoa">
              <div className="w-12 h-12 rounded-2xl bg-periwinkle-light text-periwinkle-dark mx-auto flex items-center justify-center border border-periwinkle/20">
                <Compass className="w-6 h-6" />
              </div>
              <div className="space-y-2 max-w-sm mx-auto">
                <h2 className="text-xl font-extrabold tracking-tight text-cocoa">
                  {hasAnyActiveFilters && totalCount === 0
                    ? "No pets match these filters"
                    : "No more pets to look through"}
                </h2>
                <p className="text-sm font-medium text-cocoa-muted leading-relaxed">
                  {hasAnyActiveFilters && totalCount === 0
                    ? `None of the available pets near ${userLocation ? `${userLocation.city} (${userLocation.radiusMiles} mi)` : "your area"} match your current filters. Try clearing a filter or widening your search radius.`
                    : `You've seen all available pets near ${userLocation ? `${userLocation.city} (${userLocation.radiusMiles} mi)` : "your area"} for now. Check back soon as local rescues post new listings, or widen your search radius.`}
                </p>
              </div>
              <div className="flex flex-wrap justify-center gap-2.5 pt-1">
                {hasAnyActiveFilters && (
                  <button
                    type="button"
                    onClick={onResetFilters}
                    className="py-2.5 px-5 rounded-full bg-sunset hover:bg-sunset-dark text-white text-xs font-extrabold shadow-sm transition-all active:scale-95"
                  >
                    Reset Filters
                  </button>
                )}
                {isAuthenticated && savedPets.length > 0 && onOpenDashboard && (
                  <button
                    type="button"
                    onClick={onOpenDashboard}
                    className={`py-2.5 px-5 rounded-full text-xs font-extrabold transition-all active:scale-95 inline-flex items-center gap-1.5 ${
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
                  onClick={() => {
                    window.scrollTo({ top: 0, behavior: "smooth" });
                    setIsLocationDropdownOpen(true);
                  }}
                  className="py-2.5 px-5 rounded-full bg-white hover:bg-slate-50 text-cocoa text-xs font-extrabold border border-cocoa/20 transition-all active:scale-95 inline-flex items-center gap-1.5"
                >
                  <MapPin className="w-3.5 h-3.5 text-sunset" />
                  <span>Adjust Search Radius</span>
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Right Column: Public Visitor Local Rescues Sidebar OR Authenticated Saved Pack + Decoder */}
        {!isAuthenticated ? (
          <div className="col-span-12 lg:col-span-6 space-y-5">
            <LocalRescuesSidebar onOpenSignIn={onOpenSignIn!} />
          </div>
        ) : (
          <div className="col-span-12 lg:col-span-3 space-y-3.5">
            {/* Saved Pack (Capped at 2 items max to keep screen balanced) */}
            <div className="bg-white/95 rounded-[24px] p-4 shadow-xl border border-cocoa/15 text-cocoa flex flex-col">
              {/* Header */}
              <div className="flex items-center justify-between pb-2.5 border-b border-cocoa/10">
                <div className="flex items-center gap-2">
                  <div className="w-7 h-7 rounded-lg bg-candy/15 text-candy flex items-center justify-center font-bold">
                    <Heart className="w-3.5 h-3.5 text-candy fill-candy" />
                  </div>
                  <div>
                    <h2 className="font-extrabold text-xs sm:text-sm tracking-tight text-cocoa">
                      Saved Pack ({savedPets.length})
                    </h2>
                    {appliedCount > 0 && (
                      <p className="text-xs font-black text-sunset leading-tight">
                        {appliedCount} Applied 💌
                      </p>
                    )}
                  </div>
                </div>
              </div>

              {/* Vertical List of Saved Pets: Max 2 displayed */}
              <div className="py-2.5 space-y-2">
                {savedPets.length > 0 ? (
                  savedPets.slice(0, 2).map((pet) => {
                    const hasApplied = isApplied(pet.id);
                    return (
                      <div
                        key={pet.id}
                        onClick={() => onViewProfile(pet)}
                        className="p-2.5 rounded-2xl bg-slate-50 hover:bg-slate-100 border border-slate-200/80 transition-all cursor-pointer group flex flex-col gap-1.5"
                      >
                        <div className="flex items-center gap-2">
                          <img
                            src={pet.photos[0]}
                            alt={pet.name}
                            className="w-10 h-10 rounded-xl object-cover shrink-0 shadow-xs group-hover:scale-105 transition-transform"
                          />
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center justify-between gap-1">
                              <h3 className="font-extrabold text-xs text-cocoa truncate">
                                {pet.name}
                              </h3>
                              {hasApplied ? (
                                <span className="bg-candy text-white text-xs font-black px-1.5 py-0.2 rounded-full shrink-0">
                                  Applied
                                </span>
                              ) : (
                                <span className="text-xs font-black text-sunset shrink-0">
                                  ★ {pet.matchScore}%
                                </span>
                              )}
                            </div>
                            <p className="text-xs font-semibold text-cocoa-muted truncate">
                              {pet.breed}
                            </p>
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
                            className={`px-2 py-0.5 rounded-lg text-xs font-black transition-colors flex items-center gap-1 shadow-xs ${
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
                  <div className="py-6 text-center text-cocoa-muted space-y-1.5">
                    <div className="w-10 h-10 rounded-xl bg-slate-100 text-cocoa-muted mx-auto flex items-center justify-center text-lg">
                      🐾
                    </div>
                    <p className="text-xs font-bold text-cocoa">Your pack is empty</p>
                    <p className="text-xs font-medium text-cocoa-muted max-w-[180px] mx-auto">
                      Click <strong>Save &amp; Match</strong> to shortlist companions here!
                    </p>
                  </div>
                )}
              </div>

              {/* If more than 2 saved pets, show compact count pill */}
              {savedPets.length > 2 && onOpenDashboard && (
                <div className="pt-1 pb-1">
                  <button
                    type="button"
                    onClick={onOpenDashboard}
                    className="w-full py-1.5 px-2.5 rounded-xl bg-periwinkle/15 hover:bg-periwinkle/25 text-periwinkle-dark text-xs font-extrabold flex items-center justify-between transition-colors border border-periwinkle/25"
                  >
                    <span>+{savedPets.length - 2} more in pack</span>
                    <ArrowRight className="w-3.5 h-3.5 text-sunset" />
                  </button>
                </div>
              )}

              {/* Footer link to Full Dashboard */}
              {savedPets.length > 0 && onOpenDashboard && (
                <div className="pt-2 border-t border-cocoa/10">
                  <button
                    type="button"
                    onClick={onOpenDashboard}
                    className="w-full py-1.5 px-3 rounded-xl bg-slate-100 hover:bg-slate-200 text-cocoa text-xs font-black flex items-center justify-center gap-1.5 transition-colors"
                  >
                    <span>Full Dashboard ({savedPets.length})</span>
                    <ArrowRight className="w-3.5 h-3.5 text-sunset" />
                  </button>
                </div>
              )}
            </div>

            {/* Interactive Shelter-Speak Decoder Carousel (Underneath Saved Pack) */}
            <div className="bg-white/95 rounded-[24px] p-4 border border-cocoa/15 text-cocoa shadow-xl space-y-2">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-6 h-6 rounded-lg bg-mango text-cocoa flex items-center justify-center shadow-xs">
                    <HelpCircle className="w-3.5 h-3.5 text-sunset" />
                  </div>
                  <h3 className="font-extrabold text-xs text-sunset uppercase tracking-wider">
                    Decoder: &ldquo;{currentTip.term}&rdquo;
                  </h3>
                </div>
                <span className="text-xs font-extrabold px-2 py-0.5 rounded-full bg-lilac/50 text-cocoa border border-lilac">
                  {currentTip.tag}
                </span>
              </div>

              <p className="text-xs text-cocoa-muted leading-relaxed font-medium pt-0.5">
                {currentTip.meaning}
              </p>

              <div className="flex items-center justify-between pt-1.5 border-t border-slate-100">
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

      </main>

      {/* Footer */}
      <footer className="pt-5 border-t border-white/20 flex items-center justify-between text-xs font-bold text-white/80">
        <span>Rescue inventory sourced from public rescue syndication (RescueGroups.org v5 format)</span>
        <span className="font-extrabold text-white">AdoptionMatch</span>
      </footer>
    </div>
  );
}
