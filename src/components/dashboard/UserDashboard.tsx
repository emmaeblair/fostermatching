"use client";

import { useState, useMemo, useRef } from "react";
import { Pet } from "@/types/pet";
import { User } from "@/types/auth";
import { 
  ArrowLeft, 
  Heart, 
  MapPin, 
  ExternalLink, 
  Sparkles, 
  Trash2, 
  CheckCircle2, 
  LogOut,
  Building2,
  Clock,
  RotateCcw,
  Archive
} from "lucide-react";

interface UserDashboardProps {
  user: User;
  savedPets: Pet[];
  archivedPets?: Pet[];
  appliedPetIds: string[];
  isApplied: (petId: string) => boolean;
  onViewProfile: (pet: Pet) => void;
  onRemoveFromPack: (pet: Pet) => void;
  onRemoveArchivedPet?: (pet: Pet) => void;
  onOutboundApply?: (pet: Pet) => void;
  onReturnToMatching: () => void;
  onSignOut: () => void;
}

type StatusFilter = "all" | "applied" | "shortlisted" | "archived";

export function UserDashboard({
  user,
  savedPets,
  archivedPets = [],
  appliedPetIds,
  isApplied,
  onViewProfile,
  onRemoveFromPack,
  onRemoveArchivedPet,
  onOutboundApply,
  onReturnToMatching,
  onSignOut,
}: UserDashboardProps) {
  const [filter, setFilter] = useState<StatusFilter>("all");
  const [recentlyRemovedPet, setRecentlyRemovedPet] = useState<Pet | null>(null);
  const [confirmRemoveId, setConfirmRemoveId] = useState<string | null>(null);
  const undoTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  const handleRemovePet = (pet: Pet) => {
    if (undoTimeoutRef.current) {
      clearTimeout(undoTimeoutRef.current);
    }
    onRemoveFromPack(pet);
    setRecentlyRemovedPet(pet);
    setConfirmRemoveId(null);

    // Auto-dismiss undo notification after 7 seconds
    undoTimeoutRef.current = setTimeout(() => {
      setRecentlyRemovedPet(null);
    }, 7000);
  };

  const handleUndoRemoval = () => {
    if (recentlyRemovedPet) {
      if (undoTimeoutRef.current) {
        clearTimeout(undoTimeoutRef.current);
      }
      onRemoveFromPack(recentlyRemovedPet); // adds it back
      setRecentlyRemovedPet(null);
    }
  };

  const appliedCount = useMemo(() => {
    return savedPets.filter((p) => isApplied(p.id)).length;
  }, [savedPets, isApplied]);

  const shortlistedCount = useMemo(() => {
    return savedPets.length - appliedCount;
  }, [savedPets.length, appliedCount]);

  const displayedPets = useMemo(() => {
    if (filter === "archived") return archivedPets;
    return savedPets.filter((pet) => {
      const applied = isApplied(pet.id);
      if (filter === "applied") return applied;
      if (filter === "shortlisted") return !applied;
      return true;
    });
  }, [savedPets, archivedPets, filter, isApplied]);

  return (
    <div className="min-h-screen bg-biscuit px-4 sm:px-8 py-7 max-w-6xl mx-auto flex flex-col justify-between selection:bg-sunset selection:text-white animate-fade-in text-cocoa">
      
      {/* Top Dashboard Navigation */}
      <header className="flex flex-col sm:flex-row sm:items-center justify-between pb-6 border-b border-white/20 gap-4">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onReturnToMatching}
            className="w-10 h-10 rounded-2xl bg-white/95 hover:bg-white text-cocoa flex items-center justify-center shadow-md border border-white/30 transition-all active:scale-95 shrink-0"
            aria-label="Back to Browse & Match"
            title="Back to Match Deck"
          >
            <ArrowLeft className="w-5 h-5 text-cocoa" />
          </button>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="font-extrabold text-2xl tracking-tight text-white">
                My Pack Dashboard
              </h1>
              <span className="text-xs font-black px-2.5 py-0.5 rounded-full bg-white/20 text-white border border-white/30">
                {savedPets.length} Saved
              </span>
            </div>
            <p className="text-xs font-bold text-white/80">
              Welcome back, {user.name}! Track applications and manage your shortlist.
            </p>
          </div>
        </div>

        {/* Right User Bar */}
        <div className="flex items-center gap-2.5 self-end sm:self-auto">
          <button
            type="button"
            onClick={onReturnToMatching}
            className="px-4 py-2 rounded-full bg-sunset hover:bg-sunset-dark text-white text-xs font-extrabold shadow-md transition-all active:scale-95 flex items-center gap-1.5"
          >
            <span>Browse More Pets</span>
            <span aria-hidden="true">→</span>
          </button>

          <button
            type="button"
            onClick={onSignOut}
            className="px-3.5 py-2 rounded-full bg-white/90 hover:bg-white text-cocoa text-xs font-extrabold shadow-sm border border-white/30 transition-all flex items-center gap-1.5"
            title="Sign out of account"
          >
            <LogOut className="w-3.5 h-3.5 text-cocoa-muted" />
            <span className="hidden sm:inline">Sign Out</span>
          </button>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="my-auto py-6 space-y-6">
        
        {/* Status Metrics Bar & Filter Tabs */}
        <div className="bg-white/95 rounded-[28px] p-4 sm:p-5 shadow-xl border border-white/30 flex flex-col md:flex-row md:items-center justify-between gap-4">
          
          {/* Quick Metrics */}
          <div className="flex flex-wrap items-center gap-4 sm:gap-6">
            <div>
              <span className="text-xs font-bold text-cocoa-muted block">Total Saved</span>
              <span className="text-xl sm:text-2xl font-black text-cocoa">{savedPets.length}</span>
            </div>
            <div className="h-8 w-px bg-slate-200" />
            <div>
              <span className="text-xs font-bold text-cocoa-muted block">Applications Submitted</span>
              <span className="text-xl sm:text-2xl font-black text-sunset">{appliedCount}</span>
            </div>
            <div className="h-8 w-px bg-slate-200" />
            <div>
              <span className="text-xs font-bold text-cocoa-muted block">Shortlisted</span>
              <span className="text-xl sm:text-2xl font-black text-periwinkle">{shortlistedCount}</span>
            </div>
            <div className="h-8 w-px bg-slate-200" />
            <div>
              <span className="text-xs font-bold text-cocoa-muted block">No Longer Available</span>
              <span className="text-xl sm:text-2xl font-black text-slate-500">{archivedPets.length}</span>
            </div>
          </div>

          {/* Filter Pills */}
          <div className="flex flex-wrap items-center gap-1.5 bg-slate-100 p-1.5 rounded-full border border-slate-200 self-start md:self-auto">
            <button
              type="button"
              onClick={() => setFilter("all")}
              className={`px-3.5 py-1.5 rounded-full text-xs font-extrabold transition-all ${
                filter === "all"
                  ? "bg-white text-cocoa shadow-sm"
                  : "text-cocoa-muted hover:text-cocoa"
              }`}
            >
              All ({savedPets.length})
            </button>
            <button
              type="button"
              onClick={() => setFilter("applied")}
              className={`px-3.5 py-1.5 rounded-full text-xs font-extrabold transition-all ${
                filter === "applied"
                  ? "bg-sunset text-white shadow-sm"
                  : "text-cocoa-muted hover:text-cocoa"
              }`}
            >
              Applied 💌 ({appliedCount})
            </button>
            <button
              type="button"
              onClick={() => setFilter("shortlisted")}
              className={`px-3.5 py-1.5 rounded-full text-xs font-extrabold transition-all ${
                filter === "shortlisted"
                  ? "bg-periwinkle text-white shadow-sm"
                  : "text-cocoa-muted hover:text-cocoa"
              }`}
            >
              Shortlisted ♥ ({shortlistedCount})
            </button>
            <button
              type="button"
              onClick={() => setFilter("archived")}
              className={`px-3.5 py-1.5 rounded-full text-xs font-extrabold transition-all ${
                filter === "archived"
                  ? "bg-cocoa text-white shadow-sm"
                  : "text-cocoa-muted hover:text-cocoa"
              }`}
              title="Pets you previously saved that are no longer available on rescue sites"
            >
              Archive 📦 ({archivedPets.length})
            </button>
          </div>

        </div>

        {/* Archive Context Banner (Explains that these are previously saved pets that became unavailable) */}
        {filter === "archived" && (
          <div className="bg-white/95 rounded-2xl p-4 shadow-sm border border-slate-200/80 flex items-start gap-3 animate-fade-in">
            <div className="w-8 h-8 rounded-xl bg-slate-100 flex items-center justify-center shrink-0 text-slate-600">
              <Archive className="w-4 h-4" />
            </div>
            <div className="space-y-0.5">
              <h4 className="text-xs font-black text-cocoa">Previously Saved • No Longer Available</h4>
              <p className="text-xs font-medium text-cocoa-muted leading-relaxed">
                These are companions you previously saved to your pack that are no longer available for adoption because they were adopted by another family or removed from rescue listings.
              </p>
            </div>
          </div>
        )}

        {/* Pets Cards Grid */}
        {displayedPets.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {displayedPets.map((pet) => {
              const hasApplied = isApplied(pet.id);
              const isArchived = filter === "archived" || pet.status === "adopted" || pet.status === "removed_from_shelter";
              return (
                <div
                  key={pet.id}
                  className="bg-white rounded-[28px] overflow-hidden shadow-xl border border-white/40 flex flex-col justify-between transition-all hover:shadow-2xl"
                >
                  {/* Card Image with Status Badges (Click to open full profile) */}
                  <div 
                    onClick={() => onViewProfile(pet)}
                    className="relative h-56 bg-slate-900 overflow-hidden cursor-pointer group"
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        onViewProfile(pet);
                      }
                    }}
                    aria-label={`View profile for ${pet.name}`}
                  >
                    <img
                      src={pet.photos[0]}
                      alt={pet.name}
                      className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                    />

                    {/* Match Score Badge */}
                    <div className="absolute top-3 left-3 bg-sunset text-white font-extrabold text-xs px-3 py-1 rounded-full shadow-md flex items-center gap-1 border border-white/30">
                      <span>★ {pet.matchScore}% Match</span>
                    </div>

                    {/* Status Badge */}
                    <div className="absolute top-3 right-3">
                      {isArchived ? (
                        <span className="text-xs font-black px-3 py-1 rounded-full bg-slate-800 text-white shadow-md flex items-center gap-1 border border-white/30">
                          <Archive className="w-3.5 h-3.5" />
                          <span>{pet.status === "adopted" ? "Adopted 🎉" : "Archived"}</span>
                        </span>
                      ) : hasApplied ? (
                        <span className="text-xs font-black px-3 py-1 rounded-full bg-candy text-white shadow-md flex items-center gap-1 border border-white/30">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>Applied</span>
                        </span>
                      ) : (
                        <span className="text-xs font-black px-3 py-1 rounded-full bg-white/95 text-cocoa shadow-md flex items-center gap-1 border border-cocoa/10">
                          <Heart className="w-3.5 h-3.5 text-sunset fill-sunset" />
                          <span>Shortlisted</span>
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Body Content */}
                  <div className="p-4 sm:p-5 flex-1 flex flex-col justify-between space-y-3">
                    
                    <div>
                      {/* Name - Breed (Clickable to open profile) */}
                      <div className="flex items-baseline justify-between gap-2">
                        <button
                          type="button"
                          onClick={() => onViewProfile(pet)}
                          className="text-left text-lg font-black text-cocoa tracking-tight leading-snug hover:text-sunset transition-colors cursor-pointer"
                        >
                          {pet.name} <span className="text-sm font-bold text-cocoa/75">— {pet.breed}</span>
                        </button>
                        <span className="text-xs font-extrabold text-cocoa-muted shrink-0">
                          {pet.age}
                        </span>
                      </div>

                      {/* Location & Shelter */}
                      <p className="text-xs font-bold text-cocoa-muted flex items-center gap-1.5 mt-1">
                        <MapPin className="w-3.5 h-3.5 text-sunset shrink-0" />
                        <span>{pet.shelter.name} • {pet.distanceMiles} mi ({pet.shelter.city})</span>
                      </p>

                      {/* Archived Notice Banner */}
                      {isArchived && (
                        <div className="p-2.5 rounded-xl bg-slate-100 border border-slate-200 text-xs font-medium text-cocoa-muted space-y-0.5 mt-2">
                          <div className="font-extrabold text-cocoa flex items-center gap-1">
                            <Archive className="w-3.5 h-3.5 text-cocoa-muted" />
                            <span>{pet.archivedReason || "Listing removed by rescue syndication"}</span>
                          </div>
                          {pet.archivedDate && (
                            <p className="text-xs text-cocoa-muted">Archived on {pet.archivedDate}</p>
                          )}
                        </div>
                      )}

                      {/* Decoded Flags */}
                      <div className="flex flex-wrap gap-1.5 pt-2.5">
                        {pet.decodedNotes.map((note, nIdx) => (
                          <span
                            key={nIdx}
                            className={`text-xs font-bold px-2.5 py-1 rounded-full shadow-xs ${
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

                    {/* Actions */}
                    <div className="pt-3 border-t border-slate-100 flex flex-col gap-2">
                      <div className="flex items-center gap-2">
                        {/* Outbound Link Button */}
                        {isArchived ? (
                          <div className="flex-1 py-2.5 px-3 rounded-full text-xs font-bold bg-slate-100 text-cocoa-muted border border-slate-200 text-center flex items-center justify-center gap-1">
                            <span>No longer on shelter site</span>
                          </div>
                        ) : (
                          <a
                            href={pet.shelter.applicationUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            onClick={() => {
                              if (!hasApplied) {
                                onOutboundApply?.(pet);
                              }
                            }}
                            className={`flex-1 py-2.5 px-3 rounded-full text-xs font-extrabold flex items-center justify-center gap-1.5 transition-all shadow-sm ${
                              hasApplied
                                ? "bg-slate-100 hover:bg-slate-200 text-cocoa border border-slate-200"
                                : "bg-sunset hover:bg-sunset-dark text-white"
                            }`}
                          >
                            <span>{hasApplied ? "View Shelter Form" : "Apply on Shelter Site"}</span>
                            <ExternalLink className="w-3 h-3" />
                          </a>
                        )}

                        {/* View Profile Modal Button */}
                        <button
                          type="button"
                          onClick={() => onViewProfile(pet)}
                          className="py-2.5 px-3.5 rounded-full bg-periwinkle/15 hover:bg-periwinkle/25 text-periwinkle-dark text-xs font-extrabold transition-all flex items-center gap-1.5 active:scale-95 shrink-0"
                          title="View full companion profile & lifestyle decoder"
                        >
                          <Sparkles className="w-3.5 h-3.5 text-sunset" />
                          <span>View Profile</span>
                        </button>

                        {/* Actions */}
                        {isArchived ? (
                          onRemoveArchivedPet && (
                            <button
                              type="button"
                              onClick={() => onRemoveArchivedPet(pet)}
                              className="w-9 h-9 rounded-full bg-slate-100 hover:bg-red-50 hover:text-red-600 text-cocoa-muted flex items-center justify-center transition-colors shrink-0"
                              title="Remove from archive"
                              aria-label={`Remove ${pet.name} from archive`}
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          )
                        ) : confirmRemoveId === pet.id ? (
                          <div className="flex items-center gap-1 bg-red-50 p-1 rounded-full border border-red-200 animate-fade-in shrink-0">
                            <button
                              type="button"
                              onClick={() => handleRemovePet(pet)}
                              className="px-2.5 py-1 rounded-full bg-red-600 hover:bg-red-700 text-white text-xs font-black shadow-xs transition-all active:scale-95"
                            >
                              Confirm
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmRemoveId(null)}
                              className="px-2 py-1 rounded-full bg-white hover:bg-slate-100 text-cocoa text-xs font-bold"
                            >
                              Cancel
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setConfirmRemoveId(pet.id)}
                            className="w-9 h-9 rounded-full bg-slate-100 hover:bg-red-50 hover:text-red-600 text-cocoa-muted flex items-center justify-center transition-colors shrink-0"
                            title="Remove from saved pack"
                            aria-label={`Remove ${pet.name} from pack`}
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </div>

                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="bg-white/95 rounded-[32px] p-8 sm:p-12 text-center shadow-xl border border-white/30 space-y-4 max-w-lg mx-auto">
            <div className="w-16 h-16 rounded-full bg-slate-100 text-cocoa mx-auto flex items-center justify-center text-3xl shadow-inner">
              {filter === "archived" ? "📦" : filter === "applied" ? "💌" : "🐾"}
            </div>
            <div className="space-y-1">
              <h3 className="text-xl font-extrabold text-cocoa">
                {filter === "archived"
                  ? "No unavailable companions in your archive"
                  : filter === "applied" 
                  ? "No shelter applications submitted yet" 
                  : filter === "shortlisted"
                  ? "All saved companions have been applied for!"
                  : "Your saved pack is empty"}
              </h3>
              <p className="text-xs font-semibold text-cocoa-muted leading-relaxed">
                {filter === "archived"
                  ? "When pets you previously saved get adopted or are removed from rescue websites, they'll appear here so you never lose track of them."
                  : filter === "applied"
                  ? "When you find a rescue companion you love, click 'Apply on Shelter Site' to track them here."
                  : "Return to the matching deck to browse local rescue dogs and cats and shortlist your favorites."}
              </p>
            </div>
            <button
              type="button"
              onClick={onReturnToMatching}
              className="py-3 px-6 rounded-full bg-sunset hover:bg-sunset-dark text-white text-xs font-extrabold shadow-md transition-all active:scale-95 inline-flex items-center gap-1.5"
            >
              <span>Browse & Match Deck</span>
              <span aria-hidden="true">→</span>
            </button>
          </div>
        )}

      </main>

      {/* Floating Undo Removal Notification */}
      {recentlyRemovedPet && (
        <aside
          role="status"
          aria-live="polite"
          className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 bg-cocoa text-white px-5 py-3 rounded-full shadow-2xl flex items-center gap-3.5 border border-white/20 animate-fade-in text-xs font-bold"
        >
          <span>Removed <strong>{recentlyRemovedPet.name}</strong> from your pack</span>
          <button
            type="button"
            onClick={handleUndoRemoval}
            className="px-3.5 py-1.5 rounded-full bg-sunset hover:bg-sunset-dark text-white font-black shadow-xs transition-all active:scale-95 flex items-center gap-1.5 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Undo</span>
          </button>
        </aside>
      )}

      {/* Footer */}
      <footer className="pt-6 border-t border-white/20 flex items-center justify-between text-xs font-bold text-white/80">
        <span>Rescue inventory sourced from public rescue syndication (RescueGroups.org v5 format)</span>
        <span className="font-extrabold text-white">AdoptionMatch</span>
      </footer>

    </div>
  );
}
