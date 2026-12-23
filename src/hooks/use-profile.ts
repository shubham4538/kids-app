export type Gender = "boy" | "girl" | "other";

// Same seeds and backgrounds as the Lumio prototype's avatar set
export const avatarSeeds = [
  "Aarav",
  "Diya",
  "Kabir",
  "Meera",
  "Vihaan",
  "Anika",
  "Reyansh",
  "Saanvi",
  "Arjun",
  "Ishita",
  "Vivaan",
  "Myra",
  "Advik",
  "Kiara",
  "Neel",
  "Tara",
];

export const avatarUrl = (seed: string) =>
  `https://api.dicebear.com/9.x/big-smile/png?size=160&seed=${encodeURIComponent(seed)}` +
  "&backgroundColor=FFD9B8,DCD0FF,BFE6FF,B4EFD5,FFE9A8,FFC6D2";
