import fs from "fs";
import path from "path";
import csv from "csv-parser";
import xlsx from "xlsx";

function normalizeRow(row) {
  const out = {};
  for (const [k, v] of Object.entries(row)) {
    const key = String(k || "").trim();
    if (!key) continue;
    out[key] = typeof v === "string" ? v.trim() : v;
  }
  return out;
}

async function parseCsv(filePath) {
  return new Promise((resolve, reject) => {
    const rows = [];
    fs.createReadStream(filePath)
      .pipe(csv())
      .on("data", (data) => rows.push(normalizeRow(data)))
      .on("end", () => resolve(rows))
      .on("error", reject);
  });
}

function parseXlsx(filePath) {
  const workbook = xlsx.readFile(filePath, { cellDates: true });
  const sheetName = workbook.SheetNames?.[0];
  if (!sheetName) return [];

  const sheet = workbook.Sheets[sheetName];
  const json = xlsx.utils.sheet_to_json(sheet, { defval: "" });
  return json.map(normalizeRow);
}

export async function parseSalesFile(filePath) {
  const ext = path.extname(filePath).toLowerCase();

  let rows;
  if (ext === ".csv") rows = await parseCsv(filePath);
  else if (ext === ".xlsx") rows = parseXlsx(filePath);
  else throw new Error("Unsupported file type. Only .csv and .xlsx are allowed.");

  if (!Array.isArray(rows) || rows.length === 0) {
    throw new Error("No data rows found in uploaded file.");
  }

  return {
    rows,
    inferredColumns: Object.keys(rows[0] || {}),
  };
}
