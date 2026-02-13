import cors from "cors";
import { env } from "../utils/env.js";

const origin = env.NODE_ENV === "production" ? env.ALLOWED_ORIGIN : "*";

export const corsMiddleware = cors({ origin });
