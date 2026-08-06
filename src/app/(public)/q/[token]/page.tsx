import { prisma } from '@/lib/db/prisma'
import { createHash } from 'crypto'
import { notFound } from 'next/navigation'

export const metadata = {
  title: 'عرض السعر | ZOOMA',
}

export default async function PublicQuoteReviewPage({
  params,
}: {
  params: Promise<{ token: string }>
}) {
  const { token } = await params
  const tokenHash = createHash('sha256').update(token).digest('hex')

  const accessToken = await prisma.quoteAccessToken.findUnique({
    where: { tokenHash },
    include: {
      quote: {
        include: {
          tenant: { select: { name: true } },
          currentVersion: { include: { lineItems: { orderBy: { position: 'asc' } } } },
        },
      },
    },
  })

  if (!accessToken || accessToken.revokedAt || accessToken.expiresAt < new Date()) {
    notFound()
  }

  const quote = accessToken.quote
  const version = quote.currentVersion

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col items-center justify-center p-4 md:p-8" dir="rtl">
      <div className="w-full max-w-3xl bg-slate-900 border border-slate-800 rounded-2xl shadow-xl overflow-hidden">
        {/* Header */}
        <div className="bg-slate-800/40 p-6 md:p-8 border-b border-slate-800 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div>
            <span className="text-xs font-bold text-violet-400 block tracking-wider">عرض سعر من {quote.tenant.name}</span>
            <h1 className="text-xl md:text-2xl font-extrabold text-white mt-1">رقم العرض: {quote.quoteNumber}</h1>
          </div>
          <div className="bg-slate-900/80 px-4 py-2 rounded-xl border border-slate-800 text-left">
            <span className="text-xs text-slate-400 block">المبلغ الإجمالي</span>
            <span className="text-lg md:text-xl font-bold text-violet-300">
              {((version?.totalMinor ?? 0) / 100).toLocaleString('ar-SA')} {quote.currency}
            </span>
          </div>
        </div>

        {/* Line items */}
        <div className="p-6 md:p-8 space-y-6">
          <div>
            <h2 className="text-sm font-bold text-white mb-4 border-b border-slate-800 pb-2">بنود العرض التفصيلية</h2>
            <div className="space-y-3">
              {version?.lineItems.map((item) => (
                <div key={item.id} className="flex justify-between items-center bg-slate-950 p-4 rounded-xl border border-slate-850">
                  <div>
                    <span className="text-sm font-medium text-white block">{item.descriptionAr}</span>
                    <span className="text-xs text-slate-500 block mt-0.5">{item.descriptionEn}</span>
                    <span className="text-xs text-slate-400 mt-1 block">الكمية: {item.quantity}</span>
                  </div>
                  <div className="text-left">
                    <span className="text-sm font-bold text-violet-300">
                      {((item.totalMinor) / 100).toLocaleString('ar-SA')} {quote.currency}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Action buttons (client-facing mock action) */}
          <div className="flex gap-4 pt-4 border-t border-slate-800">
            <button className="flex-1 py-3 bg-violet-600 hover:bg-violet-500 text-white font-bold rounded-xl text-sm transition-colors shadow-lg shadow-violet-900/20">
              قبول وتوقيع عرض السعر
            </button>
            <button className="flex-1 py-3 bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold rounded-xl text-sm transition-colors border border-slate-700">
              رفض العرض
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
