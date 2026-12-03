import 'dotenv/config';
import app from "./app.ts";

const PORT = Number(process.env.PORT) || 3000;

// Ensure DATABASE_URL is set or throw an error if missing
if (!process.env.DATABASE_URL?.trim()) {
  throw new Error("DATABASE_URL environment variable is required");
}

app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});