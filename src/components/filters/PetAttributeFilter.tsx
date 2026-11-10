"use client";

import { PetAttributeFilters } from "@/hooks/usePetDeck";
import { SlidersHorizontal, Check, RotateCcw } from "lucide-react";

interface PetAttributeFilterProps {
  attributeFilters: PetAttributeFilters;
  onSetFilter: <K extends keyof PetAttributeFilters>(
    key: K,
    value: PetAttributeFilters[K]
  ) => void;
  onResetFilters: () => void;
  hasActiveFilters: boolean;
}

const BREED_OPTIONS = [
  { label: "All Breeds", value: "all" },
  { label: "Terrier Mix", value: "terrier" },
  { label: "Australian Shepherd Mix", value: "australian shepherd" },
  { label: "Golden Retriever Mix", value: "golden retriever" },
  { label: "Domestic Short Hair", value: "domestic short hair" },
  { label: "Calico Short Hair", value: "calico" },
];

const COLOR_OPTIONS = [
  { label: "All Colors", value: "all" },
  { label: "Golden / Blonde", value: "golden" },
  { label: "Tan & White", value: "tan" },
  { label: "Tri-color", value: "tri-color" },
  { label: "White & Gray", value: "gray" },
  { label: "Calico", value: "calico" },
];

const SIZE_OPTIONS: { label: string; value: PetAttributeFilters["size"] }[] = [
  { label: "All", value: "all" },
  { label: "Small (<25 lbs)", value: "Small" },
  { label: "Medium (25–55 lbs)", value: "Medium" },
  { label: "Large (55+ lbs)", value: "Large" },
];

const GENDER_OPTIONS: { label: string; value: PetAttributeFilters["gender"] }[] = [
  { label: "All", value: "all" },
  { label: "Male ♂", value: "Male" },
  { label: "Female ♀", value: "Female" },
];

const AGE_OPTIONS: { label: string; value: PetAttributeFilters["age"] }[] = [
  { label: "All Ages", value: "all" },
  { label: "Puppy / Kitten (<1 yr)", value: "puppy_kitten" },
  { label: "Young (1–3 yrs)", value: "young" },
  { label: "Adult (4–7 yrs)", value: "adult" },
  { label: "Senior (8+ yrs)", value: "senior" },
];

export function PetAttributeFilter({
  attributeFilters,
  onSetFilter,
  onResetFilters,
  hasActiveFilters,
}: PetAttributeFilterProps) {
  // Count how many attribute filters are active
  const activeCount = [
    attributeFilters.breed !== "all",
    attributeFilters.size !== "all",
    attributeFilters.gender !== "all",
    attributeFilters.age !== "all",
    attributeFilters.color !== "all",
    attributeFilters.goodWithDogs,
    attributeFilters.goodWithCats,
    attributeFilters.goodWithKids,
  ].filter(Boolean).length;

  return (
    <div className="bg-white/95 rounded-[28px] p-5 shadow-xl border border-cocoa/15 text-cocoa space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between pb-3 border-b border-cocoa/10">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-xl bg-sunset/15 text-sunset-dark flex items-center justify-center font-bold">
            <SlidersHorizontal className="w-4 h-4 text-sunset" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="font-extrabold text-sm tracking-tight text-cocoa">
                Pet Attribute Filter
              </h2>
              {activeCount > 0 && (
                <span className="text-xs font-black px-2 py-0.5 rounded-full bg-sunset text-white shadow-xs">
                  {activeCount} active
                </span>
              )}
            </div>
            <p className="text-xs font-medium text-cocoa-muted">
              Filter by physical &amp; behavioral traits
            </p>
          </div>
        </div>

        {hasActiveFilters && (
          <button
            type="button"
            onClick={onResetFilters}
            className="text-xs font-extrabold text-sunset hover:text-sunset-dark transition-colors flex items-center gap-1 active:scale-95"
          >
            <RotateCcw className="w-3 h-3" />
            <span>Reset</span>
          </button>
        )}
      </div>

      {/* Row 1: Breed & Color Selects */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div className="space-y-1">
          <label htmlFor="filter-breed-select" className="block text-xs font-black uppercase tracking-wider text-cocoa-muted">
            Breed
          </label>
          <select
            id="filter-breed-select"
            value={attributeFilters.breed}
            onChange={(e) => onSetFilter("breed", e.target.value)}
            className="w-full py-2 px-3 rounded-xl bg-slate-50 border-2 border-slate-200 text-xs font-extrabold text-cocoa focus:outline-none focus:border-periwinkle focus:bg-white transition-all cursor-pointer"
          >
            {BREED_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>

        <div className="space-y-1">
          <label htmlFor="filter-color-select" className="block text-xs font-black uppercase tracking-wider text-cocoa-muted">
            Color
          </label>
          <select
            id="filter-color-select"
            value={attributeFilters.color}
            onChange={(e) => onSetFilter("color", e.target.value)}
            className="w-full py-2 px-3 rounded-xl bg-slate-50 border-2 border-slate-200 text-xs font-extrabold text-cocoa focus:outline-none focus:border-periwinkle focus:bg-white transition-all cursor-pointer"
          >
            {COLOR_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Row 2: Size Range Pills */}
      <div className="space-y-1.5">
        <label className="block text-xs font-black uppercase tracking-wider text-cocoa-muted">
          Size Range
        </label>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
          {SIZE_OPTIONS.map((opt) => {
            const isSelected = attributeFilters.size === opt.value;
            return (
              <button
                key={opt.value}
                type="button"
                onClick={() => onSetFilter("size", opt.value)}
                className={`py-1.5 px-2.5 rounded-xl text-xs font-extrabold border transition-all text-center ${
                  isSelected
                    ? "bg-sunset text-white border-sunset shadow-xs"
                    : "bg-slate-50 border-slate-200 text-cocoa hover:bg-slate-100"
                }`}
              >
                {opt.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Row 3: Gender & Age Range */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {/* Gender */}
        <div className="space-y-1.5">
          <label className="block text-xs font-black uppercase tracking-wider text-cocoa-muted">
            Gender
          </label>
          <div className="grid grid-cols-3 gap-1.5">
            {GENDER_OPTIONS.map((opt) => {
              const isSelected = attributeFilters.gender === opt.value;
              return (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => onSetFilter("gender", opt.value)}
                  className={`py-1.5 px-2 rounded-xl text-xs font-extrabold border transition-all text-center ${
                    isSelected
                      ? "bg-sunset text-white border-sunset shadow-xs"
                      : "bg-slate-50 border-slate-200 text-cocoa hover:bg-slate-100"
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Age Range */}
        <div className="space-y-1">
          <label htmlFor="filter-age-select" className="block text-xs font-black uppercase tracking-wider text-cocoa-muted">
            Age Range
          </label>
          <select
            id="filter-age-select"
            value={attributeFilters.age}
            onChange={(e) => onSetFilter("age", e.target.value as PetAttributeFilters["age"])}
            className="w-full py-2 px-3 rounded-xl bg-slate-50 border-2 border-slate-200 text-xs font-extrabold text-cocoa focus:outline-none focus:border-periwinkle focus:bg-white transition-all cursor-pointer"
          >
            {AGE_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Row 4: Good With (Social Compatibility) */}
      <div className="space-y-1.5 pt-1 border-t border-slate-100">
        <label className="block text-xs font-black uppercase tracking-wider text-cocoa-muted">
          Good With (Social Compatibility)
        </label>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => onSetFilter("goodWithDogs", !attributeFilters.goodWithDogs)}
            className={`px-3 py-1.5 rounded-full text-xs font-extrabold transition-all flex items-center gap-1.5 border ${
              attributeFilters.goodWithDogs
                ? "bg-sunset text-white border-sunset shadow-xs"
                : "bg-slate-50 text-cocoa border-slate-200 hover:bg-slate-100"
            }`}
          >
            {attributeFilters.goodWithDogs && <Check className="w-3.5 h-3.5" />}
            <span>🐶 Other Dogs</span>
          </button>

          <button
            type="button"
            onClick={() => onSetFilter("goodWithCats", !attributeFilters.goodWithCats)}
            className={`px-3 py-1.5 rounded-full text-xs font-extrabold transition-all flex items-center gap-1.5 border ${
              attributeFilters.goodWithCats
                ? "bg-sunset text-white border-sunset shadow-xs"
                : "bg-slate-50 text-cocoa border-slate-200 hover:bg-slate-100"
            }`}
          >
            {attributeFilters.goodWithCats && <Check className="w-3.5 h-3.5" />}
            <span>🐱 Cats</span>
          </button>

          <button
            type="button"
            onClick={() => onSetFilter("goodWithKids", !attributeFilters.goodWithKids)}
            className={`px-3 py-1.5 rounded-full text-xs font-extrabold transition-all flex items-center gap-1.5 border ${
              attributeFilters.goodWithKids
                ? "bg-sunset text-white border-sunset shadow-xs"
                : "bg-slate-50 text-cocoa border-slate-200 hover:bg-slate-100"
            }`}
          >
            {attributeFilters.goodWithKids && <Check className="w-3.5 h-3.5" />}
            <span>👶 Kids</span>
          </button>
        </div>
      </div>
    </div>
  );
}
