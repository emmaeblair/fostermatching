"use client";

import { useState, useEffect, useRef } from "react";
import { UserLocation } from "@/hooks/usePetDeck";
import { MapPin, Compass, X, Check, ArrowRight } from "lucide-react";

interface LocationDropdownProps {
  isOpen: boolean;
  onClose: () => void;
  currentLocation: UserLocation | null;
  onSaveLocation: (loc: UserLocation) => void;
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
  { label: "25 miles", value: 25 },
  { label: "50 miles", value: 50 },
  { label: "100 miles", value: 100 },
];

export function LocationDropdown({
  isOpen,
  onClose,
  currentLocation,
  onSaveLocation,
}: LocationDropdownProps) {
  const [locationInput, setLocationInput] = useState(
    currentLocation ? `${currentLocation.city}, ${currentLocation.state}` : "Seattle, WA"
  );
  const [selectedRadius, setSelectedRadius] = useState<number>(currentLocation?.radiusMiles || 25);
  const [isDetecting, setIsDetecting] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Sync state whenever currentLocation changes or dropdown opens
  useEffect(() => {
    if (currentLocation) {
      setLocationInput(`${currentLocation.city}, ${currentLocation.state}`);
      setSelectedRadius(currentLocation.radiusMiles);
    }
  }, [currentLocation, isOpen]);

  // Handle click outside to close
  useEffect(() => {
    if (!isOpen) return;

    const handleClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        onClose();
      }
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onClose();
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleSelectHub = (hub: typeof POPULAR_HUBS[0]) => {
    setLocationInput(`${hub.city}, ${hub.state}`);
  };

  const handleDetectLocation = () => {
    setIsDetecting(true);
    if ("geolocation" in navigator) {
      navigator.geolocation.getCurrentPosition(
        () => {
          setTimeout(() => {
            setLocationInput("Seattle, WA");
            setIsDetecting(false);
          }, 600);
        },
        () => {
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

    onSaveLocation({
      city,
      state,
      zip: trimmed.match(/^\d{5}$/) ? trimmed : undefined,
      radiusMiles: selectedRadius,
    });
    onClose();
  };

  return (
    <div
      ref={dropdownRef}
      className="absolute right-0 top-full mt-2 w-80 sm:w-96 bg-white rounded-[28px] p-5 shadow-2xl border border-cocoa/15 z-50 animate-fade-in text-cocoa text-left"
      role="dialog"
      aria-label="Adjust location and search radius"
    >
      <div className="flex items-center justify-between pb-3 border-b border-cocoa/10">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-xl bg-periwinkle/15 text-periwinkle-dark flex items-center justify-center font-bold">
            <MapPin className="w-4 h-4 text-sunset" />
          </div>
          <div>
            <h3 className="font-extrabold text-sm text-cocoa leading-none">
              Search Area & Radius
            </h3>
            <p className="text-xs text-cocoa-muted font-medium mt-0.5">
              Updates your deck companion feed
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 text-cocoa-muted hover:text-cocoa flex items-center justify-center transition-colors"
          aria-label="Close location dropdown"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4 pt-3">
        {/* Location Input */}
        <div className="space-y-1.5">
          <label htmlFor="dropdown-location-input" className="block text-xs font-black uppercase tracking-wider text-cocoa-muted">
            Location (City, State or ZIP)
          </label>
          <div className="relative flex items-center">
            <MapPin className="w-4 h-4 text-sunset absolute left-3.5 pointer-events-none" />
            <input
              id="dropdown-location-input"
              type="text"
              required
              value={locationInput}
              onChange={(e) => setLocationInput(e.target.value)}
              placeholder="e.g. Seattle, WA"
              className="w-full py-2.5 pl-10 pr-24 rounded-2xl bg-slate-50 border-2 border-slate-200 text-xs font-extrabold text-cocoa focus:outline-none focus:border-periwinkle focus:bg-white transition-all shadow-inner"
            />
            <button
              type="button"
              onClick={handleDetectLocation}
              disabled={isDetecting}
              className="absolute right-1.5 px-2.5 py-1.5 rounded-xl bg-slate-200 hover:bg-slate-300 text-cocoa text-xs font-extrabold transition-all flex items-center gap-1"
            >
              <Compass className={`w-3.5 h-3.5 ${isDetecting ? "animate-spin text-sunset" : "text-cocoa"}`} />
              <span>{isDetecting ? "Detecting..." : "Near Me"}</span>
            </button>
          </div>

          {/* Quick Hub Pills */}
          <div className="flex flex-wrap items-center gap-1.5 pt-1">
            <span className="text-xs font-bold text-cocoa-muted">Hubs:</span>
            {POPULAR_HUBS.map((hub) => (
              <button
                key={hub.label}
                type="button"
                onClick={() => handleSelectHub(hub)}
                className={`px-2.5 py-0.5 rounded-full text-xs font-extrabold transition-all ${
                  locationInput.toLowerCase().includes(hub.city.toLowerCase())
                    ? "bg-sunset text-white shadow-xs"
                    : "bg-slate-100 hover:bg-slate-200 text-cocoa"
                }`}
              >
                {hub.city}
              </button>
            ))}
          </div>
        </div>

        {/* Search Radius */}
        <div className="space-y-1.5 pt-1 border-t border-slate-100">
          <label className="block text-xs font-black uppercase tracking-wider text-cocoa-muted">
            Distance Radius
          </label>
          <div className="grid grid-cols-4 gap-1.5">
            {RADIUS_OPTIONS.map((opt) => {
              const isSelected = selectedRadius === opt.value;
              return (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => setSelectedRadius(opt.value)}
                  className={`py-2 px-1 rounded-xl text-xs font-extrabold border-2 transition-all flex items-center justify-center gap-1 ${
                    isSelected
                      ? "bg-periwinkle/15 border-periwinkle text-periwinkle-dark shadow-xs"
                      : "bg-slate-50 border-slate-200 text-cocoa hover:border-slate-300"
                  }`}
                >
                  {isSelected && <Check className="w-3 h-3" />}
                  <span>{opt.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Submit Button */}
        <div className="pt-2">
          <button
            type="submit"
            className="w-full py-3 px-4 rounded-full bg-sunset hover:bg-sunset-dark text-white text-xs font-black shadow-md shadow-sunset/30 transition-all active:scale-95 flex items-center justify-center gap-2"
          >
            <span>Update Search Area</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </form>
    </div>
  );
}
