"use client"
import { useRef, useState } from "react"
import {
  HiOutlineArrowDown,
  HiOutlineArrowUp,
  HiOutlinePlus,
  HiOutlineTrash,
  HiOutlineArrowPath,
} from "react-icons/hi2"
import { useCopy } from "./Common"
import {
  blankIngredient,
  convertLine,
  type Ingredient,
  started,
  unmeasured,
  unitText,
  unitKeys,
  validQuantity,
  maxIngredients,
} from "@/lib/recipe-ingredients"

export function IngredientTable({ rows }: { rows: Ingredient[] }) {
  const { t, ru } = useCopy()
  const used = rows.filter(started)
  if (!used.length) return null
  return (
    <section className="gi-formula">
      <h3>{t("Ingredients", "Ингредиенты")}</h3>
      <table aria-label={t("Ingredients", "Ингредиенты")}>
        <thead>
          <tr>
            <th scope="col">{t("Ingredient", "Ингредиент")}</th>
            <th scope="col">{t("Quantity", "Кол-во")}</th>
            <th scope="col">{t("UOM", "Ед. изм.")}</th>
          </tr>
        </thead>
        <tbody>
          {used.map((r, i) => (
            <tr key={i}>
              <th scope="row">{r.name || "—"}</th>
              <td>{r.quantity || "—"}</td>
              <td>{unitText(r.unit, ru) || "—"}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  )
}

export function Ingredients({
  value,
  change,
}: {
  value?: Ingredient[] | string
  change: (items: Ingredient[] | string) => void
}) {
  const { t, ru } = useCopy()
  const list = useRef<HTMLDivElement>(null)
  const [source, keep] = useState("")
  const legacy = typeof value === "string" ? value : ""
  if (legacy) {
    const lines = legacy
      .split(/\r?\n/)
      .map((x) => x.trim())
      .filter(Boolean)
    return (
      <div className="gs-legacy">
        <label>
          {t("Original ingredients", "Исходный список ингредиентов")}
          <textarea
            maxLength={5000}
            value={legacy}
            onChange={(e) => change(e.target.value)}
          />
        </label>
        <p>
          {t(
            "Create one row per line, then check quantities and units. Your original text stays available until you save.",
            "Каждая строка станет отдельной позицией. Проверьте количество и единицы. Исходный текст доступен до сохранения.",
          )}
        </p>
        <button
          type="button"
          disabled={
            lines.length > maxIngredients || lines.some((x) => x.length > 500)
          }
          onClick={() => {
            keep(legacy)
            change(lines.map(convertLine))
          }}
        >
          <HiOutlineArrowPath />
          {t("Convert to rows", "Разбить на строки")}
        </button>
        {(lines.length > maxIngredients ||
          lines.some((x) => x.length > 500)) && (
          <p>
            {t(
              "Use at most 150 lines of 500 characters each.",
              "Не более 150 строк по 500 символов.",
            )}
          </p>
        )}
      </div>
    )
  }
  const rows =
    Array.isArray(value) && value.length ? value : [blankIngredient()]
  const focus = (i: number) =>
    requestAnimationFrame(() =>
      list.current
        ?.querySelectorAll<HTMLInputElement>("[data-ingredient]")
        [i]?.focus(),
    )
  function add() {
    if (rows.length >= maxIngredients) return
    change([...rows, blankIngredient()])
    focus(rows.length)
  }
  function move(i: number, j: number) {
    const next = rows.slice()
    next.splice(j, 0, ...next.splice(i, 1))
    change(next)
    focus(j)
  }
  const name = t("Ingredient", "Ингредиент"),
    qty = t("Quantity", "Количество"),
    unit = t("UOM", "Ед. изм.")
  return (
    <div className="gs-ingredients" ref={list}>
      {source && (
        <details className="gs-original">
          <summary>{t("Original list", "Исходный список")}</summary>
          <p>{source}</p>
          <button
            type="button"
            onClick={() => {
              change(source)
              keep("")
            }}
          >
            {t("Restore original list", "Восстановить список")}
          </button>
        </details>
      )}
      <div className="gs-line gs-labels" aria-hidden="true">
        <span>#</span>
        <span>{name}</span>
        <span>{qty}</span>
        <span>{unit}</span>
      </div>
      {rows.map((r, i) => {
        const amountFree = unmeasured(r.unit)
        const invalid = !!r.quantity.trim() && !validQuantity(r.quantity.trim())
        const patch = (changes: Partial<Ingredient>) =>
          change(rows.map((old, j) => (i === j ? { ...old, ...changes } : old)))
        const number = i + 1
        return (
          <div
            className="gs-line"
            key={i}
            role="group"
            aria-label={t("Row", "Строка") + " " + number}
          >
            <span aria-hidden="true" className="gs-num">
              {String(number).padStart(2, "0")}
            </span>
            <label className="gs-product">
              <span>{name}</span>
              <input
                data-ingredient=""
                aria-label={name + " " + number}
                value={r.name}
                maxLength={500}
                placeholder={t("Ingredient name", "Название")}
                onChange={(e) => patch({ name: e.target.value })}
              />
            </label>
            <label className="gs-amount">
              <span>{qty}</span>
              <input
                aria-label={qty + " " + number}
                autoComplete="off"
                value={r.quantity}
                disabled={amountFree}
                maxLength={24}
                aria-invalid={invalid}
                placeholder={amountFree ? "—" : t("0.00", "0,00")}
                onChange={(e) => patch({ quantity: e.target.value })}
              />
            </label>
            <label className="gs-unit">
              <span>{unit}</span>
              <select
                title={
                  unitText(r.unit, ru) ||
                  t("Unit of measure", "Единица измерения")
                }
                aria-label={unit + " " + number}
                value={r.unit}
                onChange={(e) => {
                  const u = e.target.value as Ingredient["unit"]
                  patch({ unit: u, quantity: unmeasured(u) ? "" : r.quantity })
                }}
              >
                <option value="">—</option>
                {unitKeys.map((u) => (
                  <option key={u} value={u}>
                    {unitText(u, ru)}
                  </option>
                ))}
              </select>
            </label>
            <div className="gs-move">
              <button
                type="button"
                disabled={i === 0}
                aria-label={t("Move up", "Выше") + " " + number}
                title={t("Move up", "Выше")}
                onClick={() => move(i, i - 1)}
              >
                <HiOutlineArrowUp />
              </button>
              <button
                type="button"
                disabled={i === rows.length - 1}
                aria-label={t("Move down", "Ниже") + " " + number}
                title={t("Move down", "Ниже")}
                onClick={() => move(i, i + 1)}
              >
                <HiOutlineArrowDown />
              </button>
              <button
                type="button"
                aria-label={
                  t("Remove ingredient", "Удалить ингредиент") + " " + number
                }
                title={t("Remove ingredient", "Удалить ингредиент")}
                onClick={() => {
                  change(rows.filter((_, j) => j !== i))
                  focus(Math.max(0, Math.min(i, rows.length - 2)))
                }}
              >
                <HiOutlineTrash />
              </button>
            </div>
            {invalid && (
              <span role="alert" className="gs-error">
                {t(
                  "Enter a positive quantity such as 2.5 or 1/2.",
                  "Введите количество больше нуля, например 2,5 или 1/2.",
                )}
              </span>
            )}
          </div>
        )
      })}
      <button
        type="button"
        className="gs-add"
        onClick={add}
        disabled={rows.length >= maxIngredients}
      >
        <HiOutlinePlus />
        {rows.length >= maxIngredients
          ? t("150 rows maximum", "Не более 150 строк")
          : t("Add ingredient", "Добавить ингредиент")}
      </button>
    </div>
  )
}
