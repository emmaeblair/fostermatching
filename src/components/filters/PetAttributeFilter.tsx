"use client";

import { useState } from "react";
import { AgeBucket, HypoallergenicFilter, PetAttributeFilters } from "@/hooks/usePetDeck";
import { SlidersHorizontal, RotateCcw, ChevronDown, Check, Search } from "lucide-react";

interface PetAttributeFilterProps {
  attributeFilters: PetAttributeFilters;
  availableBreeds: string[];
  onSetFilter: <K extends keyof PetAttributeFilters>(
    key: K,
    value: PetAttributeFilters[K]
  ) => void;
  onResetFilters: () => void;
  hasActiveFilters: boolean;
}

const AGE_OPTIONS: { label: string; value: AgeBucket }[] = [
  { label: "Puppy / Kitten (<1 yr)", value: "puppy_kitten" },
  { label: "Young (1–3 yrs)", value: "young" },
  { label: "Adult (4–7 yrs)", value: "adult" },
  { label: "Senior (8+ yrs)", value: "senior" },
];

const GENDER_OPTIONS: { label: string; value: "Male" | "Female" }[] = [
  { label: "Male", value: "Male" },
  { label: "Female", value: "Female" },
];

const HYPOALLERGENIC_OPTIONS: { label: string; value: HypoallergenicFilter }[] = [
  { label: "Any", value: "any" },
  { label: "Yes", value: "yes" },
  { label: "No", value: "no" },
  { label: "Unknown", value: "unknown" },
];

interface MultiSelectDropdownProps<T extends string> {
  label: string;
  placeholder: string;
  options: { label: string; value: T }[];
  selected: T[];
  onChange: (next: T[]) => void;
  searchable?: boolean;
}

function MultiSelectDropdown<T extends string>({
  label,
  placeholder,
  options,
  selected,
  onChange,
  searchable = false,
}: MultiSelectDropdownProps<T>) {
  const [isOpen, setIsOpen] = useState(false);
  const [query, setQuery] = useState("");

  const toggleValue = (val: T) => {
    if (selected.includes(val)) {
      onChange(selected.filter((v) => v !== val));
    } else {
      onChange([...selected, val]);
    }
  };

  const filteredOptions = searchable && query.trim()
    ? options.filter((opt) => opt.label.toLowerCase().includes(query.trim().toLowerCase()))
    : options;

  const summaryText =
    selected.length === 0
      ? placeholder
      : selected.length === 1
      ? options.find((o) => o.value === selected[0])?.label ?? selected[0]
      : `${selected.length} selected`;

  return (
    <div className="space-y-1">
      <span className="block text-xs font-black uppercase tracking-wider text-cocoa-muted">
        {label}
      </span>
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        aria-expanded={isOpen}
        className={`w-full py-1.5 px-2.5 rounded-xl border text-xs font-extrabold transition-all flex items-center justify-between gap-2 ${
          selected.length > 0
            ? "bg-periwinkle-light border-periwinkle text-cocoa"
            : "bg-slate-50 border-slate-200 text-cocoa hover:bg-slate-100"
        }`}
      >
        <span className="truncate">{summaryText}</span>
        <ChevronDown
          className={`w-3.5 h-3.5 text-cocoa-muted shrink-0 transition-transform ${
            isOpen ? "rotate-180" : ""
          }`}
        />
      </button>

      {isOpen && (
        <div className="p-2 rounded-xl bg-white border border-slate-200 shadow-md space-y-1.5">
          {searchable && (
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-cocoa-muted absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={`Search ${label.toLowerCase()}...`}
                className="w-full py-1.5 pl-8 pr-2.5 rounded-lg bg-slate-50 border border-slate-200 text-xs font-semibold text-cocoa focus:outline-none focus:border-periwinkle"
              />
            </div>
          )}

          <div className="max-h-36 overflow-y-auto space-y-1">
            {filteredOptions.length > 0 ? (
              filteredOptions.map((opt) => {
                const isChecked = selected.includes(opt.value);
                return (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => toggleValue(opt.value)}
                    className={`w-full py-1.5 px-2 rounded-lg text-xs font-bold flex items-center justify-between gap-2 text-left transition-colors ${
                      isChecked
                        ? "bg-sunset/10 text-sunset-dark"
                        : "text-cocoa hover:bg-slate-50"
                    }`}
                  >
                    <span className="truncate">{opt.label}</span>
                    <span
                      className={`w-4 h-4 rounded flex items-center justify-center shrink-0 border ${
                        isChecked
                          ? "bg-sunset border-sunset text-white"
                          : "border-slate-300 bg-white"
                      }`}
                    >
                      {isChecked && <Check className="w-3 h-3" />}
                    </span>
                  </button>
                );
              })
            ) : (
              <p className="text-xs font-medium text-cocoa-muted py-1 px-2">No matches</p>
            )}
          </div>

          {selected.length > 0 && (
            <button
              type="button"
              onClick={() => onChange([])}
              className="w-full pt-1 border-t border-slate-100 text-xs font-extrabold text-sunset hover:underline text-left px-1"
            >
              Clear {label.toLowerCase()}
            </button>
          )}
        </div>
      )}
    </div>
  );
}

export function PetAttributeFilter({
  attributeFilters,
  availableBreeds,
  onSetFilter,
  onResetFilters,
  hasActiveFilters,
}: PetAttributeFilterProps) {
  const activeCount = [
    attributeFilters.breeds.length > 0,
    attributeFilters.ages.length > 0,
    attributeFilters.genders.length > 0,
    attributeFilters.minWeight.trim() !== "" || attributeFilters.maxWeight.trim() !== "",
    attributeFilters.hypoallergenic !== "any",
  ].filter(Boolean).length;

  const breedOptions = availableBreeds.map((b) => ({ label: b, value: b }));

  return (
    <div className="bg-white/95 rounded-[24px] p-4 shadow-xl border border-cocoa/15 text-cocoa space-y-3">
      {/* Header */}
      <div className="flex items-center justify-between pb-2.5 border-b border-cocoa/10">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-lg bg-sunset/15 text-sunset flex items-center justify-center font-bold shrink-0">
            <SlidersHorizontal className="w-3.5 h-3.5 text-sunset" />
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <h2 className="font-extrabold text-xs sm:text-sm tracking-tight text-cocoa">
                Pet Attribute Filters
              </h2>
              {activeCount > 0 && (
                <span className="text-xs font-black px-1.5 py-0.2 rounded-full bg-sunset text-white shadow-xs">
                  {activeCount}
                </span>
              )}
            </div>
            <p className="text-xs font-medium text-cocoa-muted leading-tight">
              Physical traits
            </p>
          </div>
        </div>

        {hasActiveFilters && (
          <button
            type="button"
            onClick={onResetFilters}
            className="text-xs font-extrabold text-sunset hover:text-sunset-dark transition-colors flex items-center gap-1 active:scale-95 shrink-0"
          >
            <RotateCcw className="w-3 h-3" />
            <span>Reset</span>
          </button>
        )}
      </div>

      {/* Breed Multi-Select (Derived dynamically + Not Specified) */}
      <MultiSelectDropdown
        label="Breed"
        placeholder="All Breeds"
        options={breedOptions}
        selected={attributeFilters.breeds}
        onChange={(next) => onSetFilter("breeds", next)}
        searchable
      />

      {/* Age Multi-Select */}
      <MultiSelectDropdown
        label="Age"
        placeholder="All Ages"
        options={AGE_OPTIONS}
        selected={attributeFilters.ages}
        onChange={(next) => onSetFilter("ages", next)}
      />

      {/* Gender Multi-Select */}
      <MultiSelectDropdown
        label="Gender"
        placeholder="All Genders"
        options={GENDER_OPTIONS}
        selected={attributeFilters.genders}
        onChange={(next) => onSetFilter("genders", next)}
      />

      {/* Weight Range (Interval Overlap + lbs / kg toggle) */}
      <div className="space-y-1.5">
        <div className="flex items-center justify-between">
          <span className="text-xs font-black uppercase tracking-wider text-cocoa-muted">
            Weight Range
          </span>
          <div className="inline-flex rounded-full bg-slate-100 p-0.5 border border-slate-200">
            <button
              type="button"
              onClick={() => onSetFilter("weightUnit", "lbs")}
              className={`px-2 py-0.5 rounded-full text-xs font-extrabold transition-all ${
                attributeFilters.weightUnit === "lbs"
                  ? "bg-sunset text-white"
                  : "text-cocoa-muted hover:text-cocoa"
              }`}
            >
              lbs
            </button>
            <button
              type="button"
              onClick={() => onSetFilter("weightUnit", "kg")}
              className={`px-2 py-0.5 rounded-full text-xs font-extrabold transition-all ${
                attributeFilters.weightUnit === "kg"
                  ? "bg-sunset text-white"
                  : "text-cocoa-muted hover:text-cocoa"
              }`}
            >
              kg
            </button>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-1.5">
          <input
            type="number"
            min={0}
            inputMode="decimal"
            aria-label={`Min weight (${attributeFilters.weightUnit})`}
            placeholder={`Min (${attributeFilters.weightUnit})`}
            value={attributeFilters.minWeight}
            onChange={(e) => onSetFilter("minWeight", e.target.value)}
            className="w-full py-1.5 px-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs font-extrabold text-cocoa focus:outline-none focus:border-periwinkle focus:bg-white"
          />
          <input
            type="number"
            min={0}
            inputMode="decimal"
            aria-label={`Max weight (${attributeFilters.weightUnit})`}
            placeholder={`Max (${attributeFilters.weightUnit})`}
            value={attributeFilters.maxWeight}
            onChange={(e) => onSetFilter("maxWeight", e.target.value)}
            className="w-full py-1.5 px-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs font-extrabold text-cocoa focus:outline-none focus:border-periwinkle focus:bg-white"
          />
        </div>
      </div>

      {/* Hypoallergenic Single-Select (Any / Yes / No / Unknown) */}
      <div className="space-y-1">
        <label
          htmlFor="filter-hypoallergenic-select"
          className="block text-xs font-black uppercase tracking-wider text-cocoa-muted"
        >
          Hypoallergenic
        </label>
        <select
          id="filter-hypoallergenic-select"
          value={attributeFilters.hypoallergenic}
          onChange={(e) =>
            onSetFilter("hypoallergenic", e.target.value as HypoallergenicFilter)
          }
          className="w-full py-1.5 px-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs font-extrabold text-cocoa focus:outline-none focus:border-periwinkle focus:bg-white transition-all cursor-pointer"
        >
          {HYPOALLERGENIC_OPTIONS.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
      </div>
    </div>
  );
}
