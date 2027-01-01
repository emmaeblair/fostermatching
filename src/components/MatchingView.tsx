"use client";

import { useState } from "react";
import { Pet, Species } from "@/types/pet";
import { User } from "@/types/auth";
import { RescueOrganization } from "@/data/mock-rescues";
import { LifestyleFilterState, UserLocation, PetAttributeFilters } from "@/hooks/usePetDeck";
import { PetCard } from "@/components/PetCard";
import { LocalRescuesSidebar } from "@/components/public/LocalRescuesSidebar";
import { LocationDropdown } from "@/components/location/LocationDropdown";
import { PetAttributeFilter } from "@/components/filters/PetAttributeFilter";
import { SessionTray } from "@/components/SessionTray";
import {
  Sparkles,
  MapPin,
  Heart,
  ExternalLink,
  HelpCircle,
  ChevronRight,
  ChevronDown,
  Filter,
  LogIn,
  ArrowRight,
  Compass,
  SlidersHorizontal,
  X,
  PawPrint,
  AlertCircle,
} from "lucide-react";

const SHELTER_SPEAK_TIPS = [
  {
    term: "Needs patient decompression",
    meaning:
      "The 3-3-3 Rule: 3 days to stop feeling overwhelmed, 3 weeks to settle into your home routine, and 3 months to realize they are truly safe and home forever.",
    tag: "Essential Rule",
  },
  {
    term: "Velcro companion / Super shadow",
    meaning:
      "Decoded: Wants to be in whatever room you are in. Will curl under your desk while you work and follow you to the kitchen. Zero personal space, maximum love!",
    tag: "Remote Work Favorite",
  },
  {
    term: "High prey drive / Squirrel enthusiast",
    meaning:
      "Decoded: Chases anything that scurries! Keep them securely leashed on neighborhood walks and avoid homes with resident cats or free-roaming bunnies.",
    tag: "Safety First",
  },
  {
    term: "Lots of enthusiasm / Big energy",
    meaning:
      "Decoded: Needs an outlet for their joy! Perfect for runners, hikers, or families with a backyard for daily fetch sessions.",
    tag: "Active Lifestyle",
  },
];

interface MatchingViewProps {
  activePet?: Pet;
  isDeckEmpty: boolean;
  isLoadingPets?: boolean;
  isLoadingMore?: boolean;
  hasMorePages?: boolean;
  onLoadMorePets?: () => void;
  rescues?: RescueOrganization[];
  loadError?: string | null;
  onRetryLoadPets?: () => void;
  savedPets: Pet[];
  selectedSpecies: Species | "all";
  onSelectSpecies: (species: Species | "all") => void;
  lifestyleFilters: LifestyleFilterState;
  onToggleLifestyleFilter: (key: keyof LifestyleFilterState) => void;
  onResetFilters: () => void;
  totalCount: number;
  onPass: () => void;
  onSave: () => void;
  toastMessage: string | null;
  onViewProfile: (pet: Pet) => void;
  isApplied: (petId: string) => boolean;
  onOutboundApply?: (pet: Pet) => void;
  user?: User | null;
  isAuthenticated?: boolean;
  onOpenSignIn?: () => void;
  onOpenDashboard?: () => void;
  userLocation?: UserLocation | null;
  onUpdateLocation?: (loc: UserLocation) => void;
  attributeFilters?: PetAttributeFilters;
  availableBreeds?: string[];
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

export function MatchingView({
  activePet,
  isDeckEmpty,
  isLoadingPets = false,
  isLoadingMore = false,
  hasMorePages = false,
  onLoadMorePets,
  rescues,
  loadError = null,
  onRetryLoadPets,
  savedPets,
  selectedSpecies,
  onSelectSpecies,
  lifestyleFilters,
  onToggleLifestyleFilter,
  onResetFilters,
  totalCount,
  onPass,
  onSave,
  toastMessage,
  onViewProfile,
  isApplied,
  onOutboundApply,
  user,
  isAuthenticated,
  onOpenSignIn,
  onOpenDashboard,
  userLocation,
  onUpdateLocation,
  attributeFilters,
  availableBreeds = [],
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
}: MatchingViewProps) {
  const [tipIndex, setTipIndex] = useState(0);
  const [isLocationDropdownOpen, setIsLocationDropdownOpen] = useState(false);
  const [isFilterDrawerOpen, setIsFilterDrawerOpen] = useState(false);

  const appliedCount = savedPets.filter((p) => isApplied(p.id)).length;
  const currentTip = SHELTER_SPEAK_TIPS[tipIndex];

  const activeLifestyleCount = [
    lifestyleFilters.apartmentOnly,
    lifestyleFilters.catFriendlyOnly,
    lifestyleFilters.dogFriendlyOnly,
    lifestyleFilters.kidFriendlyOnly,
  ].filter(Boolean).length;

  const activeFilterCount = activeLifestyleCount + (hasActiveAttributeFilters ? 1 : 0);
  const hasAnyActiveFilters = selectedSpecies !== "all" || activeFilterCount > 0;

  return (
    <div className="min-h-screen bg-biscuit px-4 lg:px-8 py-4 lg:py-7 flex flex-col justify-between max-w-sm lg:max-w-7xl mx-auto selection:bg-candy selection:text-white">
      {/* Shared Responsive Top Bar */}
      <div className="relative">
        <header className="flex items-center justify-between pb-2 lg:pb-5 lg:border-b lg:border-white/20 gap-2">
          {/* Brand */}
          <div className="flex items-center gap-2 lg:gap-3 min-w-0">
            <div className="w-8 h-8 lg:w-11 lg:h-11 rounded-xl lg:rounded-2xl bg-white text-periwinkle flex items-center justify-center text-sm lg:text-xl shadow-md border border-white/40 font-black shrink-0">
              🐾
            </div>
            <div className="min-w-0">
              <h1 className="font-extrabold text-base lg:text-2xl tracking-tight text-white truncate">
                AdoptionMatch
              </h1>
              <p className="hidden lg:block text-xs font-bold text-white/80">
                Find the companion who fits the rhythm of your day.
              </p>
            </div>
          </div>

          {/* Desktop Species Tabs */}
          <div className="hidden lg:flex items-center gap-1.5 bg-white/95 p-1.5 rounded-full shadow-md border border-white/20">
            <button
              type="button"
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
              type="button"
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
              type="button"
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

          {/* Right Actions */}
          <div className="flex items-center gap-1.5 lg:gap-2.5 shrink-0">
            {/* Desktop Location Pill */}
            <button
              type="button"
              onClick={() => setIsLocationDropdownOpen((prev) => !prev)}
              className="hidden lg:flex items-center gap-1.5 text-xs font-extrabold px-3.5 py-1.5 rounded-full bg-white/95 hover:bg-white text-cocoa shadow-md border border-white/20 transition-all active:scale-95 group cursor-pointer"
              title="Click to adjust your search location or radius"
              aria-expanded={isLocationDropdownOpen}
            >
              <MapPin className="w-3.5 h-3.5 text-sunset group-hover:scale-110 transition-transform" />
              <span>
                {userLocation
                  ? `${userLocation.city}, ${userLocation.state} • ${userLocation.radiusMiles} mi`
                  : "Seattle, WA • 25 mi"}
              </span>
              <ChevronDown
                className={`w-3.5 h-3.5 text-cocoa/60 group-hover:text-cocoa transition-transform ${
                  isLocationDropdownOpen ? "rotate-180" : ""
                }`}
              />
            </button>

            {/* Auth / Dashboard Button */}
            {isAuthenticated && user ? (
              <button
                type="button"
                onClick={onOpenDashboard}
                className="px-2.5 lg:px-3.5 py-1 lg:py-1.5 rounded-full bg-white/95 hover:bg-white text-cocoa text-xs font-black lg:font-extrabold shadow-xs lg:shadow-md border border-white/20 transition-all flex items-center gap-2 active:scale-95"
                title="Open your Saved Pack Dashboard"
              >
                <span className="hidden lg:flex w-5 h-5 rounded-full bg-periwinkle text-white text-xs font-black items-center justify-center">
                  {user.name.charAt(0)}
                </span>
                <span>My Pack ({savedPets.length})</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={onOpenSignIn}
                className="px-2.5 lg:px-4 py-1 lg:py-1.5 rounded-full bg-white/95 hover:bg-white text-cocoa text-xs font-black lg:font-extrabold shadow-xs lg:shadow-md border border-white/20 transition-all flex items-center gap-1 lg:gap-1.5 active:scale-95"
              >
                <LogIn className="w-3 h-3 lg:w-3.5 lg:h-3.5 text-sunset" />
                <span>Sign In</span>
              </button>
            )}

            {/* Mobile Mini Species Toggle */}
            <div className="flex lg:hidden items-center gap-1 bg-white/95 p-0.5 rounded-full border border-white/20 text-xs font-bold shadow-sm">
              <button
                type="button"
                onClick={() => onSelectSpecies("all")}
                className={`px-2.5 py-1 rounded-full transition-all ${
                  selectedSpecies === "all" ? "bg-sunset text-white shadow-xs" : "text-cocoa"
                }`}
              >
                All
              </button>
              <button
                type="button"
                onClick={() => onSelectSpecies("dog")}
                aria-label="Filter Dogs"
                className={`px-2.5 py-1 rounded-full transition-all ${
                  selectedSpecies === "dog" ? "bg-sunset text-white shadow-xs" : "text-cocoa"
                }`}
              >
                🐶
              </button>
              <button
                type="button"
                onClick={() => onSelectSpecies("cat")}
                aria-label="Filter Cats"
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
        <div className="flex lg:hidden pb-1 px-1 items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => setIsLocationDropdownOpen((prev) => !prev)}
            className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/20 hover:bg-white/30 text-white text-xs font-black backdrop-blur-sm border border-white/25 active:scale-95 transition-all truncate"
            title="Change search location"
            aria-expanded={isLocationDropdownOpen}
          >
            <MapPin className="w-3.5 h-3.5 text-buttercup shrink-0" />
            <span className="truncate">
              {userLocation ? `${userLocation.city} (${userLocation.radiusMiles}mi)` : "Seattle (25mi)"}
            </span>
            <span className="text-white/70 underline underline-offset-2 ml-0.5 font-bold shrink-0">Edit</span>
          </button>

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
        </div>

        {/* Single LocationDropdown instance (mounted only when open) */}
        {isLocationDropdownOpen && onUpdateLocation && (
          <LocationDropdown
            isOpen={isLocationDropdownOpen}
            onClose={() => setIsLocationDropdownOpen(false)}
            currentLocation={userLocation || null}
            onSaveLocation={onUpdateLocation}
          />
        )}
      </div>

      {/* Shared Floating Toast */}
      <div className="h-6 lg:h-7 flex items-center justify-center my-0.5 lg:my-1">
        {toastMessage && (
          <div className="text-xs font-extrabold px-3.5 lg:px-4 py-1 lg:py-1.5 rounded-full bg-white text-cocoa shadow-lg animate-fade-in flex items-center gap-2 border border-cocoa/20">
            <Sparkles className="hidden lg:inline w-3.5 h-3.5 text-candy fill-candy" />
            <span>{toastMessage}</span>
          </div>
        )}
      </div>

      {/* Main Responsive Grid: Single mounted PetCard / Empty State */}
      <main
        className={`flex-1 flex flex-col justify-center lg:grid lg:grid-cols-12 ${
          isAuthenticated ? "lg:gap-6" : "lg:gap-8"
        } lg:items-start my-auto py-1 lg:py-2`}
      >
        {/* Desktop Left Column (When Authenticated): Filters */}
        {isAuthenticated && (
          <aside className="hidden lg:block lg:col-span-3 space-y-3.5">
            {attributeFilters && onSetAttributeFilter && onResetAttributeFilters && (
              <PetAttributeFilter
                attributeFilters={attributeFilters}
                availableBreeds={availableBreeds}
                onSetFilter={onSetAttributeFilter}
                onResetFilters={onResetAttributeFilters}
                hasActiveFilters={!!hasActiveAttributeFilters}
              />
            )}

            <div className="bg-white/95 rounded-[24px] p-4 shadow-xl border border-cocoa/15 text-cocoa space-y-2.5">
              <div className="flex items-center justify-between pb-1.5 border-b border-cocoa/10">
                <div className="flex items-center gap-1.5">
                  <Filter className="w-3.5 h-3.5 text-sunset" />
                  <h2 className="font-extrabold text-xs sm:text-sm tracking-tight">
                    Lifestyle Compatibility
                  </h2>
                </div>
                {hasAnyActiveFilters && (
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
                  <span
                    className={`w-3.5 h-3.5 rounded-full flex items-center justify-center text-xs font-black ${
                      lifestyleFilters.apartmentOnly ? "bg-white text-sunset" : "border border-slate-300"
                    }`}
                  >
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
                  <span
                    className={`w-3.5 h-3.5 rounded-full flex items-center justify-center text-xs font-black ${
                      lifestyleFilters.catFriendlyOnly ? "bg-white text-sunset" : "border border-slate-300"
                    }`}
                  >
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
                  <span
                    className={`w-3.5 h-3.5 rounded-full flex items-center justify-center text-xs font-black ${
                      lifestyleFilters.dogFriendlyOnly ? "bg-white text-sunset" : "border border-slate-300"
                    }`}
                  >
                    {lifestyleFilters.dogFriendlyOnly && "✓"}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => onToggleLifestyleFilter("kidFriendlyOnly")}
                  className={`w-full py-1.5 px-3 rounded-xl text-xs font-extrabold transition-all flex items-center justify-between border ${
                    lifestyleFilters.kidFriendlyOnly
                      ? "bg-sunset text-white border-sunset shadow-xs"
                      : "bg-slate-50 text-cocoa border-slate-200 hover:bg-slate-100"
                  }`}
                >
                  <span>👶 Good with Kids</span>
                  <span
                    className={`w-3.5 h-3.5 rounded-full flex items-center justify-center text-xs font-black ${
                      lifestyleFilters.kidFriendlyOnly ? "bg-white text-sunset" : "border border-slate-300"
                    }`}
                  >
                    {lifestyleFilters.kidFriendlyOnly && "✓"}
                  </span>
                </button>
              </div>
            </div>
          </aside>
        )}

        {/* Center Hero Column: Single Mounted Card Deck, Loading, Error & Empty State */}
        <section className="w-full lg:col-span-6 flex flex-col items-center">
          {isLoadingPets ? (
            <div
              role="status"
              aria-live="polite"
              className="w-full max-w-lg mx-auto bg-white rounded-[28px] p-10 text-center shadow-xl border border-cocoa/15 space-y-4 my-auto text-cocoa"
            >
              <div className="flex items-center justify-center gap-3">
                <div className="w-11 h-11 rounded-2xl bg-periwinkle-light text-periwinkle-dark flex items-center justify-center animate-bounce">
                  <PawPrint className="w-6 h-6" />
                </div>
                <div
                  className="w-11 h-11 rounded-2xl bg-mango/60 text-sunset flex items-center justify-center animate-bounce"
                  style={{ animationDelay: "150ms" }}
                >
                  <PawPrint className="w-6 h-6" />
                </div>
                <div
                  className="w-11 h-11 rounded-2xl bg-periwinkle-light text-periwinkle-dark flex items-center justify-center animate-bounce"
                  style={{ animationDelay: "300ms" }}
                >
                  <PawPrint className="w-6 h-6" />
                </div>
              </div>
              <div className="space-y-1">
                <h2 className="text-lg font-extrabold tracking-tight text-cocoa">
                  Sniffing out nearby companions...
                </h2>
                <p className="text-xs font-medium text-cocoa-muted">
                  Checking available rescue listings near{" "}
                  {userLocation ? `${userLocation.city} (${userLocation.radiusMiles} mi)` : "you"}.
                </p>
              </div>
            </div>
          ) : loadError ? (
            <div
              role="alert"
              className="w-full max-w-lg mx-auto bg-white rounded-[28px] p-8 text-center shadow-xl border border-cocoa/15 space-y-4 my-auto text-cocoa"
            >
              <div className="w-12 h-12 rounded-2xl bg-lilac text-cocoa mx-auto flex items-center justify-center border border-periwinkle/20">
                <AlertCircle className="w-6 h-6 text-sunset" />
              </div>
              <div className="space-y-1.5 max-w-sm mx-auto">
                <h2 className="text-lg lg:text-xl font-extrabold tracking-tight text-cocoa">
                  Unable to load pets right now
                </h2>
                <p className="text-xs lg:text-sm font-medium text-cocoa-muted leading-relaxed">
                  We ran into a hiccup fetching rescue listings. Give it another try in a moment.
                </p>
              </div>
              {onRetryLoadPets && (
                <button
                  type="button"
                  onClick={onRetryLoadPets}
                  className="py-2.5 px-5 rounded-full bg-sunset hover:bg-sunset-dark text-white text-xs font-extrabold shadow-sm transition-all active:scale-95"
                >
                  Try Again
                </button>
              )}
            </div>
          ) : !isDeckEmpty && activePet ? (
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

              {/* Click hint */}
              <div className="hidden lg:flex items-center text-xs font-bold text-white/90 mt-0.5">
                <span>Click card for full profile</span>
              </div>
            </div>
          ) : (
            <div className="w-full max-w-lg mx-auto bg-white rounded-[28px] p-6 lg:p-8 text-center shadow-xl border border-cocoa/15 space-y-4 lg:space-y-5 my-auto text-cocoa">
              <div className="w-12 h-12 rounded-2xl bg-periwinkle-light text-periwinkle-dark mx-auto flex items-center justify-center border border-periwinkle/20">
                <Compass className="w-6 h-6" />
              </div>
              <div className="space-y-1.5 lg:space-y-2 max-w-sm mx-auto">
                <h2 className="text-lg lg:text-xl font-extrabold tracking-tight text-cocoa">
                  {hasAnyActiveFilters && totalCount === 0
                    ? "No pets match these filters"
                    : "No more pets to look through"}
                </h2>
                <p className="text-xs lg:text-sm font-medium text-cocoa-muted leading-relaxed">
                  {hasAnyActiveFilters && totalCount === 0
                    ? `None of the available pets near ${
                        userLocation ? `${userLocation.city} (${userLocation.radiusMiles} mi)` : "your area"
                      } match your current filters. Try clearing a filter or widening your search radius.`
                    : `You've seen all available pets near ${
                        userLocation ? `${userLocation.city} (${userLocation.radiusMiles} mi)` : "your area"
                      } for now. Check back soon as local rescues post new listings, or widen your search radius.`}
                </p>
              </div>
              <div className="flex flex-col sm:flex-row sm:flex-wrap justify-center gap-2 lg:gap-2.5 pt-1">
                {hasMorePages && onLoadMorePets && (
                  <button
                    type="button"
                    onClick={onLoadMorePets}
                    disabled={isLoadingMore}
                    className="py-2.5 px-5 rounded-full bg-sunset hover:bg-sunset-dark text-white text-xs font-extrabold shadow-sm transition-all active:scale-95 disabled:opacity-60"
                  >
                    {isLoadingMore ? "Loading more pets..." : "Load More Pets"}
                  </button>
                )}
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
                    className={`py-2.5 px-5 rounded-full text-xs font-extrabold transition-all active:scale-95 inline-flex items-center justify-center gap-1.5 ${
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
                  className="py-2.5 px-5 rounded-full bg-white hover:bg-slate-50 text-cocoa text-xs font-extrabold border border-cocoa/20 transition-all active:scale-95 inline-flex items-center justify-center gap-1.5"
                >
                  <MapPin className="w-3.5 h-3.5 text-sunset" />
                  <span>Adjust Search Radius</span>
                </button>
              </div>
            </div>
          )}
        </section>

        {/* Desktop Right Column: Public Local Rescues OR Authenticated Saved Pack + Decoder */}
        {!isAuthenticated ? (
          <aside className="hidden lg:block lg:col-span-6 space-y-5">
            <LocalRescuesSidebar onOpenSignIn={onOpenSignIn!} rescues={rescues} />
          </aside>
        ) : (
          <aside className="hidden lg:block lg:col-span-3 space-y-3.5">
            {/* Saved Pack (Capped at 2 items max) */}
            <div className="bg-white/95 rounded-[24px] p-4 shadow-xl border border-cocoa/15 text-cocoa flex flex-col">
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
                              <h3 className="font-extrabold text-xs text-cocoa truncate">{pet.name}</h3>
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
                            <p className="text-xs font-semibold text-cocoa-muted truncate">{pet.breed}</p>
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

            {/* Shelter-Speak Decoder Carousel */}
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
          </aside>
        )}
      </main>

      {/* Mobile Bottom Session Tray */}
      <div className="block lg:hidden pt-2">
        <SessionTray savedPets={savedPets} isApplied={isApplied} onSelectPet={onViewProfile} />
      </div>

      {/* Desktop Footer */}
      <footer className="hidden lg:flex pt-5 border-t border-white/20 items-center justify-between text-xs font-bold text-white/80">
        <span>Rescue inventory sourced from public rescue syndication (RescueGroups.org v5 format)</span>
        <span className="font-extrabold text-white">AdoptionMatch</span>
      </footer>

      {/* Mobile Filter Drawer (Mounted only when open) */}
      {isFilterDrawerOpen && (
        <div className="fixed inset-0 z-50 flex flex-col justify-end bg-black/60 backdrop-blur-xs animate-fade-in">
          <div className="flex-1" onClick={() => setIsFilterDrawerOpen(false)} aria-hidden="true" />
          <div className="bg-white rounded-t-[32px] p-5 shadow-2xl max-h-[85vh] flex flex-col text-cocoa border-t border-slate-200 animate-slide-up">
            <div className="w-12 h-1.5 rounded-full bg-slate-300 mx-auto mb-3" />

            <div className="flex items-center justify-between pb-3 border-b border-slate-200">
              <div className="flex items-center gap-2">
                <SlidersHorizontal className="w-4 h-4 text-sunset" />
                <h3 className="font-extrabold text-base text-cocoa">Filters &amp; Preferences</h3>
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

            <div className="overflow-y-auto py-4 space-y-4 flex-1">
              {attributeFilters && onSetAttributeFilter && onResetAttributeFilters && (
                <PetAttributeFilter
                  attributeFilters={attributeFilters}
                  availableBreeds={availableBreeds}
                  onSetFilter={onSetAttributeFilter}
                  onResetFilters={onResetAttributeFilters}
                  hasActiveFilters={!!hasActiveAttributeFilters}
                />
              )}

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
                  <button
                    type="button"
                    onClick={() => onToggleLifestyleFilter("kidFriendlyOnly")}
                    className={`px-3 py-1.5 rounded-full text-xs font-extrabold transition-all border ${
                      lifestyleFilters.kidFriendlyOnly
                        ? "bg-sunset text-white border-sunset shadow-xs"
                        : "bg-white text-cocoa border-slate-200"
                    }`}
                  >
                    👶 Good with Kids
                  </button>
                </div>
              </div>
            </div>

            <div className="pt-3 border-t border-slate-200 flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  onResetFilters();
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
                Show {totalCount} Companions
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
