import { Router } from "express";
import { getLiveness, getReadiness } from "../controllers/healthController";

const router = Router();

// Routes
router.get("/", getReadiness);
router.get("/live", getLiveness);

export default router;
