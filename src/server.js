import express from "express";
import cors from "cors";
import morgan from "morgan";
import dotenv from "dotenv";
import swaggerUi from "swagger-ui-express";
import YAML from "yamljs";
import { fileURLToPath } from "url";
import path from "path";

import uploadRoutes from "./routes/uploadRoutes.js";
import { applySecurityMiddleware } from "./middleware/security.js";
import { connectDb } from "./config/db.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config({ path: path.join(__dirname, "..", ".env") });

console.log("GEMINI_API_KEY loaded:", process.env.GEMINI_API_KEY?.slice(0, 6));

const app = express();

const PORT = process.env.PORT || 5000;
const CLIENT_ORIGIN = process.env.CLIENT_ORIGIN || "http://localhost:5173";

await connectDb();

const corsOptions = {
  origin: CLIENT_ORIGIN,
  credentials: false,
  methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization"],
};

app.use(cors(corsOptions));
app.options("*", cors(corsOptions));

app.use(express.json({ limit: "1mb" }));
app.use(morgan("dev"));

applySecurityMiddleware(app);

const openapiPath = path.join(__dirname, "docs", "openapi.yaml");
const openapi = YAML.load(openapiPath);

app.use("/api/docs", swaggerUi.serve, swaggerUi.setup(openapi));

app.get("/api/health", (req, res) => res.json({ ok: true }));

app.use("/api/upload", uploadRoutes);

app.use((err, req, res, next) => {
  console.error("API error:", err?.message);
  if (err?.stack) console.error(err.stack);
  const status = err.statusCode || 500;
  res.status(status).json({
    success: false,
    error: err.message || "Internal Server Error",
  });
});

app.listen(PORT, () => {
  console.log(`Backend running on http://localhost:${PORT}`);
  console.log(`Swagger at http://localhost:${PORT}/api/docs`);
});
