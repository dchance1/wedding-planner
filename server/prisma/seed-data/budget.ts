export const budgetCategories = [
  {
    id: "23000000-0000-4000-8000-000000000001",
    weddingId: "20000000-0000-4000-8000-000000000001",
    name: "Venue",
    plannedAmount: "18000.00",
  },
  {
    id: "23000000-0000-4000-8000-000000000002",
    weddingId: "20000000-0000-4000-8000-000000000001",
    name: "Catering",
    plannedAmount: "15000.00",
  },
  {
    id: "23000000-0000-4000-8000-000000000003",
    weddingId: "20000000-0000-4000-8000-000000000001",
    name: "Photography",
    plannedAmount: "5000.00",
  },
] as const;

export const vendors = [
  {
    id: "24000000-0000-4000-8000-000000000001",
    weddingId: "20000000-0000-4000-8000-000000000001",
    name: "Harvest Table Catering",
    category: "Catering",
    contactName: "Megan Foster",
    email: "hello@harvesttable.example",
    phone: "707-555-0141",
    website: "https://harvesttable.example",
    estimatedCost: "14500.00",
    status: "BOOKED",
  },
  {
    id: "24000000-0000-4000-8000-000000000002",
    weddingId: "20000000-0000-4000-8000-000000000001",
    name: "Golden Hour Photography",
    category: "Photography",
    contactName: "Jordan Lee",
    email: "jordan@goldenhour.example",
    phone: "415-555-0194",
    estimatedCost: "4800.00",
    status: "CONTACTED",
  },
] as const;

export const expenses = [
  {
    id: "25000000-0000-4000-8000-000000000001",
    weddingId: "20000000-0000-4000-8000-000000000001",
    categoryId: "23000000-0000-4000-8000-000000000001",
    name: "Venue deposit",
    amount: "3000.00",
    status: "PAID",
    paidAt: new Date("2026-10-08T12:00:00.000Z"),
  },
  {
    id: "25000000-0000-4000-8000-000000000002",
    weddingId: "20000000-0000-4000-8000-000000000001",
    categoryId: "23000000-0000-4000-8000-000000000002",
    vendorId: "24000000-0000-4000-8000-000000000001",
    name: "Wedding catering",
    amount: "14500.00",
    status: "COMMITTED",
    dueDate: new Date("2027-05-12"),
  },
  {
    id: "25000000-0000-4000-8000-000000000003",
    weddingId: "20000000-0000-4000-8000-000000000001",
    categoryId: "23000000-0000-4000-8000-000000000003",
    vendorId: "24000000-0000-4000-8000-000000000002",
    name: "Photography package",
    amount: "4800.00",
    status: "PLANNED",
  },
] as const;

export const vendorPayments = [
  {
    id: "26000000-0000-4000-8000-000000000001",
    weddingId: "20000000-0000-4000-8000-000000000001",
    vendorId: "24000000-0000-4000-8000-000000000001",
    description: "Initial catering deposit",
    amount: "3000.00",
    status: "PAID",
    dueDate: new Date("2026-11-15"),
    paidAt: new Date("2026-11-12T10:00:00.000Z"),
  },
  {
    id: "26000000-0000-4000-8000-000000000002",
    weddingId: "20000000-0000-4000-8000-000000000001",
    vendorId: "24000000-0000-4000-8000-000000000001",
    description: "Catering balance - second payment",
    amount: "5750.00",
    status: "PENDING",
    dueDate: new Date("2027-03-15"),
  },
] as const;
