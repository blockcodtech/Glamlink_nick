export interface FoundingPro {
  id: number;
  name: string;
  title: string;
  specialty: string;
  location: string;
  isFounder?: boolean;
  certificationLevel: "Bronze" | "Silver" | "Gold" | "Platinum";
  yearsExperience: number;
}

export interface FoundingProsPaginationProps {
  cardsPerPage?: number; // 4-10
  cardsPerRow?: number; // 3-5
}

export type SortBy = "name" | "location";
export type SortDirection = "asc" | "desc";