"use client"
/* eslint-disable @next/next/no-img-element */
import { useState } from "react"
import {
  Blank,
  call,
  img,
  match,
  Modal,
  Row,
  Run,
  Search,
  Stamp,
  Languages,
  useCopy,
} from "./Common"
const profile = [
  "position",
  "story",
  "specialties",
  "experience",
  "awards",
  "qualifications",
  "links",
]
const recipe = [
  "story",
  "cuisine",
  "category",
  "yield",
  "prep",
  "cook",
  "ingredients",
  "equipment",
  "steps",
  "method",
  "plating",
  "service",
  "allergens",
  "tags",
  "notes",
]
const long = [
  "story",
  "experience",
  "awards",
  "qualifications",
  "ingredients",
  "equipment",
  "steps",
  "method",
  "plating",
  "service",
  "notes",
]
export function Article({
  work,
  recipes = [],
}: {
  work: Row
  recipes?: Row[]
}) {
  const { l, t } = useCopy()
  const d = work.data,
    is = work.kind === "profile"
  const fields = is
    ? [...profile].sort((a, b) => (a === d.order ? -1 : b === d.order ? 1 : 0))
    : recipe
  return (
    <article className="gc-article" data-theme={d.theme}>
      {d.photos?.[0] && (
        <img className="gc-banner" src={img(d.photos[0])} alt={d.title} />
      )}
      <div>
        {is && d.photos?.[1] && (
          <img className="gc-face" src={img(d.photos[1])} alt={d.title} />
        )}
        <small>
          {is
            ? t("Chef portfolio", "Портфолио шефа")
            : work.holder_name || l("recipe")}
        </small>
        <h2>{d.title}</h2>
        {fields.map(
          (k) =>
            d[k] && (
              <section key={k}>
                <h3>{l(k)}</h3>
                {k === "links" ? (
                  <a href={d[k]} target="_blank" rel="noopener noreferrer">
                    {d[k]} ↗︎
                  </a>
                ) : (
                  <p>{d[k]}</p>
                )}
              </section>
            ),
        )}
        <div className="gc-grid">
          {d.photos?.slice(is ? 2 : 1).map((id: string, i: number) => (
            <img key={id} src={img(id)} alt={d.title + " · " + (i + 1)} />
          ))}
        </div>
        {is &&
          recipes
            .filter(
              (r) =>
                d.featured?.includes(r.id) &&
                r.owner === work.owner &&
                r.kind === "recipe",
            )
            .map((r) => (
              <details key={r.id}>
                <summary>★ {r.data.title}</summary>
                <Article work={r} />
              </details>
            ))}
      </div>
    </article>
  )
}
export function Showcase({ data }: { data: Row }) {
  return (
    <main className="gc gc-show">
      <header>
        <Stamp />
        <Languages />
      </header>
      <Article work={data.work} recipes={data.recipes || []} />
    </main>
  )
}
export function Studio({ db, kind, run }: { db: Row; kind: string; run: Run }) {
  const { l, t } = useCopy()
  const is = kind === "profile"
  const mine: Row[] = db.works.filter((w: Row) => w.kind === kind)
  const [edit, set] = useState<Row | null>(null)
  const [q, search] = useState("")
  const [preview, show] = useState(false)
  const [upload, loading] = useState(false)
  const [problem, error] = useState("")
  const [fresh, add] = useState<string[]>([])
  const data = edit?.data || {}
  const photos: string[] = data.photos || []
  const change = (k: string, v: any) =>
    set((old) => ({ ...old, data: { ...old?.data, [k]: v } }))
  const start = (w?: Row) => {
    set(
      w || {
        kind,
        visibility: "private",
        data: { title: is ? db.member.name : "", photos: [] },
      },
    )
    error("")
  }
  async function save(stage: string) {
    if (!edit) return
    if (stage === "review" && edit.visibility === "private") {
      error(t("Choose who can read this first.", "Сначала выберите аудиторию."))
      return
    }
    if (
      await run("save", {
        id: edit.id,
        version: edit.updated,
        kind,
        data,
        visibility: edit.visibility,
        stage,
      })
    )
      set(null)
  }
  async function photo(file?: File) {
    if (!file) return
    loading(true)
    error("")
    try {
      if (
        file.size > 4000000 ||
        !["image/jpeg", "image/png", "image/webp"].includes(file.type)
      )
        throw Error("invalid")
      const id = await call("media", {}, file)
      add((a) => [id, ...a])
      change("photos", [...photos, id])
    } catch (e) {
      error(l((e as Error).message))
    } finally {
      loading(false)
    }
  }
  if (!edit)
    return (
      <>
        <div className="gc-row">
          {(!is || !mine.length) && (
            <button className="gold" onClick={() => start()}>
              ＋{" "}
              {is
                ? t("Create portfolio", "Создать портфолио")
                : t("New recipe", "Новый рецепт")}
            </button>
          )}
          {!is && <Search value={q} change={search} />}
        </div>
        {!mine.length && (
          <Blank>
            {t(
              "Start privately. Preview your work before sharing it.",
              "Начните с личного черновика. Проверьте материал перед публикацией.",
            )}
          </Blank>
        )}
        <div className="gc-grid">
          {mine
            .filter((w) => match(w, q))
            .map((w) => (
              <section className="gc-card" key={w.id}>
                {w.data.photos?.length > 0 && (
                  <img src={img(w.data.photos[0])} alt="" loading="lazy" />
                )}
                <small>
                  {l(w.stage)} · {l(w.visibility)}
                </small>
                <h2>{w.data.title}</h2>
                {w.note && <p>{w.note}</p>}
                <div className="gc-tools">
                  <button onClick={() => start(w)}>
                    {t("Edit & preview", "Редактировать и просмотреть")}
                  </button>
                  {!is && (
                    <button
                      onClick={() =>
                        start({
                          kind,
                          visibility: "private",
                          data: { ...w.data, title: w.data.title + " · 2" },
                        })
                      }
                    >
                      {t("Duplicate", "Создать копию")}
                    </button>
                  )}
                  {w.stage === "live" &&
                    w.visibility === "public" &&
                    db.settings.public_sharing && (
                      <a
                        className="btn"
                        href={"/showcase/" + w.id}
                        target="_blank"
                        rel="noreferrer"
                      >
                        {t("Public link", "Открытая ссылка")} ↗︎
                      </a>
                    )}
                  {w.stage !== "archived" && (
                    <button
                      onClick={() =>
                        run("save", {
                          id: w.id,
                          version: w.updated,
                          kind,
                          visibility: "private",
                          data: w.data,
                          stage: "archived",
                        })
                      }
                    >
                      {t("Archive", "В архив")}
                    </button>
                  )}
                </div>
              </section>
            ))}
        </div>
      </>
    )
  return (
    <section className="gc-card">
      <div className="gc-row">
        <h2>{l(kind)}</h2>
        <button onClick={() => set(null)}>{t("Cancel", "Отмена")}</button>
      </div>
      <fieldset disabled={upload}>
        <div className="gc-grid">
          {["title", ...(is ? profile : recipe)].map((k) => (
            <label key={k} className={long.includes(k) ? "gc-wide" : ""}>
              {is && k === "title"
                ? t("Display name", "Отображаемое имя")
                : l(k)}
              {(k === "title" ||
                (!is && ["ingredients", "steps", "allergens"].includes(k))) &&
                " *"}
              {long.includes(k) ? (
                <textarea
                  maxLength={5000}
                  value={data[k] || ""}
                  onChange={(e) => change(k, e.target.value)}
                />
              ) : (
                <input
                  maxLength={k === "title" ? 180 : 500}
                  value={data[k] || ""}
                  onChange={(e) => change(k, e.target.value)}
                />
              )}
            </label>
          ))}
        </div>
        {is && (
          <div className="gc-grid">
            <label>
              {t("Theme", "Оформление")}
              <select
                value={data.theme || "noir"}
                onChange={(e) => change("theme", e.target.value)}
              >
                <option value="noir">{t("Charcoal", "Графит")}</option>
                <option value="ivory">{t("Ivory", "Слоновая кость")}</option>
                <option value="olive">{t("Olive", "Олива")}</option>
              </select>
            </label>
            <label>
              {t("Lead section", "Первый раздел")}
              <select
                value={data.order || "story"}
                onChange={(e) => change("order", e.target.value)}
              >
                {["story", "experience", "awards"].map((k) => (
                  <option key={k} value={k}>
                    {l(k)}
                  </option>
                ))}
              </select>
            </label>
            <label>
              {t("Featured recipes · up to 6", "Избранные рецепты · до 6")}
              <select
                multiple
                value={data.featured || []}
                onChange={(e) =>
                  change(
                    "featured",
                    Array.from(e.target.selectedOptions, (x) => x.value).slice(
                      0,
                      6,
                    ),
                  )
                }
              >
                {db.works
                  .filter((w: Row) => w.kind === "recipe" && w.stage === "live")
                  .map((w: Row) => (
                    <option value={w.id} key={w.id}>
                      {w.data.title}
                    </option>
                  ))}
              </select>
            </label>
          </div>
        )}
        <h3>{t("Photography", "Фотографии")}</h3>
        <p>
          {is
            ? t(
                "First image is the cover, second is your portrait. Select more for the gallery.",
                "Первое фото — обложка, второе — портрет. Остальные — галерея.",
              )
            : t(
                "Select up to ten photographs in order.",
                "Выберите до десяти фотографий по порядку.",
              )}{" "}
          PNG / JPEG / WebP · 4 MB
        </p>
        <input
          aria-label={t("Upload", "Загрузить")}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          disabled={photos.length >= 10}
          onChange={(e) => {
            photo(e.target.files?.[0])
            e.target.value = ""
          }}
        />
        <div className="gc-media">
          {Array.from(new Set<string>([...photos, ...fresh, ...db.media])).map(
            (id) => (
              <div key={id}>
                <button
                  aria-pressed={photos.includes(id)}
                  disabled={photos.length >= 10 && !photos.includes(id)}
                  onClick={() =>
                    change(
                      "photos",
                      photos.includes(id)
                        ? photos.filter((x) => x !== id)
                        : [...photos, id],
                    )
                  }
                >
                  <img
                    loading="lazy"
                    alt={t("Select photo", "Выбрать фото")}
                    src={img(id)}
                  />
                  {photos.includes(id) ? photos.indexOf(id) + 1 : "+"}
                </button>
                {!photos.includes(id) && (
                  <button
                    aria-label={t(
                      "Delete unused image",
                      "Удалить свободное фото",
                    )}
                    onClick={async () => {
                      if (await run("deleteMedia", { id }))
                        add((list) => list.filter((x) => x !== id))
                    }}
                  >
                    ×
                  </button>
                )}
              </div>
            ),
          )}
        </div>
        <label>
          {t("Audience", "Аудитория")}
          <select
            value={edit.visibility}
            onChange={(e) => set({ ...edit, visibility: e.target.value })}
          >
            {[
              "private",
              "members",
              ...(db.settings.public_sharing ? ["public"] : []),
            ].map((k) => (
              <option key={k} value={k}>
                {l(k)}
              </option>
            ))}
          </select>
        </label>
        <p>
          {t(
            "Saving removes any previous publication. Do not include private details or certificate numbers.",
            "При сохранении прежняя публикация снимается. Не указывайте личные данные или номера сертификатов.",
          )}
        </p>
        {problem && <p role="alert">{problem}</p>}
        <div className="gc-tools">
          <button onClick={() => show(true)}>{t("Preview", "Просмотр")}</button>
          <button onClick={() => save("draft")}>
            {t("Save private draft", "Сохранить личный черновик")}
          </button>
          {edit.visibility !== "private" && (
            <button className="gold" onClick={() => save("review")}>
              {t("Submit for publication", "Отправить на публикацию")}
            </button>
          )}
        </div>
      </fieldset>
      {preview && (
        <Modal close={() => show(false)} title={t("Preview", "Просмотр")}>
          <Article work={{ ...edit, owner: db.member.id }} recipes={db.works} />
        </Modal>
      )}
    </section>
  )
}
