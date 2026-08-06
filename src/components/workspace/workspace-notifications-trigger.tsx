"use client"

import * as React from "react"
import { Bell, Check, ExternalLink, Inbox } from "lucide-react"
import { usePathname, useRouter } from "next/navigation"

interface Notification {
  id: string
  title: string
  body: string | null
  type: string
  category: string
  actionUrl: string | null
  readAt: string | null
  createdAt: string
}

export function WorkspaceNotificationsTrigger({ unreadCount: initialUnreadCount = 0 }: { unreadCount?: number }) {
  const [isOpen, setIsOpen] = React.useState(false)
  const [notifications, setNotifications] = React.useState<Notification[]>([])
  const [unreadCount, setUnreadCount] = React.useState(initialUnreadCount)
  const [isLoading, setIsLoading] = React.useState(false)
  const pathname = usePathname()
  const router = useRouter()
  const dropdownRef = React.useRef<HTMLDivElement>(null)

  // Determine workspace notifications url
  const getNotificationsUrl = () => {
    if (pathname?.startsWith("/admin")) return "/admin/notifications"
    if (pathname?.startsWith("/sales")) return "/sales/notifications"
    if (pathname?.startsWith("/staff")) return "/staff/notifications"
    return "/notifications"
  }

  const fetchNotifications = React.useCallback(async () => {
    setIsLoading(true)
    try {
      const res = await fetch("/api/notifications?pageSize=5")
      if (res.ok) {
        const data = await res.json()
        setNotifications(data.notifications || [])
        setUnreadCount(data.unreadCount ?? 0)
      }
    } catch (e) {
      console.error("Failed to fetch notifications", e)
    } finally {
      setIsLoading(false)
    }
  }, [])

  // Sync initialUnreadCount if it changes
  React.useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setUnreadCount(initialUnreadCount)
  }, [initialUnreadCount])

  // Fetch count on mount and set up simple interval polling every 30s
  React.useEffect(() => {
    const fetchCountOnly = async () => {
      try {
        const res = await fetch("/api/notifications?pageSize=1")
        if (res.ok) {
          const data = await res.json()
          setUnreadCount(data.unreadCount ?? 0)
        }
      } catch (_e) {}
    }
    fetchCountOnly()
    const interval = setInterval(fetchCountOnly, 30000)
    return () => clearInterval(interval)
  }, [])

  React.useEffect(() => {
    if (isOpen) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      fetchNotifications()
    }
  }, [isOpen, fetchNotifications])

  React.useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false)
      }
    }
    document.addEventListener("mousedown", handleClickOutside)
    return () => document.removeEventListener("mousedown", handleClickOutside)
  }, [])

  const handleMarkAllRead = async () => {
    try {
      const res = await fetch("/api/notifications/read-all", { method: "POST" })
      if (res.ok) {
        setNotifications(prev => prev.map(n => ({ ...n, readAt: new Date().toISOString() })))
        setUnreadCount(0)
      }
    } catch (e) {
      console.error(e)
    }
  }

  const handleNotificationClick = async (notif: Notification) => {
    if (!notif.readAt) {
      try {
        const res = await fetch(`/api/notifications/${notif.id}/read`, { method: "PATCH" })
        if (res.ok) {
          setNotifications(prev => prev.map(n => n.id === notif.id ? { ...n, readAt: new Date().toISOString() } : n))
          setUnreadCount(prev => Math.max(0, prev - 1))
        }
      } catch (e) {
        console.error(e)
      }
    }
    setIsOpen(false)
    if (notif.actionUrl) {
      router.push(notif.actionUrl)
    }
  }

  const formatTime = (dateStr: string) => {
    const d = new Date(dateStr)
    // eslint-disable-next-line react-hooks/purity
    const diffMs = Date.now() - d.getTime()
    const diffMins = Math.floor(diffMs / 60000)
    const diffHours = Math.floor(diffMins / 60)
    const diffDays = Math.floor(diffHours / 24)

    if (diffMins < 1) return "الآن"
    if (diffMins < 60) return `منذ ${diffMins} د`
    if (diffHours < 24) return `منذ ${diffHours} س`
    return `منذ ${diffDays} ي`
  }

  return (
    <div className="relative" ref={dropdownRef}>
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className="relative rounded-full p-2 hover:bg-zinc-100 dark:hover:bg-zinc-800 text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100 focus:outline-none transition-colors"
      >
        <span className="sr-only">View notifications</span>
        <Bell className="h-5 w-5" aria-hidden="true" />
        {unreadCount > 0 && (
          <span className="absolute top-1 right-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-red-600 px-1 text-[10px] font-bold text-white ring-2 ring-white dark:ring-zinc-900">
            {unreadCount}
          </span>
        )}
      </button>

      {isOpen && (
        <div className="absolute right-0 mt-2 w-80 sm:w-96 origin-top-right rounded-2xl bg-white/95 dark:bg-zinc-900/95 backdrop-blur-md border border-zinc-200/50 dark:border-zinc-800/50 shadow-2xl z-50 overflow-hidden text-right">
          <div className="flex items-center justify-between p-4 border-b border-zinc-100 dark:border-zinc-800">
            <h3 className="font-bold text-zinc-900 dark:text-zinc-100">الإشعارات</h3>
            {unreadCount > 0 && (
              <button
                onClick={handleMarkAllRead}
                className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:text-indigo-800 dark:hover:text-indigo-300 flex items-center gap-1"
              >
                <Check className="h-3 w-3" />
                تحديد الكل كمقروء
              </button>
            )}
          </div>

          <div className="max-h-[350px] overflow-y-auto">
            {isLoading ? (
              <div className="p-8 text-center text-zinc-500 dark:text-zinc-400">
                <div className="animate-spin rounded-full h-5 w-5 border-2 border-indigo-500 border-t-transparent mx-auto mb-2" />
                جاري التحميل...
              </div>
            ) : notifications.length === 0 ? (
              <div className="p-8 text-center text-zinc-400 dark:text-zinc-500 flex flex-col items-center justify-center">
                <Inbox className="h-8 w-8 mb-2 stroke-1" />
                <p className="text-sm">لا توجد إشعارات حالية</p>
              </div>
            ) : (
              <div className="divide-y divide-zinc-100 dark:divide-zinc-800">
                {notifications.map(notif => (
                  <button
                    key={notif.id}
                    onClick={() => handleNotificationClick(notif)}
                    className={`w-full text-right p-4 hover:bg-zinc-50 dark:hover:bg-zinc-800/50 transition-colors flex flex-col gap-1 relative ${
                      !notif.readAt ? "bg-indigo-50/30 dark:bg-indigo-950/10" : ""
                    }`}
                  >
                    {!notif.readAt && (
                      <span className="absolute top-4 left-4 h-2 w-2 rounded-full bg-indigo-600" />
                    )}
                    <div className="flex items-center justify-between pl-6">
                      <span className="font-bold text-sm text-zinc-900 dark:text-zinc-100">
                        {notif.title}
                      </span>
                      <span className="text-[10px] text-zinc-400 dark:text-zinc-500 whitespace-nowrap">
                        {formatTime(notif.createdAt)}
                      </span>
                    </div>
                    {notif.body && (
                      <p className="text-xs text-zinc-500 dark:text-zinc-400 pl-6 line-clamp-2">
                        {notif.body}
                      </p>
                    )}
                    {notif.actionUrl && (
                      <span className="text-[10px] text-indigo-500 dark:text-indigo-400 font-semibold flex items-center gap-0.5 mt-1 self-start">
                        عرض التفاصيل
                        <ExternalLink className="h-2.5 w-2.5" />
                      </span>
                    )}
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="bg-zinc-50 dark:bg-zinc-800/20 p-3 border-t border-zinc-100 dark:border-zinc-800 text-center">
            <button
              onClick={() => {
                setIsOpen(false)
                router.push(getNotificationsUrl())
              }}
              className="text-xs font-bold text-zinc-600 dark:text-zinc-300 hover:text-indigo-600 dark:hover:text-indigo-400"
            >
              عرض جميع الإشعارات
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
