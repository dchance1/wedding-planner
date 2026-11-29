export const tasks = [
  {
    id: "21000000-0000-4000-8000-000000000001",
    weddingId: "20000000-0000-4000-8000-000000000001",
    title: "Confirm venue contract",
    description: "Review and sign the final venue agreement.",
    status: "COMPLETED",
    priority: "HIGH",
    dueDate: new Date("2026-12-15"),
    completedAt: new Date("2026-11-20T15:30:00.000Z"),
  },
  {
    id: "21000000-0000-4000-8000-000000000002",
    weddingId: "20000000-0000-4000-8000-000000000001",
    title: "Send save the dates",
    status: "IN_PROGRESS",
    priority: "HIGH",
    dueDate: new Date("2027-01-15"),
  },
  {
    id: "21000000-0000-4000-8000-000000000003",
    weddingId: "20000000-0000-4000-8000-000000000001",
    title: "Schedule final tasting",
    status: "TODO",
    priority: "MEDIUM",
    dueDate: new Date("2027-04-20"),
  },
] as const;

export const guests = [
  {
    id: "22000000-0000-4000-8000-000000000001",
    weddingId: "20000000-0000-4000-8000-000000000001",
    firstName: "Emma",
    lastName: "Wilson",
    email: "emma@example.com",
    rsvpStatus: "ATTENDING",
    plusOneAllowed: true,
    plusOneName: "James Wilson",
  },
  {
    id: "22000000-0000-4000-8000-000000000002",
    weddingId: "20000000-0000-4000-8000-000000000001",
    firstName: "Daniel",
    lastName: "Kim",
    email: "daniel@example.com",
    rsvpStatus: "PENDING",
    plusOneAllowed: false,
  },
  {
    id: "22000000-0000-4000-8000-000000000003",
    weddingId: "20000000-0000-4000-8000-000000000001",
    firstName: "Priya",
    lastName: "Patel",
    rsvpStatus: "DECLINED",
    notes: "Unable to travel",
  },
] as const;
