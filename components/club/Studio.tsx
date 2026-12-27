"use client"
/* eslint-disable @next/next/no-img-element */
import { useState, type ReactNode } from "react"
import { type IconType } from "react-icons"
import {
  HiOutlineArchiveBox,
  HiOutlineArrowDownTray,
  HiOutlineArrowTopRightOnSquare,
  HiOutlineArrowUpTray,
  HiOutlineBookOpen,
  HiOutlineBriefcase,
  HiOutlineCamera,
  HiOutlineCheck,
  HiOutlineChevronDown,
  HiOutlineClipboardDocumentList,
  HiOutlineClock,
  HiOutlineDocumentDuplicate,
  HiOutlineEye,
  HiOutlineGlobeAlt,
  HiOutlineLockClosed,
  HiOutlinePaperAirplane,
  HiOutlinePencilSquare,
  HiOutlinePlus,
  HiOutlineScale,
  HiOutlineSwatch,
  HiOutlineTrash,
  HiOutlineUserCircle,
  HiOutlineUsers,
  HiOutlineXMark,
  HiOutlineStar,
} from "react-icons/hi2"
import { Ingredients, IngredientTable } from "./Ingredients"
import {
  complete,
  type Ingredient,
  started,
  validQuantity,
} from "@/lib/recipe-ingredients"
import "./studio.css"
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
function Panel({
  title,
  icon: Icon,
  children,
  expanded = false,
}: {
  title: string
  icon: IconType
  children: ReactNode
  expanded?: boolean
}) {
  return (
    <details className="gs-panel" open={expanded}>
      <summary>
        <Icon aria-hidden="true" />
        <span>{title}</span>
        <HiOutlineChevronDown aria-hidden="true" />
      </summary>
      <div>{children}</div>
    </details>
  )
}

function VisibilityIcon({ value }: { value: string }) {
  const Icon =
    value === "members"
      ? HiOutlineUsers
      : value === "public"
        ? HiOutlineGlobeAlt
        : HiOutlineLockClosed
  return <Icon aria-hidden="true" />
}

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
    : recipe.filter((k) => !["yield", "prep", "cook"].includes(k))
  return (
    <article className="gc-article gs-article" data-theme={d.theme}>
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
        {!is && (d.yield || d.prep || d.cook) && (
          <div className="gs-metrics">
            {["yield", "prep", "cook"].map(
              (k) =>
                d[k] && (
                  <span key={k}>
                    {k === "yield" ? <HiOutlineUsers /> : <HiOutlineClock />}
                    <small>{l(k)}</small>
                    <b>{d[k]}</b>
                  </span>
                ),
            )}
          </div>
        )}
        {fields.map((k) =>
          k === "ingredients" && Array.isArray(d[k]) ? (
            <IngredientTable key={k} rows={d[k]} />
          ) : (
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
            )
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
  const [preview, show] = useState<Row | null>(null)
  const [archive, confirmArchive] = useState<Row | null>(null)
  const [upload, loading] = useState(false)
  const [problem, error] = useState("")
  const [fresh, add] = useState<string[]>([])
  const data = edit?.data || {}
  const photos: string[] = data.photos || []
  const change = (k: string, v: unknown) => {
    error("")
    set((old) => ({ ...old, data: { ...old?.data, [k]: v } }))
  }
  const start = (w?: Row) => {
    set(
      w || {
        kind,
        visibility: "private",
        data: { title: is ? db.member.name : "", photos: [] },
      },
    )
    error("")
    show(null)
  }
  async function save(stage: string) {
    if (!edit) return
    if (stage === "review" && edit.visibility === "private") {
      error(t("Choose who can read this first.", "Сначала выберите аудиторию."))
      return
    }
    if (!data.title?.trim()) {
      error(
        is
          ? t("Enter a display name.", "Укажите имя.")
          : t("Enter a recipe title.", "Введите название рецепта."),
      )
      return
    }
    const rows: Ingredient[] | null =
      !is && Array.isArray(data.ingredients)
        ? data.ingredients.filter(started)
        : null
    if (
      rows?.some((r) => r.quantity.trim() && !validQuantity(r.quantity.trim()))
    ) {
      error(
        t(
          "Check the quantities in Ingredients.",
          "Проверьте количество в разделе ингредиентов.",
        ),
      )
      return
    }
    if (
      !is &&
      stage === "review" &&
      (!(rows
        ? rows.length && rows.every(complete)
        : data.ingredients?.trim()) ||
        !data.steps?.trim() ||
        !data.allergens?.trim())
    ) {
      error(
        t(
          "Complete the ingredient rows, preparation steps and allergens before submitting.",
          "Перед отправкой заполните ингредиенты, этапы приготовления и аллергены.",
        ),
      )
      return
    }
    if (
      await run("save", {
        id: edit.id,
        version: edit.updated,
        kind,
        data: rows ? { ...data, ingredients: rows } : data,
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

  const viewer = preview && (
    <Modal close={() => show(null)} title={t("Preview", "Просмотр")}>
      <Article work={{ ...preview, owner: db.member.id }} recipes={db.works} />
    </Modal>
  )
  const filtered = mine.filter((w) => match(w, q))
  const create = (
    <button className="gold" onClick={() => start()}>
      <HiOutlinePlus aria-hidden="true" />
      {is
        ? t("Create portfolio", "Создать портфолио")
        : t("New recipe", "Новый рецепт")}
    </button>
  )
  const available: Row[] = db.works.filter(
    (w: Row) => w.kind === "recipe" && w.stage === "live",
  )
  if (!edit)
    return (
      <div className="gs-studio">
        {!mine.length ? (
          <section className="gs-cover gs-intro">
            <div className="gs-emblem">
              {is ? <HiOutlineUserCircle /> : <HiOutlineBookOpen />}
            </div>
            <h2>
              {is
                ? db.member.name
                : t("Your recipe book", "Ваша книга рецептов")}
            </h2>
            <p>
              {is
                ? t(
                    "Add a portrait, career highlights and your signature recipes.",
                    "Добавьте портрет, достижения и авторские рецепты.",
                  )
                : t(
                    "Build your first recipe, one ingredient at a time.",
                    "Создайте первый рецепт с точными пропорциями.",
                  )}
            </p>
            {create}
          </section>
        ) : (
          <>
            {!is && (
              <div className="gc-row gs-toolbar">
                {create}
                <Search value={q} change={search} />
              </div>
            )}
            {!filtered.length && <Blank />}
            <div className={is ? "gs-profile-list" : "gs-book"}>
              {filtered.map((w) => (
                <section className="gs-work" key={w.id}>
                  <div className="gs-cover" data-profile={is}>
                    {w.data.photos?.[0] && (
                      <img
                        className="gs-back"
                        src={img(w.data.photos[0])}
                        alt=""
                        loading="lazy"
                      />
                    )}
                    {is && (
                      <div className="gs-portrait">
                        {w.data.photos?.[1] ? (
                          <img src={img(w.data.photos[1])} alt="" />
                        ) : (
                          <HiOutlineUserCircle />
                        )}
                      </div>
                    )}
                  </div>
                  <div className="gs-work-content">
                    <div className="gs-chips">
                      <span>
                        <VisibilityIcon value={w.visibility} />
                        {l(w.visibility)}
                      </span>
                      <span data-state={w.stage}>{l(w.stage)}</span>
                    </div>
                    <h2>{w.data.title}</h2>
                    {is && w.data.position && <p>{w.data.position}</p>}
                    {!is && (
                      <div className="gs-chips">
                        {Array.isArray(w.data.ingredients) &&
                          w.data.ingredients.length > 0 && (
                            <span>
                              <HiOutlineScale />
                              {t("Ingredients", "Ингредиенты")} ·{" "}
                              {w.data.ingredients.length}
                            </span>
                          )}
                        {w.data.yield && (
                          <span>
                            <HiOutlineUsers />
                            {w.data.yield}
                          </span>
                        )}
                      </div>
                    )}
                    {w.note && <p>{w.note}</p>}
                    <div className="gs-controls">
                      <button className="gold" onClick={() => start(w)}>
                        <HiOutlinePencilSquare />
                        {t("Edit", "Изменить")}
                      </button>
                      <button
                        aria-label={t("Preview", "Просмотр")}
                        title={t("Preview", "Просмотр")}
                        onClick={() => show(w)}
                      >
                        <HiOutlineEye />
                      </button>
                      {!is && (
                        <button
                          aria-label={t("Duplicate", "Создать копию")}
                          title={t("Duplicate", "Создать копию")}
                          onClick={() =>
                            start({
                              kind,
                              visibility: "private",
                              data: {
                                ...w.data,
                                title: w.data.title.slice(0, 176) + " · 2",
                              },
                            })
                          }
                        >
                          <HiOutlineDocumentDuplicate />
                        </button>
                      )}
                      {w.stage === "live" &&
                        w.visibility === "public" &&
                        db.settings.public_sharing && (
                          <a
                            className="btn"
                            aria-label={t("Public link", "Открытая ссылка")}
                            title={t("Public link", "Открытая ссылка")}
                            href={"/showcase/" + w.id}
                            target="_blank"
                            rel="noreferrer"
                          >
                            <HiOutlineArrowTopRightOnSquare />
                          </a>
                        )}
                      {w.stage !== "archived" && (
                        <button
                          aria-label={t("Archive", "В архив")}
                          title={t("Archive", "В архив")}
                          onClick={() => confirmArchive(w)}
                        >
                          <HiOutlineArchiveBox />
                        </button>
                      )}
                    </div>
                  </div>
                </section>
              ))}
            </div>
          </>
        )}
        {viewer}
        {archive && (
          <Modal
            close={() => confirmArchive(null)}
            title={t("Archive", "В архив")}
          >
            <p>{archive.data.title}</p>
            <p>
              {t(
                "This item will become private and leave public view.",
                "Материал станет личным и будет снят с публикации.",
              )}
            </p>
            <div className="gc-tools">
              <button onClick={() => confirmArchive(null)}>
                {t("Cancel", "Отмена")}
              </button>
              <button
                className="gold"
                onClick={async () => {
                  if (
                    await run("save", {
                      id: archive.id,
                      version: archive.updated,
                      kind,
                      visibility: "private",
                      data: archive.data,
                      stage: "archived",
                    })
                  )
                    confirmArchive(null)
                }}
              >
                <HiOutlineArchiveBox />
                {t("Archive", "В архив")}
              </button>
            </div>
          </Modal>
        )}
      </div>
    )
  const fields = (keys: string[]) => (
    <div className="gs-fields">
      {keys.map((k) => (
        <label
          key={k}
          className={
            long.includes(k) || ["links", "specialties", "title"].includes(k)
              ? "gs-full"
              : ""
          }
        >
          {is && k === "title" ? t("Display name", "Отображаемое имя") : l(k)}
          {(k === "title" || (!is && ["steps", "allergens"].includes(k))) &&
            " *"}
          {long.includes(k) ? (
            <textarea
              maxLength={5000}
              value={data[k] || ""}
              onChange={(e) => change(k, e.target.value)}
            />
          ) : (
            <input
              maxLength={k === "title" ? 180 : k === "links" ? 1024 : 500}
              value={data[k] || ""}
              onChange={(e) => change(k, e.target.value)}
            />
          )}
        </label>
      ))}
    </div>
  )
  return (
    <section className="gs-studio gs-edit">
      <div className="gs-bar">
        <span>
          <VisibilityIcon value={edit.visibility} />
          {l(edit.visibility)}
        </span>
        <button onClick={() => show(edit)}>
          <HiOutlineEye />
          {t("Preview", "Просмотр")}
        </button>
        <button
          title={t("Cancel", "Отмена")}
          aria-label={t("Cancel", "Отмена")}
          disabled={upload}
          onClick={() => set(null)}
        >
          <HiOutlineXMark />
        </button>
      </div>
      <fieldset disabled={upload}>
        {is ? (
          <Panel
            expanded
            title={t("Chef profile", "Профиль шефа")}
            icon={HiOutlineUserCircle}
          >
            {fields(["title", "position", "specialties", "story", "links"])}
          </Panel>
        ) : (
          <Panel
            expanded
            title={t("Recipe details", "Карточка рецепта")}
            icon={HiOutlineBookOpen}
          >
            {fields(["title", "cuisine", "category", "yield", "prep", "cook"])}
          </Panel>
        )}
        {!is && (
          <>
            <Panel
              expanded
              icon={HiOutlineScale}
              title={t("Ingredients *", "Ингредиенты *")}
            >
              <Ingredients
                value={data.ingredients}
                change={(v) => change("ingredients", v)}
              />
            </Panel>
            <Panel
              expanded
              icon={HiOutlineClipboardDocumentList}
              title={t("Preparation", "Приготовление")}
            >
              {fields(["steps", "allergens", "equipment", "method"])}
            </Panel>
            <Panel
              icon={HiOutlineStar}
              title={t("Presentation & notes", "Подача и заметки")}
            >
              {fields(["plating", "service", "story", "tags", "notes"])}
            </Panel>
          </>
        )}
        {is && (
          <Panel
            icon={HiOutlineBriefcase}
            title={t("Career & awards", "Карьера и награды")}
          >
            {fields(["experience", "awards", "qualifications"])}
          </Panel>
        )}
        <Panel
          expanded
          icon={HiOutlineCamera}
          title={t("Photography", "Фотографии") + " · " + photos.length + "/10"}
        >
          <div className="gs-photo-info">
            <label className="gs-upload">
              <HiOutlineArrowUpTray />
              {t("Upload", "Загрузить")}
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
            </label>
            <p>
              {is
                ? t(
                    "1 · Cover   2 · Portrait   3–10 · Gallery",
                    "1 · Обложка   2 · Портрет   3–10 · Галерея",
                  )
                : t("First photo is the cover.", "Первое фото — обложка.")}
              <br />
              PNG / JPEG / WebP · 4 MB
            </p>
          </div>
          <div className="gc-media">
            {Array.from(
              new Set<string>([...photos, ...fresh, ...db.media]),
            ).map((id) => (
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
                  {photos.includes(id) ? (
                    <span>{photos.indexOf(id) + 1}</span>
                  ) : (
                    <HiOutlinePlus />
                  )}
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
                    <HiOutlineTrash />
                  </button>
                )}
              </div>
            ))}
          </div>
        </Panel>
        {is && (
          <>
            <Panel icon={HiOutlineSwatch} title={t("Layout", "Оформление")}>
              <div className="gc-grid">
                <label>
                  {t("Theme", "Оформление")}
                  <select
                    value={data.theme || "noir"}
                    onChange={(e) => change("theme", e.target.value)}
                  >
                    <option value="noir">{t("Charcoal", "Графит")}</option>
                    <option value="ivory">
                      {t("Ivory", "Слоновая кость")}
                    </option>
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
              </div>
            </Panel>
            <Panel
              icon={HiOutlineBookOpen}
              title={
                t("Featured recipes", "Избранные рецепты") +
                " · " +
                (data.featured || []).length +
                "/6"
              }
            >
              {available.length ? (
                <div className="gs-featured">
                  {available.map((w) => {
                    const checked = data.featured?.includes(w.id)
                    return (
                      <button
                        key={w.id}
                        aria-pressed={!!checked}
                        disabled={!checked && data.featured?.length >= 6}
                        onClick={() =>
                          change(
                            "featured",
                            checked
                              ? data.featured.filter(
                                  (id: string) => id !== w.id,
                                )
                              : [...(data.featured || []), w.id],
                          )
                        }
                      >
                        {checked ? <HiOutlineCheck /> : <HiOutlinePlus />}
                        {w.data.title}
                      </button>
                    )
                  })}
                </div>
              ) : (
                <p>
                  {t(
                    "Published recipes will appear here.",
                    "Здесь появятся опубликованные рецепты.",
                  )}
                </p>
              )}
            </Panel>
          </>
        )}
        <Panel expanded icon={HiOutlineGlobeAlt} title={t("Sharing", "Доступ")}>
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
        </Panel>
        <div className="gs-save">
          {problem && (
            <p className="gc-alert" role="alert">
              {problem}
            </p>
          )}
          <button
            className={edit.visibility === "private" ? "gold" : ""}
            onClick={() => save("draft")}
          >
            <HiOutlineArrowDownTray />
            {t("Save private draft", "Сохранить личный черновик")}
          </button>
          {edit.visibility !== "private" && (
            <button className="gold" onClick={() => save("review")}>
              <HiOutlinePaperAirplane />
              {t("Submit for publication", "Отправить на публикацию")}
            </button>
          )}
        </div>
      </fieldset>
      {viewer}
    </section>
  )
}
