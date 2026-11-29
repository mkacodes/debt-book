// Целая часть, необязательная дробная (только вместе с «к»), необязательный суффикс «к».
// Кириллическая «к» и латинская «k» — на телефоне раскладка бывает любой.
const MONEY_PATTERN = /^(\d+)(?:[.,](\d+))?([кk])?$/

const THOUSAND_DIGITS = 3

/**
 * Разбирает сумму, введённую человеком: «100000», «100 000», «100к», «1,5к».
 * Возвращает целое положительное число сумов или `null`, если ввод не похож на сумму.
 */
export function parseMoney(input: string): number | null {
  // \s покрывает и обычный, и неразрывный пробел (Intl и копипаст дают U+00A0 / U+202F).
  const normalized = input.replace(/\s+/g, '').toLowerCase()
  const match = MONEY_PATTERN.exec(normalized)
  if (!match) return null

  const [, integerPart = '', fractionPart, thousandSuffix] = match
  const hasSuffix = thousandSuffix !== undefined

  // «100.5» без «к» — это не целые сумы, а «1,000» — неоднозначно. Не угадываем.
  if (fractionPart !== undefined && !hasSuffix) return null

  const result = hasSuffix ? toThousands(integerPart, fractionPart ?? '') : Number(integerPart)

  if (result === null || !Number.isSafeInteger(result) || result <= 0) return null
  return result
}

/** «1», «5» → 1500. Дробная часть длиннее трёх цифр допустима, только если хвост — нули. */
function toThousands(integerPart: string, fractionPart: string): number | null {
  const significant = fractionPart.slice(0, THOUSAND_DIGITS)
  const rest = fractionPart.slice(THOUSAND_DIGITS)
  if (/[^0]/.test(rest)) return null

  // Целочисленная арифметика: никаких 1.5 * 1000 во float.
  return Number(integerPart) * 1000 + Number(significant.padEnd(THOUSAND_DIGITS, '0'))
}
