// Public on the page and in the repo. Venue and times come from the API, only for valid invite links.
export const wedding = {
  couple: "מיכאל & ניצן",
  dateLabel: "יום שישי, 26.03.2027",
  rsvpBy: "__.__",
};

export type Person = {
  hair: "short" | "curly";
  hairColor: string;
  skin: string;
  beard: boolean;
  glasses: boolean;
  // Sash or cloak color, so the two dresses read apart.
  accent: string;
};

// Same order as the title, so in RTL Michael stands on the right.
export const couple: [Person, Person] = [
  { hair: "short", hairColor: "#2b1d14", skin: "#f1c6a0", beard: true, glasses: true, accent: "#2f9e8f" },
  { hair: "curly", hairColor: "#4a2c1a", skin: "#f1c6a0", beard: false, glasses: false, accent: "#e8735a" },
];
