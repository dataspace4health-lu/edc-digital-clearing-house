import dotenv from "dotenv";
import path from "path";

// Load .env file from the project root
dotenv.config({ path: path.resolve(__dirname, "../../.env") });

export const { NODE_ENV, PORT, BASE_PATH } = process.env;
