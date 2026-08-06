"use client"

import * as React from "react"
import { Check, Inbox, ExternalLink } from "lucide-react"
import { useRouter } from "next/navigation"

interface Notification {
  id: string
  title: string
  body: string | null
  type: string
  category: 'GENERAL' | 'CRM' | 'TASK' | 'BILLING' | 'SYSTEM'
  actionUrl: string | null
  readAt: string | null
  createdAt: string
}

export function NotificationsCenter() {
  const [notifications, setNotifications] = React.useState<Notification[]>([])
  const [activeCategory, setActiveCategory] = React.useState<string>("ALL")
  const [unreadOnly, setUnreadOnly] = React.useState(false)
  const [isLoading, setIsLoading] = React.useState(true)
  const [page, setPage] = React.useState(1)
  const [totalPages, setTotalPages] = React.useState(1)
  const router = useRouter()

  const categories = [
    { name: "الكل", value: "ALL" },
    { name: "عام", value: "GENERAL" },
    { name: "المبيعات وCRM", value: "CRM" },
    { name: "المهام", value: "TASK" },
    { name: "الفواتير والاشتراكات", value: "BILLING" },
    { name: "النظام", value: "SYSTEM" },
  ]

  const fetchNotifications = React.useCallback(async () => {
    setIsLoading(true)
    try {
      let url = `/api/notifications?page=${page}&pageSize=15`
      if (activeCategory !== "ALL") {
        url += `&category=${activeCategory}`
      }
      if (unreadOnly) {
        url += `&unreadOnly=true`
      }
      const res = await fetch(url)
      if (res.ok) {
        const data = await res.json()
        setNotifications(data.notifications || [])
        setTotalPages(data.totalPages || 1)
      }
    } catch (e) {
      console.error(e)
    } finally {
      setIsLoading(false)
    }
  }, [page, activeCategory, unreadOnly])

  React.useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchNotifications()
  }, [fetchNotifications])

  const handleMarkRead = async (id: string, actionUrl: string | null) => {
    try {
      const res = await fetch(`/api/notifications/${id}/read`, { method: "PATCH" })
      if (res.ok) {
        setNotifications(prev => prev.map(n => n.id === id ? { ...n, readAt: new Date().toISOString() } : n))
      }
    } catch (e) {
      console.error(e)
    }
    if (actionUrl) {
      router.push(actionUrl)
    }
  }

  const handleMarkAllRead = async () => {
    try {
      const res = await fetch("/api/notifications/read-all", { method: "POST" })
      if (res.ok) {
        setNotifications(prev => prev.map(n => ({ ...n, readAt: new Date().toISOString() })))
      }
    } catch (e) {
      console.error(e)
    }
  }

  const formatFullDate = (dateStr: string) => {
    const d = new Date(dateStr)
    return d.toLocaleDateString("ar-SA", {
      year: "numeric",
      month: "long",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    })
  }

  const getCategoryBadgeColor = (cat: string) => {
    switch (cat) {
      case "CRM": return "bg-emerald-500/10 text-emerald-400 border-emerald-500/20"
      case "TASK": return "bg-blue-500/10 text-blue-400 border-blue-500/20"
      case "BILLING": return "bg-purple-500/10 text-purple-400 border-purple-500/20"
      case "SYSTEM": return "bg-red-500/10 text-red-400 border-red-500/20"
      default: return "bg-zinc-500/10 text-zinc-400 border-zinc-500/20"
    }
  }

  return (
    <div className="space-y-6 max-w-4xl mx-auto text-right" dir="rtl">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-white tracking-tight">مركز الإشعارات</h1>
          <p className="text-zinc-400 text-sm mt-1">تابع آخر التنبيهات والأنشطة المتعلقة بحسابك وعملك.</p>
        </div>

        <div className="flex items-center gap-2 self-start sm:self-auto">
          <button
            onClick={handleMarkAllRead}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-bold bg-zinc-800 hover:bg-zinc-700 text-white rounded-xl border border-zinc-700/50 transition-all shadow-sm"
          >
            <Check className="h-4 w-4" />
            تحديد الكل كمقروء
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-zinc-900/40 backdrop-blur-md rounded-2xl border border-zinc-800 p-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex flex-wrap gap-1.5">
          {categories.map(cat => (
            <button
              key={cat.value}
              onClick={() => {
                setActiveCategory(cat.value)
                setPage(1)
              }}
              className={`px-3 py-1.5 text-xs font-bold rounded-lg border transition-all ${
                activeCategory === cat.value
                  ? "bg-indigo-600 border-indigo-500 text-white shadow-lg shadow-indigo-600/20"
                  : "bg-zinc-850 border-zinc-800 text-zinc-400 hover:text-white"
              }`}
            >
              {cat.name}
            </button>
          ))}
        </div>

        <label className="flex items-center gap-2 text-xs text-zinc-400 font-bold cursor-pointer select-none">
          <input
            type="checkbox"
            checked={unreadOnly}
            onChange={(e) => {
              setUnreadOnly(e.target.checked)
              setPage(1)
            }}
            className="rounded border-zinc-800 text-indigo-600 focus:ring-indigo-600 bg-zinc-950 h-4 w-4"
          />
          عرض غير المقروءة فقط
        </label>
      </div>

      {/* Notifications List */}
      <div className="space-y-3">
        {isLoading ? (
          <div className="bg-zinc-900/20 border border-zinc-800/50 rounded-2xl p-12 text-center text-zinc-400">
            <div className="animate-spin rounded-full h-8 w-8 border-2 border-indigo-500 border-t-transparent mx-auto mb-4" />
            جاري تحميل الإشعارات...
          </div>
        ) : notifications.length === 0 ? (
          <div className="bg-zinc-900/20 border border-zinc-800/50 rounded-2xl p-16 text-center text-zinc-400 flex flex-col items-center justify-center">
            <Inbox className="h-12 w-12 mb-4 stroke-1 text-zinc-600" />
            <h3 className="font-bold text-zinc-300 mb-1">لا توجد إشعارات</h3>
            <p className="text-sm text-zinc-500">
              {unreadOnly ? "لا توجد إشعارات غير مقروءة في هذا التصنيف." : "أنت مطلع على كل شيء حالياً!"}
            </p>
          </div>
        ) : (
          <>
            <div className="space-y-3">
              {notifications.map(notif => (
                <div
                  key={notif.id}
                  onClick={() => handleMarkRead(notif.id, notif.actionUrl)}
                  className={`bg-zinc-900/40 hover:bg-zinc-900/60 border rounded-2xl p-4 transition-all duration-200 cursor-pointer flex items-start gap-4 relative group ${
                    !notif.readAt ? "border-indigo-500/30 bg-indigo-950/5" : "border-zinc-850"
                  }`}
                >
                  {!notif.readAt && (
                    <span className="absolute top-1/2 -right-1 -translate-y-1/2 h-5 w-1 rounded-l-full bg-indigo-500" />
                  )}

                  <div className="flex-1 space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-bold text-white text-base">{notif.title}</span>
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${getCategoryBadgeColor(notif.category)}`}>
                        {categories.find(c => c.value === notif.category)?.name || notif.category}
                      </span>
                    </div>

                    {notif.body && (
                      <p className="text-sm text-zinc-400 leading-relaxed pl-6">{notif.body}</p>
                    )}

                    <div className="text-[11px] text-zinc-500 font-medium">
                      {formatFullDate(notif.createdAt)}
                    </div>
                  </div>

                  {notif.actionUrl && (
                    <div className="self-center text-zinc-500 group-hover:text-indigo-400 transition-colors pl-2">
                      <ExternalLink className="h-4 w-4" />
                    </div>
                  )}
                </div>
              ))}
            </div>

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="flex items-center justify-center gap-4 pt-4">
                <button
                  disabled={page === 1}
                  onClick={() => setPage(p => Math.max(1, p - 1))}
                  className="px-4 py-2 text-xs font-bold bg-zinc-800 disabled:opacity-50 text-white rounded-xl border border-zinc-700/50"
                >
                  السابق
                </button>
                <span className="text-xs text-zinc-400">
                  صفحة {page} من {totalPages}
                </span>
                <button
                  disabled={page === totalPages}
                  onClick={() => setPage(p => Math.min(totalPages, p + 1))}
                  className="px-4 py-2 text-xs font-bold bg-zinc-800 disabled:opacity-50 text-white rounded-xl border border-zinc-700/50"
                >
                  التالي
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  )
}
