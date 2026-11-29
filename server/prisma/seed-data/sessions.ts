export const sessions = [
  {
    id: "11000000-0000-4000-8000-000000000001",
    userId: "10000000-0000-4000-8000-000000000001",
    tokenHash: "seed-session-alice",
    expiresAt: new Date("2027-06-01T00:00:00.000Z"),
  },
  {
    id: "11000000-0000-4000-8000-000000000002",
    userId: "10000000-0000-4000-8000-000000000002",
    tokenHash: "seed-session-bob",
    expiresAt: new Date("2027-06-01T00:00:00.000Z"),
  },
  {
    id: "11000000-0000-4000-8000-000000000003",
    userId: "10000000-0000-4000-8000-000000000003",
    tokenHash: "seed-session-carol",
    expiresAt: new Date("2027-06-01T00:00:00.000Z"),
  },
] as const;
