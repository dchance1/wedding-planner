export const weddings = [
  {
    id: "20000000-0000-4000-8000-000000000001",
    name: "Alice & Bob's Garden Wedding",
    weddingDate: new Date("2027-06-12"),
    venue: "Oak + Ivy Garden",
    location: "Napa, California",
    estimatedGuests: 120,
    currency: "USD",
    createdById: "10000000-0000-4000-8000-000000000001",
  },
  {
    id: "20000000-0000-4000-8000-000000000002",
    name: "Bob & Carol's Riverside Celebration",
    weddingDate: new Date("2027-09-18"),
    venue: "Riverbend Hall",
    location: "Portland, Oregon",
    estimatedGuests: 75,
    currency: "USD",
    createdById: "10000000-0000-4000-8000-000000000002",
  },
] as const;

export const weddingMembers = [
  {
    weddingId: "20000000-0000-4000-8000-000000000001",
    userId: "10000000-0000-4000-8000-000000000001",
    role: "OWNER",
  },
  {
    weddingId: "20000000-0000-4000-8000-000000000001",
    userId: "10000000-0000-4000-8000-000000000002",
    role: "EDITOR",
  },
  {
    weddingId: "20000000-0000-4000-8000-000000000001",
    userId: "10000000-0000-4000-8000-000000000003",
    role: "VIEWER",
  },
  {
    weddingId: "20000000-0000-4000-8000-000000000002",
    userId: "10000000-0000-4000-8000-000000000002",
    role: "OWNER",
  },
  {
    weddingId: "20000000-0000-4000-8000-000000000002",
    userId: "10000000-0000-4000-8000-000000000001",
    role: "EDITOR",
  },
  {
    weddingId: "20000000-0000-4000-8000-000000000002",
    userId: "10000000-0000-4000-8000-000000000003",
    role: "EDITOR",
  },
] as const;
