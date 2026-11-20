/**
 * Minimal RFC 4180 CSV writer.
 *
 * Participants control most of the text we export, and spreadsheet apps treat
 * cells beginning with = + - @ (or tab/CR) as formulas. Those get a leading
 * apostrophe so a malicious "prompt" can't execute when an admin opens the file.
 */
function escapeCell(value: string | number | null | undefined) {
  let text = value == null ? "" : String(value);
  if (/^[=+\-@\t\r]/.test(text)) text = `'${text}`;
  return /[",\r\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
}

export function toCsv(rows: (string | number | null | undefined)[][]) {
  // BOM so Excel opens the file as UTF-8.
  return "﻿" + rows.map((row) => row.map(escapeCell).join(",")).join("\r\n") + "\r\n";
}
