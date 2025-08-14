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

export interface PaginationCarouselCleanProps {
  cardsPerPage?: number; // Number of cards to show per page (default: 5)
}

export type SortBy = "name" | "location";
export type SortDirection = "asc" | "desc";