"use client"
/* eslint-disable @next/next/no-img-element */
import { useState, type Dispatch, type SetStateAction } from "react"
import {
  HiOutlineArrowUpTray,
  HiOutlineArrowLeft,
  HiOutlineArrowRight,
  HiOutlineTrash,
  HiOutlineXMark,
  HiOutlinePlus,
} from "react-icons/hi2"
import { img, useCopy, type Row, type Run } from "./Common"

type Upload = { id: string; bytes: number }
const formats = ["image/png", "image/jpeg", "image/webp"]
// Use one decode at a time. Never send a large original to the upload route.
async function prepare(file: File): Promise<Blob> {
  if (!formats.includes(file.type) || !file.size || file.size > 25000000)
    throw Error("format")
  const url = URL.createObjectURL(file)
  const source = new Image()
  try {
    source.src = url
    await source.decode()
    const w = source.naturalWidth,
      h = source.naturalHeight
    if (!w || !h) throw Error("format")
    if (file.size <= 160000 && Math.max(w, h) <= 1600) return file
    const canvas = document.createElement("canvas")
    const ctx = canvas.getContext("2d")
    if (!ctx) throw Error("format")
    for (const edge of [1800, 1280, 900]) {
      const scale = Math.min(1, edge / Math.max(w, h))
      canvas.width = Math.max(1, Math.round(w * scale))
      canvas.height = Math.max(1, Math.round(h * scale))
      ctx.imageSmoothingQuality = "high"
      ctx.drawImage(source, 0, 0, canvas.width, canvas.height)
      const output = await new Promise<Blob | null>((resolve) =>
        canvas.toBlob(resolve, "image/webp", 0.91),
      )
      if (!output || output.size > 4000000) continue
      return output.size < file.size || Math.max(w, h) > 1800 ? output : file
    }
    throw Error("format")
  } catch {
    if (file.size <= 4000000) return file
    throw Error("format")
  } finally {
    URL.revokeObjectURL(url)
  }
}
async function uploadPhoto(file: File): Promise<Upload> {
  const body = await prepare(file)
  const r = await fetch("/api/club", {
    method: "POST",
    headers: { "Content-Type": body.type },
    body,
    cache: "no-store",
  })
  const data = await r.json()
  if (!r.ok || typeof data !== "string")
    throw Error(data?.error || "unavailable")
  return { id: data, bytes: Number(r.headers.get("X-Photo-Bytes")) || 0 }
}
export function PhotoGallery({
  db,
  run,
  profile,
  photos,
  setPhotos,
  loading,
  fresh,
  setFresh,
}: {
  db: Row
  run: Run
  profile: boolean
  photos: string[]
  setPhotos: (ids: string[]) => void
  loading: (value: boolean) => void
  fresh: Upload[]
  setFresh: Dispatch<SetStateAction<Upload[]>>
}) {
  const { t, l, ru } = useCopy()
  const [status, progress] = useState("")
  const [issue, fail] = useState("")
  const [manage, toggle] = useState(false)
  const [removed, undo] = useState<{ id: string; index: number }[]>([])
  const known = new Set<string>(db.media)
  const attached = new Set<string>(
    db.works.flatMap((w: Row) => w.data.photos || []),
  )
  const extra = fresh.filter((f) => !known.has(f.id))
  const unused = [...extra.map((f) => f.id), ...known].filter(
    (id) =>
      !attached.has(id) &&
      !photos.includes(id) &&
      !removed.some((entry) => entry.id === id),
  )
  const capacity = db.photoStorage?.capacity
  const used =
    (db.photoStorage?.used || 0) + extra.reduce((sum, f) => sum + f.bytes, 0)
  const fmt = (n: number) =>
    new Intl.NumberFormat(ru ? "ru" : "en", {
      maximumFractionDigits: 2,
    }).format(n)
  const size = (n: number) =>
    n > 0 && n < 1000000
      ? fmt(n / 1000) + t(" KB", " КБ")
      : fmt(n / 1000000) + t(" MB", " МБ")
  async function upload(files: File[]) {
    if (!files.length) return
    loading(true)
    fail("")
    const selected = [...photos]
    try {
      for (const [i, file] of files.entries()) {
        progress(
          t("Optimizing", "Оптимизация") +
            " · " +
            (i + 1) +
            " / " +
            files.length,
        )
        const stored = await uploadPhoto(file)
        setFresh((old) => [stored, ...old])
        selected.push(stored.id)
        setPhotos([...selected])
      }
    } catch (err) {
      const code = (err as Error).message
      const reason =
        code === "quota"
          ? t(
              "Storage is full. Delete unused photos to free space.",
              "Хранилище заполнено. Удалите неиспользуемые фото.",
            )
          : code === "format" || code === "invalid"
            ? t(
                "Choose a valid JPG, PNG or WebP file up to 25 MB.",
                "Выберите файл JPG, PNG или WebP до 25 МБ.",
              )
            : ["limited", "unavailable", "denied"].includes(code)
              ? l(code)
              : l("unavailable")
      fail(
        t("Upload stopped at photo ", "Загрузка остановлена на фото ") +
          (selected.length - photos.length + 1) +
          ". " +
          reason,
      )
    } finally {
      loading(false)
      progress("")
    }
  }
  function move(i: number, j: number) {
    const next = [...photos]
    next.splice(j, 0, ...next.splice(i, 1))
    setPhotos(next)
  }
  const label = (i: number) =>
    i === 0
      ? t("Cover", "Обложка")
      : profile && i === 1
        ? t("Portrait", "Портрет")
        : t("Photo ", "Фото ") + (i + 1)
  return (
    <div className="gp-photos">
      <div className="gs-photo-info">
        <label className="gs-upload">
          <HiOutlineArrowUpTray />
          {t("Add photos", "Добавить фото")}
          <input
            aria-label={t("Upload", "Загрузить")}
            type="file"
            multiple
            accept={formats.join(",")}
            onChange={(e) => {
              const files = Array.from(e.currentTarget.files || [])
              e.currentTarget.value = ""
              void upload(files)
            }}
          />
        </label>
        <p>
          {profile
            ? t(
                "First photo is the cover, second is your portrait.",
                "Первое фото — обложка, второе — портрет.",
              )
            : t(
                "The first photo is the recipe cover.",
                "Первое фото — обложка рецепта.",
              )}
          <br />
          {t("Auto-compressed", "Автосжатие")} · JPG / PNG / WebP ·{" "}
          {t("up to 25 MB", "до 25 МБ")}
        </p>
      </div>
      {status && <p role="status">{status}</p>}
      {issue && (
        <p className="gs-error" role="alert">
          {issue}
        </p>
      )}
      {photos.length > 0 && (
        <div className="gc-media gp-grid">
          {photos.map((id, i) => (
            <div key={id} className="gp-photo">
              <img loading="lazy" alt={label(i)} src={img(id)} />
              <strong>{label(i)}</strong>
              <div className="gp-row">
                <button
                  type="button"
                  disabled={!i}
                  aria-label={
                    t("Move earlier", "Переместить влево") + " " + (i + 1)
                  }
                  onClick={() => move(i, i - 1)}
                >
                  <HiOutlineArrowLeft />
                </button>
                <button
                  type="button"
                  disabled={i === photos.length - 1}
                  aria-label={
                    t("Move later", "Переместить вправо") + " " + (i + 1)
                  }
                  onClick={() => move(i, i + 1)}
                >
                  <HiOutlineArrowRight />
                </button>
                <button
                  type="button"
                  title={t("Remove from gallery", "Убрать из галереи")}
                  aria-label={t("Remove photo ", "Убрать фото ") + (i + 1)}
                  onClick={() => {
                    undo((prev) => [{ id, index: i }, ...prev])
                    setPhotos(photos.filter((x) => x !== id))
                  }}
                >
                  <HiOutlineXMark />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
      {!!removed.length && (
        <button
          type="button"
          className="gp-undo"
          onClick={() => {
            const restored = [...photos]
            restored.splice(removed[0].index, 0, removed[0].id)
            setPhotos(restored)
            undo(removed.slice(1))
          }}
        >
          {t("Restore removed photo", "Вернуть убранное фото")}
        </button>
      )}
      {capacity && (
        <div className="gp-storage">
          <div>
            <span>{t("Account photo storage", "Хранилище фото аккаунта")}</span>
            <b>
              {size(used)} / {size(capacity)}
            </b>
          </div>
          <progress
            aria-label={t("Photo storage used", "Использовано места")}
            max={capacity}
            value={used}
          />
        </div>
      )}
      {!!unused.length && (
        <details
          className="gp-unused"
          onToggle={(e) => toggle(e.currentTarget.open)}
        >
          <summary>
            {t("Unused uploads", "Неиспользуемые фото")} · {unused.length}
          </summary>
          {manage && (
            <>
              <p>
                {t(
                  "These photos are not attached to any saved recipe or portfolio.",
                  "Эти фото не прикреплены ни к одному сохранённому рецепту или портфолио.",
                )}
              </p>
              <div className="gp-grid">
                {unused.map((id) => (
                  <div key={id} className="gp-photo">
                    <img
                      src={img(id)}
                      loading="lazy"
                      alt={t("Unused upload", "Неиспользуемое фото")}
                    />
                    <div className="gp-row">
                      <button
                        type="button"
                        aria-label={t("Add to gallery", "Добавить в галерею")}
                        onClick={() => setPhotos([...photos, id])}
                      >
                        <HiOutlinePlus />
                      </button>
                      <button
                        type="button"
                        aria-label={t(
                          "Delete unused image",
                          "Удалить свободное фото",
                        )}
                        onClick={async () => {
                          if (
                            window.confirm(
                              t(
                                "Permanently delete this unused photo?",
                                "Удалить это неиспользуемое фото навсегда?",
                              ),
                            ) &&
                            (await run("deleteMedia", { id }))
                          ) {
                            setFresh((old) => old.filter((f) => f.id !== id))
                            fail("")
                          }
                        }}
                      >
                        <HiOutlineTrash />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}
        </details>
      )}
    </div>
  )
}
