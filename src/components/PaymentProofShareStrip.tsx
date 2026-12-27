import { Check, Download, Receipt, Share2 } from 'lucide-react'
import { useMemo, useState } from 'react'
import type { Slide } from '../types/editor'
import { createSamplePaymentReceipt, formatTodayPaymentDateTime } from '../utils/sampleAssets'
import type { ParsedWinnerEntry } from '../utils/winnerPaymentSync'

interface PaymentProofShareStripProps {
  slides: Slide[]
  winners: ParsedWinnerEntry[]
}

function slugifyName(name: string): string {
  return (
    name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '') || 'winner'
  )
}

async function loadImg(src: string): Promise<HTMLImageElement> {
  const img = new Image()
  if (!src.startsWith('data:') && !src.startsWith('blob:')) {
    img.crossOrigin = 'anonymous'
  }
  await new Promise<void>((resolve, reject) => {
    img.onload = () => resolve()
    img.onerror = () => reject(new Error('Could not load receipt image'))
    img.src = src
  })
  return img
}

async function imageSrcToPngBlob(src: string): Promise<Blob> {
  const img = await loadImg(src)

  const targetW = img.naturalWidth > 600 ? img.naturalWidth : 880
  const targetH =
    img.naturalWidth > 0 && img.naturalHeight > 0
      ? Math.round((targetW * img.naturalHeight) / img.naturalWidth)
      : 1240

  const canvas = document.createElement('canvas')
  canvas.width = targetW
  canvas.height = targetH
  const ctx = canvas.getContext('2d')!
  ctx.fillStyle = '#ffffff'
  ctx.fillRect(0, 0, targetW, targetH)
  ctx.drawImage(img, 0, 0, targetW, targetH)

  // Stamp subtle compact circular PLAY2WIN background watermark onto the exported PNG proof
  try {
    const wm = await loadImg('./promo-logo.jpg')
    const wmSize = Math.min(targetW, targetH) * 0.46
    const rad = wmSize / 2
    ctx.save()
    ctx.translate(targetW / 2, targetH * 0.54)
    ctx.beginPath()
    ctx.arc(0, 0, rad, 0, Math.PI * 2)
    ctx.clip()
    ctx.globalAlpha = 0.055
    ctx.globalCompositeOperation = 'multiply'
    const sc = Math.max(wmSize / (wm.naturalWidth || 1), wmSize / (wm.naturalHeight || 1))
    ctx.drawImage(
      wm,
      (-(wm.naturalWidth || wmSize) * sc) / 2,
      (-(wm.naturalHeight || wmSize) * sc) / 2,
      (wm.naturalWidth || wmSize) * sc,
      (wm.naturalHeight || wmSize) * sc,
    )
    ctx.restore()
  } catch {
    // Ignore if watermark image fails offline
  }

  return await new Promise<Blob>((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (blob) resolve(blob)
      else reject(new Error('PNG export failed'))
    }, 'image/png')
  })
}

function triggerBlobDownload(blob: Blob, fileName: string): void {
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = fileName
  document.body.appendChild(a)
  a.click()
  document.body.removeChild(a)
  setTimeout(() => URL.revokeObjectURL(url), 1500)
}

export function PaymentProofShareStrip({ slides, winners }: PaymentProofShareStripProps) {
  const [statusMap, setStatusMap] = useState<Record<number, string>>({})
  const [busyIdx, setBusyIdx] = useState<number | null>(null)

  const cards = useMemo(() => {
    const paymentSlide =
      slides.find((s) => /payment/i.test(s.title) && s.images.some((im) => im.kind === 'payment')) ||
      slides.find((s) => s.images.some((im) => im.kind === 'payment'))
    const paymentImages = paymentSlide
      ? paymentSlide.images.filter((im) => im.kind === 'payment')
      : []

    return winners.map((w, idx) => {
      const matchedImg = paymentImages[idx]
      const upiRef = `UPI-${48291030 + idx * 7}`
      const dateStr = formatTodayPaymentDateTime((winners.length - idx) * 2)
      const safeName = w.name.trim() || 'Winner'
      const safeAmt = w.amountText === '₹' ? '₹500' : w.amountText
      const src =
        matchedImg?.src ?? createSamplePaymentReceipt(safeAmt, safeName, upiRef, dateStr)

      return {
        idx,
        name: safeName,
        amountText: safeAmt,
        src,
      }
    })
  }, [slides, winners])

  if (cards.length === 0) return null

  const setCardStatus = (idx: number, msg: string) => {
    setStatusMap((prev) => ({ ...prev, [idx]: msg }))
    setTimeout(() => {
      setStatusMap((prev) => {
        if (prev[idx] !== msg) return prev
        const copy = { ...prev }
        delete copy[idx]
        return copy
      })
    }, 3500)
  }

  const handleShareCard = async (card: (typeof cards)[number]) => {
    setBusyIdx(card.idx)
    try {
      const pngBlob = await imageSrcToPngBlob(card.src)
      const fileName = `${slugifyName(card.name)}-payment-proof.png`
      const file = new File([pngBlob], fileName, { type: 'image/png' })
      const nav = navigator as Navigator & { canShare?: (data: ShareData) => boolean }
      if (nav && 'share' in nav) {
        const data: ShareData = {
          title: `${card.name} — Payment Proof`,
          text: `🏆 ${card.name} को मिले ${card.amountText} Cash Prize! ✅`,
          files: [file],
        }
        if (!nav.canShare || nav.canShare(data)) {
          try {
            await nav.share(data)
            setCardStatus(card.idx, 'Shared ✓')
            return
          } catch (err) {
            if (err instanceof Error && err.name === 'AbortError') return
          }
        }
      }
      triggerBlobDownload(pngBlob, fileName)
      setCardStatus(card.idx, 'PNG Saved — Ready to Share!')
    } catch {
      setCardStatus(card.idx, 'Try Download PNG')
    } finally {
      setBusyIdx(null)
    }
  }

  const handleDownloadCard = async (card: (typeof cards)[number]) => {
    setBusyIdx(card.idx)
    try {
      const pngBlob = await imageSrcToPngBlob(card.src)
      const fileName = `${slugifyName(card.name)}-payment-proof.png`
      triggerBlobDownload(pngBlob, fileName)
      setCardStatus(card.idx, 'Saved PNG ✓')
    } finally {
      setBusyIdx(null)
    }
  }

  return (
    <section className="studio-panel rounded-2xl p-3 sm:p-4">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-emerald-100 text-emerald-700">
            <Receipt className="h-4 w-4" />
          </div>
          <div>
            <h2 className="font-gaming text-xs font-black tracking-wider text-slate-900 uppercase">
              Payment Proof Photos ({cards.length} Winners)
            </h2>
            <p className="text-[11px] text-slate-500">
              व्हिडिओतील विजेत्यांच्या नावाखाली त्यांचे Paytm पेमेंट प्रूफ फोटो — प्रत्येक फोटोखाली थेट Share करा!
            </p>
          </div>
        </div>
      </div>

      <div
        className={`grid gap-3 ${
          cards.length === 1
            ? 'max-w-xs grid-cols-1'
            : 'grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5'
        }`}
      >
        {cards.map((card) => {
          const note = statusMap[card.idx]
          const isBusy = busyIdx === card.idx
          return (
            <div
              key={`proof-share-${card.idx}-${card.name}`}
              className="flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white p-2.5 shadow-xs transition hover:border-violet-300 hover:shadow-md"
            >
              {/* Winner Name + Amount directly above Photo */}
              <div className="mb-2 flex items-center justify-between gap-1.5 rounded-xl border border-amber-200 bg-amber-50/70 px-2.5 py-1.5">
                <div className="min-w-0">
                  <span className="block text-[9px] font-black text-amber-700 uppercase">
                    Winner #{card.idx + 1}
                  </span>
                  <span className="block truncate text-xs font-extrabold text-slate-900">
                    {card.name}
                  </span>
                </div>
                <span className="shrink-0 rounded-lg bg-emerald-600 px-2 py-0.5 text-[11px] font-black text-white">
                  {card.amountText}
                </span>
              </div>

              {/* Payment Proof Photo directly under Winner Name (with PLAY2WIN background watermark) */}
              <div className="relative overflow-hidden rounded-xl border border-slate-200 bg-white">
                <img
                  src={card.src}
                  alt={`${card.name} Payment Proof`}
                  className="aspect-[440/620] w-full object-contain"
                />
                <img
                  src="./promo-logo.jpg"
                  alt=""
                  aria-hidden="true"
                  className="pointer-events-none absolute top-[54%] left-1/2 w-[46%] -translate-x-1/2 -translate-y-1/2 rounded-full opacity-[0.055] mix-blend-multiply"
                />
              </div>

              {/* Share + Save PNG directly below Photo */}
              <div className="mt-2.5 flex items-center gap-1.5">
                <button
                  type="button"
                  disabled={isBusy}
                  onClick={() => void handleShareCard(card)}
                  aria-label={`Share ${card.name} Payment Proof`}
                  className="btn-purple-neon flex flex-1 items-center justify-center gap-1.5 rounded-xl py-2 text-xs font-bold disabled:opacity-60"
                >
                  {note ? <Check className="h-3.5 w-3.5" /> : <Share2 className="h-3.5 w-3.5" />}
                  {note ? note : 'Share'}
                </button>
                <button
                  type="button"
                  disabled={isBusy}
                  onClick={() => void handleDownloadCard(card)}
                  aria-label={`Download ${card.name} Payment Proof PNG`}
                  title="Download PNG"
                  className="flex items-center justify-center rounded-xl border border-slate-200 bg-slate-50 p-2 text-slate-700 transition hover:border-emerald-400 hover:bg-emerald-50 hover:text-emerald-700 disabled:opacity-60"
                >
                  <Download className="h-4 w-4" />
                </button>
              </div>
            </div>
          )
        })}
      </div>
    </section>
  )
}
