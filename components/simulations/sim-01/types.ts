export interface Sim01State {
  phase: 1 | 2 | 3 | 4;
  // Phase 1
  calories: number | null;
  // Phase 2
  mcRevealed: boolean;
  energyWh: number | null;
  // Phase 3
  timeMinutes: number | null;
  watts: number | null;
  // Phase 4 — stored here so state survives back navigation
  p4TvWatts: string;
  p4Episodes: string;
  p4EpisodeMinutes: string;
  p4Miles: string;
  p4Submitted: boolean;
  p4ClassmateValues: number[];
}

export const INITIAL_STATE: Sim01State = {
  phase: 1,
  calories: null,
  mcRevealed: false,
  energyWh: null,
  timeMinutes: null,
  watts: null,
  p4TvWatts: "",
  p4Episodes: "",
  p4EpisodeMinutes: "",
  p4Miles: "",
  p4Submitted: false,
  p4ClassmateValues: [],
};

export const VALID = {
  tvWatts: { min: 50, max: 400 },
};

export const PHASES = [
  { num: 1 as const, label: "The Walk" },
  { num: 2 as const, label: "What Is a Calorie?" },
  { num: 3 as const, label: "Energy → Power" },
  { num: 4 as const, label: "Fermi Problem" },
];
