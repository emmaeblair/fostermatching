"use client";

import { useState, useEffect, useCallback } from "react";
import { Pet } from "@/types/pet";
import { ChevronLeft, ChevronRight, Heart, X, MapPin, Sparkles, CheckCircle2, PawPrint, ExternalLink } from "lucide-react";

interface PetCardProps {
  pet: Pet;
  isApplied?: boolean;
  onPass: () => void;
  onSave: () => void;
  onViewProfile?: () => void;
  canUndo?: boolean;
  onUndo?: () => void;
  canPrev?: boolean;
  onPrev?: () => void;
  canNext?: boolean;
  onNext?: () => void;
  currentNumber?: number;
  totalNumber?: number;
  isAuthenticated?: boolean;
}

export function PetCard({
  pet,
  isApplied,
  onPass,
  onSave,
  onViewProfile,
  canUndo,
  onUndo,
  canPrev,
  onPrev,
  canNext,
  onNext,
  currentNumber,
  totalNumber,
  isAuthenticated = true,
}: PetCardProps) {
  const [photoIndex, setPhotoIndex] = useState(0);
  const [photoFailed, setPhotoFailed] = useState(false);

  // Reset photo state whenever a new pet card loads
  useEffect(() => {
    setPhotoIndex(0);
    setPhotoFailed(false);
  }, [pet.id]);

  const hasPhotos = pet.photos.length > 0 && !photoFailed;
  const listingHref = pet.listingUrl || pet.shelter.applicationUrl;

  const nextPhoto = useCallback(() => {
    if (pet.photos.length === 0) return;
    setPhotoFailed(false);
    setPhotoIndex((prev) => (prev + 1) % pet.photos.length);
  }, [pet.photos.length]);

  const prevPhoto = useCallback(() => {
    if (pet.photos.length === 0) return;
    setPhotoFailed(false);
    setPhotoIndex((prev) => (prev - 1 + pet.photos.length) % pet.photos.length);
  }, [pet.photos.length]);

  // Arrow keys cycle through photos on desktop
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) {
        return;
      }
      if (e.key === "ArrowLeft") {
        e.preventDefault();
        prevPhoto();
      } else if (e.key === "ArrowRight") {
        e.preventDefault();
        nextPhoto();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [nextPhoto, prevPhoto]);

  return (
    <div className="w-full max-w-md mx-auto flex flex-col gap-2.5 select-none animate-fade-in">
      {/* Companion Deck Counter: Placed above card so it is clearly distinct from photo dashes */}
      {currentNumber && totalNumber && (
        <div className="flex items-center justify-between px-2 text-xs font-black text-white">
          <div className="flex items-center gap-1.5 bg-cocoa/30 backdrop-blur-md px-3.5 py-1.5 rounded-full border border-white/20 shadow-xs">
            <PawPrint className="w-3.5 h-3.5 text-mango fill-mango" />
            <span>Companion {currentNumber} of {totalNumber}</span>
          </div>
          <span className="text-white/80 font-medium text-xs hidden sm:inline">
            Rotate through pet images with arrows
          </span>
        </div>
      )}

      {/* Main Hero Card (Clean White Surface with Biscuit Warmth) */}
      <div 
        onClick={onViewProfile}
        className="group relative bg-white rounded-[32px] p-4 shadow-xl border border-cocoa/15 text-cocoa flex flex-col gap-3.5 cursor-pointer transition-all duration-300 hover:scale-[1.01] hover:border-sunset/40"
      >
        {/* Photo Container (with clean placeholder fallback when no photo is available) */}
        <div className="relative h-[380px] sm:h-[420px] rounded-[24px] overflow-hidden bg-periwinkle-light shadow-inner">
          {hasPhotos ? (
            <img
              src={pet.photos[photoIndex]}
              alt={`${pet.name} photo ${photoIndex + 1}`}
              onError={() => setPhotoFailed(true)}
              className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-102"
            />
          ) : (
            <div className="w-full h-full flex flex-col items-center justify-center gap-2.5 text-periwinkle-dark bg-periwinkle-light">
              <div className="w-16 h-16 rounded-2xl bg-white/90 flex items-center justify-center shadow-sm border border-periwinkle/20">
                <PawPrint className="w-8 h-8 text-periwinkle" />
              </div>
              <span className="text-xs font-extrabold text-cocoa-muted">
                No photo provided by rescue
              </span>
            </div>
          )}

          {/* Top Story Progress Bars */}
          {hasPhotos && (
            <div className="absolute top-3 left-3.5 right-3.5 flex gap-1.5 z-10">
              {pet.photos.map((_, idx) => (
                <div
                  key={idx}
                  className={`h-1.5 flex-1 rounded-full transition-all duration-200 ${
                    idx === photoIndex ? "bg-white shadow-sm" : "bg-white/40"
                  }`}
                />
              ))}
            </div>
          )}

          {/* Top Floating Applied Badge */}
          {isApplied && (
            <div className="absolute top-7 right-3.5 z-10 pointer-events-none">
              <span className="text-xs font-extrabold px-3 py-1.5 rounded-full bg-candy text-white shadow-md flex items-center gap-1.5 border border-white/30">
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>Applied</span>
              </span>
            </div>
          )}

          {/* Match Score Floating Badge (Electric Tangerine Orange) */}
          {pet.matchScore && (
            <div className="absolute bottom-3 left-3.5 bg-sunset text-white font-extrabold text-xs px-3.5 py-1.5 rounded-full shadow-lg flex items-center gap-1.5 border border-white/40 z-10">
              <Sparkles className="w-3.5 h-3.5 fill-white" />
              <span>{pet.matchScore}% Match</span>
            </div>
          )}

          {/* Tap Chevron Arrows */}
          {pet.photos.length > 1 && (
            <>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  prevPhoto();
                }}
                className="absolute left-2.5 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-black/45 hover:bg-black/75 text-white flex items-center justify-center backdrop-blur-md transition-all shadow-md z-10"
                aria-label="Previous photo"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  nextPhoto();
                }}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-black/45 hover:bg-black/75 text-white flex items-center justify-center backdrop-blur-md transition-all shadow-md z-10"
                aria-label="Next photo"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            </>
          )}
        </div>

        {/* Pet Name - Breed, Age, Weight & Location Stats */}
        <div className="px-1 pt-0.5 space-y-1.5">
          <div className="flex items-baseline justify-between gap-3">
            <h2 className="text-xl sm:text-2xl font-extrabold tracking-tight text-cocoa leading-snug">
              {pet.name}{" "}
              <span className="text-lg sm:text-xl font-bold text-cocoa/75">
                — {pet.breed || "Breed not specified"}
              </span>
            </h2>
            <span className="text-sm font-extrabold text-cocoa-muted shrink-0">
              {pet.age}
              {pet.weightRangeLbs
                ? ` • ${Math.round(pet.weightRangeLbs.min)}–${Math.round(pet.weightRangeLbs.max)} lbs`
                : pet.weightLbs !== undefined
                ? ` • ${Math.round(pet.weightLbs)} lbs`
                : ""}
            </span>
          </div>

          <div className="flex items-center justify-between gap-2">
            <p className="text-sm font-bold text-cocoa-muted flex items-center gap-1.5 min-w-0 truncate">
              <MapPin className="w-4 h-4 text-sunset shrink-0" />
              <span className="truncate">
                {pet.distanceMiles} mi away ({pet.shelter.city}
                {pet.shelter.state ? `, ${pet.shelter.state}` : ""})
              </span>
            </p>
            {listingHref && (
              <a
                href={listingHref}
                target="_blank"
                rel="noopener noreferrer"
                onClick={(e) => e.stopPropagation()}
                className="text-xs font-extrabold text-periwinkle-dark hover:text-sunset inline-flex items-center gap-1 shrink-0 transition-colors"
                title="Open original rescue listing in a new tab"
              >
                <span>Listing</span>
                <ExternalLink className="w-3 h-3" />
              </a>
            )}
          </div>
        </div>

        {/* Nested Prompt Block (Buttercup Accent Surface) */}
        {pet.prompts.length > 0 && (
          <div className="bg-mango/25 rounded-[22px] p-4 text-cocoa border border-mango/40 shadow-xs space-y-1">
            <span className="text-xs uppercase tracking-wider font-extrabold text-sunset-dark block">
              {pet.prompts[0].question}
            </span>
            <p className="text-xs font-bold leading-relaxed text-pretty text-cocoa/90">
              &ldquo;{pet.prompts[0].answer}&rdquo;
            </p>
          </div>
        )}

        {/* Decoded Badges */}
        <div className="flex flex-wrap gap-1.5 px-0.5">
          {pet.decodedNotes.map((note, idx) => (
            <span
              key={idx}
              className={`text-xs font-bold px-3 py-1.5 rounded-full shadow-xs ${
                note.type === "green_flag"
                  ? "bg-slate-100 text-cocoa border border-slate-200"
                  : "bg-lilac text-cocoa border border-periwinkle/30"
              }`}
            >
              {note.badgeText}
            </span>
          ))}
        </div>
      </div>

      {/* Action Controls: Neutral Prev [<] + Not My Fit [X] + Save & Match [♥] + Neutral Next [>] */}
      <div className="flex items-center gap-2 pt-0.5">
        {/* Neutral Prev Button (Move back without deciding) */}
        <button
          type="button"
          onClick={onPrev || onUndo}
          disabled={!canPrev && !canUndo}
          className={`w-11 h-11 sm:w-12 sm:h-12 rounded-full border flex items-center justify-center transition-all shrink-0 ${
            canPrev || canUndo
              ? "bg-white hover:bg-slate-100 text-cocoa border-slate-200 shadow-md active:scale-95 cursor-pointer"
              : "bg-white/40 text-cocoa-muted/30 border-slate-200/40 cursor-not-allowed"
          }`}
          title={canPrev || canUndo ? "Previous companion (browse back without deciding)" : "Start of deck"}
          aria-label="Previous companion"
        >
          <ChevronLeft className="w-5 h-5" />
        </button>

        {/* Not My Fit (Pass / Reject decision - only shown for logged in users) */}
        {isAuthenticated && (
          <button
            type="button"
            onClick={onPass}
            className="flex-1 py-3 px-3 sm:px-4 rounded-full bg-white hover:bg-slate-50 text-xs font-black text-cocoa border border-slate-200 shadow-md transition-all active:scale-95 flex items-center justify-center gap-1.5"
            title="Pass on companion (not a fit for my home)"
          >
            <X className="w-4 h-4 text-cocoa-muted shrink-0" />
            <span className="whitespace-nowrap">Not My Fit</span>
          </button>
        )}

        {/* Save & Match (Save / Shortlist decision) */}
        <button
          type="button"
          onClick={onSave}
          className="flex-1 py-3 px-3 sm:px-5 rounded-full bg-sunset hover:bg-sunset-dark text-xs font-black text-white shadow-xl shadow-sunset/30 transition-all active:scale-95 flex items-center justify-center gap-1.5 group"
          title="Save companion to your pack shortlist"
        >
          <Heart className="w-4 h-4 text-white fill-white group-hover:scale-115 transition-transform shrink-0" />
          <span className="whitespace-nowrap">Save &amp; Match</span>
        </button>

        {/* Neutral Next Button (Move forward without deciding) */}
        <button
          type="button"
          onClick={onNext}
          disabled={!canNext}
          className={`w-11 h-11 sm:w-12 sm:h-12 rounded-full border flex items-center justify-center transition-all shrink-0 ${
            canNext
              ? "bg-white hover:bg-slate-100 text-cocoa border-slate-200 shadow-md active:scale-95 cursor-pointer"
              : "bg-white/40 text-cocoa-muted/30 border-slate-200/40 cursor-not-allowed"
          }`}
          title={canNext ? "Next companion (browse forward without deciding)" : "End of deck"}
          aria-label="Next companion"
        >
          <ChevronRight className="w-5 h-5" />
        </button>
      </div>
    </div>
  );
}
