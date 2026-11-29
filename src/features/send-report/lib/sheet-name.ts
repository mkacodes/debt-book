const MAX_SHEET_NAME = 31

/**
 * Имя листа Excel из названия павильона: без запрещённых символов `[]:*?/\`,
 * не длиннее 31 символа и не повторяется (без учёта регистра).
 */
export function toSheetName(name: string, used: Set<string>): string {
  const base =
    name
      .replace(/[[\]:*?/\\]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim()
      .replace(/^'+|'+$/g, '')
      .slice(0, MAX_SHEET_NAME)
      .trim() || 'Павильон'

  let candidate = base
  for (let i = 2; used.has(candidate.toLowerCase()); i += 1) {
    const suffix = ` (${i})`
    candidate = base.slice(0, MAX_SHEET_NAME - suffix.length).trim() + suffix
  }
  used.add(candidate.toLowerCase())
  return candidate
}
