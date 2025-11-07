import dotenv from "dotenv";
import path from "path";
import fs from "fs";

// Load .env file from the project root - handle missing file gracefully
const envPath = path.resolve(__dirname, "../../.env");
if (fs.existsSync(envPath)) {
  dotenv.config({ path: envPath });
}

export const NODE_ENV = process.env.NODE_ENV || "development";
export const PORT = process.env.PORT || "3001";
export const BASE_PATH = process.env.BASE_PATH || "";
