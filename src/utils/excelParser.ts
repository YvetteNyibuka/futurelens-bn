import XLSX from "xlsx";
import fs from "fs";

export const parseExcelFile = (filePath: string) => {
  if (!fs.existsSync(filePath)) throw new Error("File not found: " + filePath);
  const workbook = XLSX.readFile(filePath, { cellDates: true });
  const firstSheetName = workbook.SheetNames[0];
  const worksheet = workbook.Sheets[firstSheetName];
  const json = XLSX.utils.sheet_to_json<Record<string, unknown>>(worksheet, {
    defval: null,
  });
  return json;
};
