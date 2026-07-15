export interface SimMeta {
  id: string;
  slug: string;
  phase: string;
  title: string;
  description: string;
  duration: string;
  status: "available" | "locked";
}

export const SIMULATIONS: SimMeta[] = [
  {
    id: "sim-01",
    slug: "sim-01",
    phase: "SIM 01",
    title: "The Walk",
    description:
      "Walk one mile. Measure your energy output in calories, translate it into watts, and use your own body as a measuring instrument to answer a question about your TV.",
    duration: "45–60 min",
    status: "available",
  },
];

export const PLACEHOLDER_SIMS: Pick<SimMeta, "phase" | "title" | "description" | "status">[] = [
  {
    phase: "SIM 02",
    title: "Coming Soon",
    description:
      "The next simulation builds on your walking wattage to ask a larger question about labor and energy at a different scale.",
    status: "locked",
  },
  {
    phase: "SIM 03",
    title: "Coming Soon",
    description: "A third simulation in the Math of Energy Lab sequence.",
    status: "locked",
  },
];
