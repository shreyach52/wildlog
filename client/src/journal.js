export function filterJournal(entries, query = "", confidence = "all") {
  const terms = query.trim().toLocaleLowerCase().split(/\s+/).filter(Boolean);
  return entries.filter((entry) => {
    if (confidence !== "all" && entry.confidence?.toLowerCase() !== confidence) return false;
    const text = [entry.name, entry.fact, entry.note].filter(Boolean).join(" ").toLocaleLowerCase();
    return terms.every((term) => text.includes(term));
  });
}

export function journalBackup(entries, exportedAt = new Date()) {
  return JSON.stringify({ version: 1, exportedAt: exportedAt.toISOString(), entries }, null, 2);
}
