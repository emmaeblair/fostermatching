export interface RescueOrganization {
  id: string;
  name: string;
  location: string;
  distance: string;
  tagline: string;
  description: string;
  badge: string;
  websiteUrl: string;
  intakeType: "Foster-Based" | "Shelter & Foster" | "Cat Specialist" | "Senior & Medical";
  availablePetsCount: number;
}

export const LOCAL_RESCUES: RescueOrganization[] = [
  {
    id: "rescue-1",
    name: "Seattle Humane Society",
    location: "Bellevue, WA",
    distance: "8.2 mi away",
    tagline: "Lifesaving open-door foster network & adoption center",
    description: "Connects thousands of adoptable dogs and cats with compassionate foster families and permanent homes each year.",
    badge: "Open Admission",
    websiteUrl: "https://www.seattlehumane.org",
    intakeType: "Shelter & Foster",
    availablePetsCount: 42,
  },
  {
    id: "rescue-2",
    name: "Northwest Dog Project",
    location: "Seattle & PNW Regional",
    distance: "12.5 mi away",
    tagline: "Dedicated to rescuing, rehabilitating & rehoming dogs in real foster homes",
    description: "100% foster-based network providing behavioral assessments in true home environments before permanent adoption.",
    badge: "100% Foster-Based",
    websiteUrl: "https://www.northwestdogproject.org",
    intakeType: "Foster-Based",
    availablePetsCount: 26,
  },
  {
    id: "rescue-3",
    name: "Seattle Area Feline Rescue (SAFe)",
    location: "Shoreline, WA",
    distance: "10.4 mi away",
    tagline: "Feline specialists dedicated to vulnerable cats & kittens",
    description: "Specializes in neonatal care, shy companion rehabilitation, and pairing cats with compatible apartment lifestyles.",
    badge: "Cat Specialists",
    websiteUrl: "https://www.seattleareafelinerescue.org",
    intakeType: "Cat Specialist",
    availablePetsCount: 38,
  },
  {
    id: "rescue-4",
    name: "Homeward Pet Adoption Center",
    location: "Woodinville, WA",
    distance: "14.1 mi away",
    tagline: "Comprehensive rescue, spay/neuter clinic & behavior support",
    description: "Pairs thoughtful matching with post-adoption training consultations to ensure lifelong companionship success.",
    badge: "Behavior Support",
    websiteUrl: "https://www.homewardpet.org",
    intakeType: "Shelter & Foster",
    availablePetsCount: 19,
  },
];

export interface RescueFaqItem {
  question: string;
  answer: string;
  tag: string;
}

export const RESCUE_ESSENTIALS: RescueFaqItem[] = [
  {
    question: "What is the 3-3-3 Rule?",
    answer: "A proven rescue guideline: 3 days to decompress from kennel stress, 3 weeks to learn your home routine and feel safe, and 3 months to build complete trust and show their true personality.",
    tag: "Transition Guide",
  },
  {
    question: "Where does pet information come from?",
    answer: "AdoptionMatch syncs directly with what local shelters and rescues post. We surface their notes, photos, and behavior assessments so you can see the latest details provided by their caretakers.",
    tag: "How We Match",
  },
  {
    question: "How do adoption applications work?",
    answer: "AdoptionMatch surfaces syndicated rescue profiles from local PNW shelters. When ready, click 'Apply on Shelter Site' to submit directly with the rescue organization.",
    tag: "Adoption Steps",
  },
];
