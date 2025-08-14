import { FoundingPro } from "./types";

// Generate 37 mock professionals
export const generateMockPros = (): FoundingPro[] => {
  const firstNames = [
    "Melanie", "Sarah", "Jessica", "Maria", "Ashley", "Emma", "Olivia", "Sophia", 
    "Isabella", "Mia", "Charlotte", "Amelia", "Harper", "Evelyn", "Abigail",
    "Emily", "Elizabeth", "Sofia", "Avery", "Ella", "Madison", "Scarlett",
    "Victoria", "Aria", "Grace", "Chloe", "Camila", "Penelope", "Riley",
    "Layla", "Lillian", "Nora", "Zoey", "Mila", "Aubrey", "Hannah", "Lily"
  ];

  const specialties = [
    "Skincare Specialist", "Makeup Artist", "Hair Stylist", "Nail Technician",
    "Lash & Brow Expert", "Medical Aesthetician", "Massage Therapist", "Body Contouring",
    "Permanent Makeup", "Color Specialist", "Extension Specialist", "Wellness Coach",
    "Holistic Beauty", "Microblading Expert", "Chemical Peel Specialist"
  ];

  const cities = [
    "Las Vegas", "Los Angeles", "Miami", "New York", "Chicago", "Dallas",
    "Phoenix", "Houston", "Atlanta", "Denver", "Seattle", "San Francisco",
    "Boston", "Austin", "Nashville", "Orlando", "San Diego"
  ];

  const certLevels: Array<"Bronze" | "Silver" | "Gold" | "Platinum"> = ["Bronze", "Silver", "Gold", "Platinum"];

  return Array.from({ length: 37 }, (_, i) => ({
    id: i + 1,
    name: firstNames[i] || firstNames[i % firstNames.length],
    title: i === 0 ? "Founder Of Glamlink" : specialties[i % specialties.length],
    specialty: i === 0 ? "Founder Of Glamlink" : specialties[i % specialties.length],
    location: cities[i % cities.length],
    isFounder: i === 0,
    certificationLevel: certLevels[i % certLevels.length],
    yearsExperience: ((i * 3) % 15) + 1
  }));
};