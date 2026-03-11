import { parseSalesFile } from "../services/fileParser.js";
import { generateSalesSummary } from "../services/aiService.js";
import { sendSummaryEmail } from "../services/emailService.js";
import { logEvent } from "../models/logModel.js";

export async function handleUpload(req, res, next) {
  try {
    const email = String(req.body.email || "").trim();
    if (!email) return res.status(400).json({ success: false, error: "Email is required." });

    if (!req.file) return res.status(400).json({ success: false, error: "File is required." });

    const parsed = await parseSalesFile(req.file.path);
    const summary = await generateSalesSummary(parsed);

    await sendSummaryEmail({ to: email, summary });

    await logEvent({
      type: "UPLOAD_SUMMARY_SENT",
      meta: {
        email,
        filename: req.file.filename,
        rows: parsed?.rows?.length || 0,
      },
    });

    return res.json({ success: true, message: "Summary generated and emailed successfully." });
  } catch (err) {
    await logEvent({
      type: "ERROR",
      meta: { message: err?.message || String(err) },
    });
    next(err);
  }
}
