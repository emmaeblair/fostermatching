"use client";

import { useState } from "react";
import { Species } from "@/types/pet";
import { MapPin, Sparkles, Heart, Compass, ArrowRight, Check } from "lucide-react";

export interface SelectedLocationState {
  city: string;
  state: string;
  zip?: string;
  radiusMiles: number;
  species: Species | "all";
}

interface WelcomeLocationScreenProps {
  onStartMatching: (location: SelectedLocationState) => void;
  initialLocation?: SelectedLocationState | null;
  onSkip?: () => void;
}

const POPULAR_HUBS = [
  { label: "Seattle, WA", city: "Seattle", state: "WA", zip: "98101" },
  { label: "Bellevue, WA", city: "Bellevue", state: "WA", zip: "98004" },
  { label: "Tacoma, WA", city: "Tacoma", state: "WA", zip: "98402" },
  { label: "Kirkland, WA", city: "Kirkland", state: "WA", zip: "98033" },
  { label: "Portland, OR", city: "Portland", state: "OR", zip: "97201" },
];

const RADIUS_OPTIONS = [
  { label: "15 miles", value: 15 },
  { label: "25 miles", value: 25, isDefault: true },
  { label: "50 miles", value: 50 },
  { label: "100 miles", value: 100 },
];

export function WelcomeLocationScreen({
  onStartMatching,
  initialLocation,
  onSkip,
}: WelcomeLocationScreenProps) {
  const [locationInput, setLocationInput] = useState(
    initialLocation?.zip || initialLocation?.city ? `${initialLocation.city}, ${initialLocation.state}` : "Seattle, WA"
  );
  const [selectedRadius, setSelectedRadius] = useState<number>(initialLocation?.radiusMiles || 25);
  const [selectedSpecies, setSelectedSpecies] = useState<Species | "all">(initialLocation?.species || "all");
  const [isDetecting, setIsDetecting] = useState(false);

  const handleSelectHub = (hub: typeof POPULAR_HUBS[0]) => {
    setLocationInput(`${hub.city}, ${hub.state}`);
  };

  const handleDetectLocation = () => {
    setIsDetecting(true);
    if ("geolocation" in navigator) {
      navigator.geolocation.getCurrentPosition(
        () => {
          // Mock successful reverse geocode to Seattle area for testing
          setTimeout(() => {
            setLocationInput("Seattle, WA");
            setIsDetecting(false);
          }, 600);
        },
        () => {
          // Fallback if permission denied
          setLocationInput("Seattle, WA");
          setIsDetecting(false);
        },
        { timeout: 5000 }
      );
    } else {
      setLocationInput("Seattle, WA");
      setIsDetecting(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = locationInput.trim() || "Seattle, WA";
    const parts = trimmed.split(",").map((s) => s.trim());
    const city = parts[0] || "Seattle";
    const state = parts[1] || "WA";

    onStartMatching({
      city,
      state,
      zip: trimmed.match(/^\d{5}$/) ? trimmed : undefined,
      radiusMiles: selectedRadius,
      species: selectedSpecies,
    });
  };

  return (
    <div className="min-h-screen bg-biscuit px-4 py-8 sm:py-12 flex flex-col justify-between max-w-4xl mx-auto selection:bg-sunset selection:text-white animate-fade-in text-white">
      
      {/* Top Branding Bar */}
      <header className="flex items-center justify-between pb-6 border-b border-white/20">
        <div className="flex items-center gap-2.5">
          <div className="w-10 h-10 rounded-2xl bg-white text-periwinkle flex items-center justify-center text-lg shadow-md font-black">
            🐾
          </div>
          <span className="font-extrabold text-xl tracking-tight text-white">
            AdoptionMatch
          </span>
        </div>

        <span className="text-xs font-black px-3.5 py-1.5 rounded-full bg-white/20 text-white border border-white/30 backdrop-blur-sm">
          ✦ Free Rescue Matching
        </span>
      </header>

      {/* Main Welcome Hero Content */}
      <main className="my-auto py-8 sm:py-12 space-y-8">
        
        {/* Hero Headings */}
        <div className="text-center space-y-3.5 max-w-2xl mx-auto">
          <div className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-white/20 text-white text-xs font-black border border-white/30 backdrop-blur-sm shadow-xs">
            <Sparkles className="w-3.5 h-3.5 fill-white" />
            <span>Welcome to AdoptionMatch</span>
          </div>

          <h1 className="text-3xl sm:text-5xl font-black tracking-tight text-white leading-tight">
            Find your new best friend.
          </h1>

          <p className="text-sm sm:text-base font-semibold text-white/90 max-w-xl mx-auto leading-relaxed">
            Browse adoptable dogs and cats living in local foster homes. Where should we start searching near?
          </p>
        </div>

        {/* Floating White Onboarding Card */}
        <div className="w-full max-w-xl mx-auto bg-white rounded-[32px] p-6 sm:p-8 shadow-2xl border border-white/50 text-cocoa space-y-6">
          
          <form onSubmit={handleSubmit} className="space-y-6">
            
            {/* Step 1: Location Input */}
            <div className="space-y-2.5">
              <label htmlFor="location-input" className="block text-xs font-black uppercase tracking-wider text-cocoa-muted">
                1. Where are you searching?
              </label>

              <div className="relative flex items-center">
                <MapPin className="w-5 h-5 text-sunset absolute left-4 pointer-events-none" />
                <input
                  id="location-input"
                  type="text"
                  required
                  value={locationInput}
                  onChange={(e) => setLocationInput(e.target.value)}
                  placeholder="Enter City, State or ZIP (e.g. Seattle, WA)"
                  className="w-full py-4 pl-12 pr-28 rounded-2xl bg-slate-50 border-2 border-slate-200 text-sm font-extrabold text-cocoa focus:outline-none focus:border-periwinkle focus:bg-white transition-all shadow-inner"
                />
                <button
                  type="button"
                  onClick={handleDetectLocation}
                  disabled={isDetecting}
                  className="absolute right-2 px-3 py-2 rounded-xl bg-slate-200 hover:bg-slate-300 text-cocoa text-xs font-extrabold transition-all flex items-center gap-1"
                >
                  <Compass className={`w-3.5 h-3.5 ${isDetecting ? "animate-spin text-sunset" : "text-cocoa"}`} />
                  <span>{isDetecting ? "Detecting..." : "Near Me"}</span>
                </button>
              </div>

              {/* Popular Hub Quick Pills */}
              <div className="flex flex-wrap items-center gap-1.5 pt-1">
                <span className="text-xs font-bold text-cocoa-muted mr-1">Popular:</span>
                {POPULAR_HUBS.map((hub) => (
                  <button
                    key={hub.label}
                    type="button"
                    onClick={() => handleSelectHub(hub)}
                    className={`px-3 py-1 rounded-full text-xs font-extrabold transition-all ${
                      locationInput.toLowerCase().includes(hub.city.toLowerCase())
                        ? "bg-sunset text-white shadow-xs"
                        : "bg-slate-100 hover:bg-slate-200 text-cocoa"
                    }`}
                  >
                    {hub.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Step 2: Distance Radius */}
            <div className="space-y-2.5 pt-1 border-t border-slate-100">
              <label className="block text-xs font-black uppercase tracking-wider text-cocoa-muted">
                2. Search Radius
              </label>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {RADIUS_OPTIONS.map((opt) => {
                  const isSelected = selectedRadius === opt.value;
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => setSelectedRadius(opt.value)}
                      className={`py-2.5 px-3 rounded-2xl text-xs font-extrabold border-2 transition-all flex items-center justify-center gap-1.5 ${
                        isSelected
                          ? "bg-periwinkle/15 border-periwinkle text-periwinkle-dark shadow-xs"
                          : "bg-slate-50 border-slate-200 text-cocoa hover:border-slate-300"
                      }`}
                    >
                      {isSelected && <Check className="w-3.5 h-3.5" />}
                      <span>{opt.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Step 3: Preferred Species */}
            <div className="space-y-2.5 pt-1 border-t border-slate-100">
              <label className="block text-xs font-black uppercase tracking-wider text-cocoa-muted">
                3. Who are you hoping to adopt?
              </label>

              <div className="grid grid-cols-3 gap-2">
                <button
                  type="button"
                  onClick={() => setSelectedSpecies("dog")}
                  className={`py-3 px-3 rounded-2xl text-xs sm:text-sm font-extrabold border-2 transition-all flex items-center justify-center gap-2 ${
                    selectedSpecies === "dog"
                      ? "bg-sunset/15 border-sunset text-sunset-dark shadow-xs"
                      : "bg-slate-50 border-slate-200 text-cocoa hover:border-slate-300"
                  }`}
                >
                  <span className="text-base">🐶</span>
                  <span>Dogs</span>
                </button>

                <button
                  type="button"
                  onClick={() => setSelectedSpecies("cat")}
                  className={`py-3 px-3 rounded-2xl text-xs sm:text-sm font-extrabold border-2 transition-all flex items-center justify-center gap-2 ${
                    selectedSpecies === "cat"
                      ? "bg-sunset/15 border-sunset text-sunset-dark shadow-xs"
                      : "bg-slate-50 border-slate-200 text-cocoa hover:border-slate-300"
                  }`}
                >
                  <span className="text-base">🐱</span>
                  <span>Cats</span>
                </button>

                <button
                  type="button"
                  onClick={() => setSelectedSpecies("all")}
                  className={`py-3 px-3 rounded-2xl text-xs sm:text-sm font-extrabold border-2 transition-all flex items-center justify-center gap-2 ${
                    selectedSpecies === "all"
                      ? "bg-sunset/15 border-sunset text-sunset-dark shadow-xs"
                      : "bg-slate-50 border-slate-200 text-cocoa hover:border-slate-300"
                  }`}
                >
                  <span className="text-base">🐾</span>
                  <span>Both</span>
                </button>
              </div>
            </div>

            {/* Big Punchy Start Button */}
            <div className="pt-2 space-y-2.5">
              <button
                type="submit"
                className="w-full py-4 px-6 rounded-full bg-sunset hover:bg-sunset-dark text-white text-base font-black shadow-xl shadow-sunset/35 transition-all active:scale-95 flex items-center justify-center gap-2.5 group"
              >
                <span>Find My Best Friend</span>
                <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
              </button>

              {onSkip && (
                <button
                  type="button"
                  onClick={onSkip}
                  className="w-full py-2 text-xs font-bold text-cocoa-muted hover:text-cocoa transition-colors text-center"
                >
                  Skip for now & browse Seattle area →
                </button>
              )}
            </div>

          </form>

        </div>

        {/* Feature Highlights Trust Row */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 max-w-xl mx-auto pt-2 text-center sm:text-left">
          <div className="bg-white/10 backdrop-blur-sm rounded-2xl p-3.5 border border-white/20 space-y-1">
            <span className="text-sm font-black text-white flex items-center justify-center sm:justify-start gap-1.5">
              <span>🏡</span>
              <span>Foster-Observed</span>
            </span>
            <p className="text-xs text-white/80 font-medium">
              Real behavior notes in actual home settings, not kennel stress.
            </p>
          </div>

          <div className="bg-white/10 backdrop-blur-sm rounded-2xl p-3.5 border border-white/20 space-y-1">
            <span className="text-sm font-black text-white flex items-center justify-center sm:justify-start gap-1.5">
              <span>⚡</span>
              <span>100% Free Forever</span>
            </span>
            <p className="text-xs text-white/80 font-medium">
              Browse, match, and apply directly with shelters at no cost.
            </p>
          </div>

          <div className="bg-white/10 backdrop-blur-sm rounded-2xl p-3.5 border border-white/20 space-y-1">
            <span className="text-sm font-black text-white flex items-center justify-center sm:justify-start gap-1.5">
              <span>💌</span>
              <span>Direct Rescues</span>
            </span>
            <p className="text-xs text-white/80 font-medium">
              Syndicated directly with vetted local Pacific Northwest shelters.
            </p>
          </div>
        </div>

      </main>

      {/* Footer */}
      <footer className="pt-6 border-t border-white/20 flex items-center justify-between text-xs font-bold text-white/80">
        <span>Rescue inventory sourced from public rescue syndication (RescueGroups.org v5 format)</span>
        <span className="font-extrabold text-white">AdoptionMatch</span>
      </footer>

    </div>
  );
}
