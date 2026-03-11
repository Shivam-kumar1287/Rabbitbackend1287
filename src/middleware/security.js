import helmet from "helmet";
import rateLimit from "express-rate-limit";

export function applySecurityMiddleware(app) {
  app.disable("x-powered-by");

  app.use(
    helmet({
      crossOriginResourcePolicy: { policy: "cross-origin" },
    })
  );

  const limiter = rateLimit({
    windowMs: 60 * 1000,
    max: 20,
    standardHeaders: true,
    legacyHeaders: false,
    message: { success: false, error: "Too many requests, please try again later." },
  });

  app.use("/api/", limiter);
}
