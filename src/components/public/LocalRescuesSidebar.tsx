"use client";

import { useState } from "react";
import { LOCAL_RESCUES, RESCUE_ESSENTIALS } from "@/data/mock-rescues";
import { ExternalLink, Building2, BookOpen, ChevronRight, Sparkles, Heart } from "lucide-react";

interface LocalRescuesSidebarProps {
  onOpenSignIn: () => void;
}

export function LocalRescuesSidebar({ onOpenSignIn }: LocalRescuesSidebarProps) {
  const [activeFaqIndex, setActiveFaqIndex] = useState(0);

  return (
    <div className="space-y-5 animate-fade-in text-cocoa">
      
      {/* Panel 1: Local Rescue Partners */}
      <div className="bg-white/95 rounded-[28px] p-5 shadow-xl border border-white/30 space-y-3.5">
        <div className="flex items-center justify-between pb-2 border-b border-cocoa/10">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-full bg-periwinkle/20 text-periwinkle flex items-center justify-center font-bold">
              <Building2 className="w-4 h-4" />
            </div>
            <div>
              <h2 className="font-extrabold text-sm tracking-tight text-cocoa">
                Local Rescue Partners
              </h2>
              <p className="text-xs font-semibold text-cocoa-muted">
                Public rescues syndicated on AdoptionMatch
              </p>
            </div>
          </div>
          <span className="text-xs font-extrabold px-2.5 py-0.5 rounded-full bg-slate-100 text-cocoa border border-slate-200">
            {LOCAL_RESCUES.length} Shelters
          </span>
        </div>

        {/* Rescues Directory Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-h-[300px] overflow-y-auto pr-1">
          {LOCAL_RESCUES.map((rescue) => (
            <div
              key={rescue.id}
              className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200/80 hover:border-periwinkle/40 hover:bg-white transition-all space-y-2 flex flex-col justify-between"
            >
              <div>
                <div className="flex items-start justify-between gap-1.5">
                  <h3 className="font-extrabold text-xs text-cocoa leading-snug">
                    {rescue.name}
                  </h3>
                  <span className="text-xs font-extrabold px-2 py-0.5 rounded-full bg-periwinkle/15 text-periwinkle-dark shrink-0">
                    {rescue.badge}
                  </span>
                </div>
                <p className="text-xs font-semibold text-cocoa-muted mt-1">
                  {rescue.location} • {rescue.distance}
                </p>
                <p className="text-xs font-medium text-cocoa/80 line-clamp-2 mt-1.5 leading-relaxed">
                  {rescue.description}
                </p>
              </div>

              <div className="flex items-center justify-between pt-2 border-t border-slate-200/60 text-xs">
                <span className="font-bold text-sunset">
                  {rescue.availablePetsCount} pets in care
                </span>
                <a
                  href={rescue.websiteUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-extrabold text-periwinkle hover:text-periwinkle-dark flex items-center gap-1 transition-colors"
                  title={`Visit ${rescue.name} website`}
                >
                  <span>Visit</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Panel 2: Rescue Essentials & The 3-3-3 Rule */}
      <div className="bg-white/95 rounded-[28px] p-5 shadow-xl border border-white/30 space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-full bg-sunset/20 text-sunset flex items-center justify-center font-bold">
              <BookOpen className="w-4 h-4" />
            </div>
            <div>
              <h2 className="font-extrabold text-sm tracking-tight text-cocoa">
                Rescue Guide & Compatibility
              </h2>
              <p className="text-xs font-semibold text-cocoa-muted">
                Essential knowledge for thoughtful adoption
              </p>
            </div>
          </div>
          <span className="text-xs font-extrabold px-2.5 py-0.5 rounded-full bg-mango/40 text-cocoa">
            {RESCUE_ESSENTIALS[activeFaqIndex].tag}
          </span>
        </div>

        <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-1.5">
          <h3 className="text-xs font-extrabold text-sunset">
            {RESCUE_ESSENTIALS[activeFaqIndex].question}
          </h3>
          <p className="text-xs font-medium leading-relaxed text-cocoa/90">
            {RESCUE_ESSENTIALS[activeFaqIndex].answer}
          </p>
        </div>

        <div className="flex items-center justify-between pt-1">
          <span className="text-xs font-bold text-cocoa-muted">
            Topic {activeFaqIndex + 1} of {RESCUE_ESSENTIALS.length}
          </span>
          <button
            type="button"
            onClick={() => setActiveFaqIndex((prev) => (prev + 1) % RESCUE_ESSENTIALS.length)}
            className="text-xs font-extrabold text-sunset hover:text-sunset-dark flex items-center gap-1 transition-colors"
          >
            <span>Next Guide Topic</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Panel 3: Sign In Callout Card */}
      <div className="bg-white/95 rounded-[28px] p-5 shadow-xl border border-white/30 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-sunset text-white flex items-center justify-center shrink-0 shadow-md">
            <Heart className="w-5 h-5 fill-white" />
          </div>
          <div>
            <h3 className="font-extrabold text-xs sm:text-sm text-cocoa">
              Want to save dogs to your pack?
            </h3>
            <p className="text-xs font-semibold text-cocoa-muted">
              Create a free account or sign in to track applications and build your shortlist.
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={onOpenSignIn}
          className="px-4 py-2.5 rounded-full bg-sunset hover:bg-sunset-dark text-white text-xs font-extrabold shadow-md transition-all active:scale-95 shrink-0 flex items-center gap-1.5"
        >
          <Sparkles className="w-3.5 h-3.5 fill-white" />
          <span>Sign In</span>
        </button>
      </div>

    </div>
  );
}
