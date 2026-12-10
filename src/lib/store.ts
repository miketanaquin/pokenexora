"use client";
import { create } from "zustand";
import { persist } from "zustand/middleware";
export type Team = { name: string; members: string[] };
export function addMember(members: string[], slug: string, max = 6) {
  return members.includes(slug) || members.length >= max
    ? members
    : [...members, slug];
}
export function toggleMember(members: string[], slug: string) {
  return members.includes(slug)
    ? members.filter((member) => member !== slug)
    : [...members, slug];
}
type State = {
  favorites: string[];
  team: Team;
  saved: Team[];
  comparison: string[];
  theme: "dark" | "light";
  hydrated: boolean;
  favorite: (slug: string) => void;
  add: (slug: string) => void;
  compare: (slug: string) => void;
  setTeam: (team: Team) => void;
  save: () => void;
  deleteSaved: (name: string) => void;
  toggleTheme: () => void;
  ready: () => void;
};
export const blankTeam: Team = { name: "", members: [] };
export const useArchive = create<State>()(
  persist(
    (set) => ({
      favorites: [],
      team: blankTeam,
      saved: [],
      comparison: [],
      theme: "dark",
      hydrated: false,
      favorite: (slug) =>
        set((s) => ({ favorites: toggleMember(s.favorites, slug) })),
      add: (slug) =>
        set((s) => ({
          team: { ...s.team, members: addMember(s.team.members, slug) },
        })),
      compare: (slug) =>
        set((s) => ({ comparison: addMember(s.comparison, slug, 3) })),
      setTeam: (team) =>
        set({
          team: {
            name: team.name.slice(0, 60),
            members: [...new Set(team.members)].slice(0, 6),
          },
        }),
      save: () =>
        set((s) => {
          const name = s.team.name.trim() || "Untitled team";
          const team = { ...s.team, name };
          return {
            team,
            saved: [...s.saved.filter((t) => t.name !== name), team],
          };
        }),
      deleteSaved: (name) =>
        set((s) => ({ saved: s.saved.filter((team) => team.name !== name) })),
      toggleTheme: () =>
        set((s) => ({ theme: s.theme === "dark" ? "light" : "dark" })),
      ready: () => set({ hydrated: true }),
    }),
    {
      name: "pokeverse-archive-v1",
      skipHydration: true,
      partialize: ({ favorites, team, saved, comparison, theme }) => ({
        favorites,
        team,
        saved,
        comparison,
        theme,
      }),
      onRehydrateStorage: () => (state) => state?.ready(),
    },
  ),
);
