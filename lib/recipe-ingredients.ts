// Keep stable unit identifiers when a chef switches the interface language.
export const units = {
  mg: "мг",
  g: "г",
  kg: "кг",
  ml: "мл",
  cl: "сл",
  l: "л",
  oz: "унц.",
  lb: "фунт",
  "fl oz": "жидк. унц.",
  tsp: "ч. л.",
  tbsp: "ст. л.",
  cup: "стакан",
  pcs: "шт.",
  pinch: "щепотка",
  bunch: "пучок",
  sprig: "веточка",
  clove: "зубчик",
  slice: "ломтик",
  sheet: "лист",
  drop: "капля",
  "to taste": "по вкусу",
  "as needed": "по необходимости",
} as const
export type Unit = keyof typeof units
export type Ingredient = { name: string; quantity: string; unit: Unit | "" }
export const maxIngredients = 150
export const unitKeys = Object.keys(units) as Unit[]
export const unmeasured = (unit: string) =>
  unit === "to taste" || unit === "as needed"
export const unitText = (u: Ingredient["unit"], ru: boolean) =>
  ru && u ? units[u] : u
export const blankIngredient = (): Ingredient => ({
  name: "",
  quantity: "",
  unit: "",
})
export const started = (r: Ingredient) =>
  !!(r.name.trim() || r.quantity.trim() || r.unit)
export function validQuantity(q: string) {
  // Retain the chef's original precision, comma decimals and kitchen fractions.
  return /^(?:\d+(?:[.,]\d+)?|[.,]\d+)$/.test(q)
    ? Number(q.replace(",", ".")) > 0
    : /^(?:\d+\s+)?[1-9]\d*\/[1-9]\d*$/.test(q)
}
export function complete(row: Ingredient) {
  return (
    !!row.name.trim() &&
    !!row.unit &&
    (unmeasured(row.unit)
      ? !row.quantity.trim()
      : validQuantity(row.quantity.trim()))
  )
}

// Only used after a chef explicitly converts a legacy list. Preserve any
// unrecognised line intact, including ranges and instructions such as "2 x 50 g".
const unitAliases = new Map<string, Unit>()
for (const key of unitKeys) {
  unitAliases.set(key, key)
  unitAliases.set(units[key], key)
}
const amount = /^(\d+\s+\d+\/\d+|\d+\/\d+|\d*[.,]\d+|\d+)\s*(.+)$/
export function convertLine(line: string): Ingredient {
  const fallback = { ...blankIngredient(), name: line }
  // Keep the quantity and unit together when splitting on whitespace.
  const words = line.trim().split(/\s+/)
  const parse = (measure: string, name: string): Ingredient | null => {
    if (!name || /[\d×-]$|\s[xх]$/i.test(name)) return null
    const match = amount.exec(measure)
    const unit = unitAliases.get((match?.[2] ?? measure).toLowerCase())
    if (!unit) return null
    const quantity = match?.[1] ?? ""
    if (quantity.length > 24) return null
    const row = { name, quantity, unit }
    return complete(row) ? row : null
  }
  for (let count = Math.min(4, words.length - 1); count > 0; count--) {
    const tail = parse(
      words.slice(-count).join(" "),
      words
        .slice(0, -count)
        .join(" ")
        .replace(/\s+[–—-]$/, ""),
    )
    if (tail) return tail
    const head = parse(
      words.slice(0, count).join(" "),
      words.slice(count).join(" "),
    )
    if (head) return head
  }
  return fallback
}
