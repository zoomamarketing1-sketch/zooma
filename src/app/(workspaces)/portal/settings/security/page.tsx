"use client"

import { useEffect, useState, useActionState } from "react"
import { Button } from "@/components/ui/button"
import { Shield, Smartphone, Key } from "lucide-react"
import { getSecurityData, revokeSessionAction, revokeAllOtherSessionsAction, changePasswordAction } from "./actions"

interface SecurityData {
  currentSessionId: string;
  sessions: { id: string; ipHash: string | null; userAgent: string; lastSeenAt: string | Date }[];
  lastPasswordChange?: string | Date | null;
  googleEnabled?: boolean;
}

export default function SecuritySettingsPage() {
  const [data, setData] = useState<SecurityData | null>(null)
  const [isChangingPassword, setIsChangingPassword] = useState(false)
  const [pwdState, changePasswordFormAction] = useActionState(changePasswordAction, { status: "idle" })

  useEffect(() => {
    getSecurityData().then(setData)
  }, [])

  const handleRevoke = async (id: string) => {
    if (!data) return;
    await revokeSessionAction(id)
    setData({
      ...data,
      sessions: data.sessions.filter((s) => s.id !== id)
    })
  }

  const handleRevokeAllOther = async () => {
    if (!data) return;
    const currentId = data.currentSessionId;
    if (!currentId) return;
    await revokeAllOtherSessionsAction(currentId);
    setData({
      ...data,
      sessions: data.sessions.filter((s) => s.id === currentId)
    })
  }

  if (!data) return <div className="p-8 text-center text-secondary">جاري التحميل...</div>

  return (
    <div className="space-y-8 max-w-4xl mx-auto py-8 px-4">
      <div className="flex items-center gap-3">
        <Shield className="w-8 h-8 text-brand" />
        <h1 className="text-3xl font-bold text-primary">مركز الأمان</h1>
      </div>

      <div className="bg-surface border border-border-subtle rounded-xl p-6 space-y-6">
        <h2 className="text-xl font-semibold flex items-center gap-2">
          <Key className="w-5 h-5 text-secondary" />
          تغيير كلمة المرور
        </h2>
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div>
            <p className="text-primary font-medium">تم تعيين كلمة المرور</p>
            <p className="text-sm text-secondary">
              آخر تغيير: {data.lastPasswordChange ? new Date(data.lastPasswordChange).toLocaleDateString("ar-SA") : "غير معروف"}
            </p>
          </div>
          <Button variant="outline" onClick={() => setIsChangingPassword(!isChangingPassword)}>
            {isChangingPassword ? "إلغاء" : "تغيير كلمة المرور"}
          </Button>
        </div>

        {isChangingPassword && (
          <form action={changePasswordFormAction} className="mt-4 p-4 bg-background rounded-lg border border-border-subtle space-y-4">
            <div>
              <label className="block text-sm font-medium mb-1">كلمة المرور الحالية</label>
              <input type="password" name="currentPassword" required className="w-full bg-surface border border-border-subtle rounded-lg px-3 py-2 text-primary focus:outline-none focus:ring-2 focus:ring-brand" />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">كلمة المرور الجديدة</label>
              <input type="password" name="newPassword" required className="w-full bg-surface border border-border-subtle rounded-lg px-3 py-2 text-primary focus:outline-none focus:ring-2 focus:ring-brand" />
              <p className="text-xs text-secondary mt-1">يجب أن تكون 8 أحرف على الأقل وتحتوي على رقم وحرف كبير</p>
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">تأكيد كلمة المرور الجديدة</label>
              <input type="password" name="confirmPassword" required className="w-full bg-surface border border-border-subtle rounded-lg px-3 py-2 text-primary focus:outline-none focus:ring-2 focus:ring-brand" />
            </div>
            
            {pwdState.status === "error" && (
              <div className="p-3 bg-red-500/10 border border-red-500/20 rounded text-red-500 text-sm">
                {pwdState.message}
              </div>
            )}
            {pwdState.status === "success" && (
              <div className="p-3 bg-green-500/10 border border-green-500/20 rounded text-green-500 text-sm">
                {pwdState.message}
              </div>
            )}

            <Button type="submit" variant="primary" className="w-full">حفظ كلمة المرور</Button>
          </form>
        )}
      </div>

      <div className="bg-surface border border-border-subtle rounded-xl p-6 space-y-6">
        <div className="flex justify-between items-center">
          <h2 className="text-xl font-semibold flex items-center gap-2">
            <Smartphone className="w-5 h-5 text-secondary" />
            الأجهزة النشطة
          </h2>
          {data.sessions.length > 1 && (
            <Button variant="outline" size="sm" onClick={handleRevokeAllOther}>
              تسجيل الخروج من الأجهزة الأخرى
            </Button>
          )}
        </div>
        
        <div className="divide-y divide-border-subtle">
          {data.sessions.map((session) => (
            <div key={session.id} className="py-4 flex justify-between items-center">
              <div>
                <p className="text-primary font-medium" dir="ltr">{session.ipHash}</p>
                <p className="text-sm text-secondary" dir="ltr">{session.userAgent}</p>
                <p className="text-xs text-secondary mt-1">آخر نشاط: {new Date(session.lastSeenAt).toLocaleString("ar-SA")}</p>
              </div>
              <Button variant="danger" size="sm" onClick={() => handleRevoke(session.id)}>
                تسجيل الخروج
              </Button>
            </div>
          ))}
          {data.sessions.length === 0 && (
            <p className="text-secondary text-sm">لا توجد أجهزة نشطة.</p>
          )}
        </div>
      </div>

      <div className="bg-surface border border-border-subtle rounded-xl p-6 space-y-6">
        <h2 className="text-xl font-semibold flex items-center gap-2 text-secondary">
          ميزات قيد التطوير
        </h2>
        <div className="space-y-4">
          <div className="flex justify-between items-center opacity-60">
            <div>
              <p className="text-primary font-medium">ربط حساب Google</p>
              <p className="text-sm text-secondary">
                {data.googleEnabled ? "التسجيل السريع باستخدام حساب Google الخاص بك" : "هذه الميزة غير مفعلة حالياً"}
              </p>
            </div>
            <Button variant="outline" disabled>قيد التطوير</Button>
          </div>
          <div className="flex justify-between items-center opacity-60">
            <div>
              <p className="text-primary font-medium">المصادقة الثنائية (MFA)</p>
              <p className="text-sm text-secondary">تأمين حسابك بطبقة حماية إضافية</p>
            </div>
            <Button variant="outline" disabled>قيد التطوير</Button>
          </div>
          <div className="flex justify-between items-center opacity-60">
            <div>
              <p className="text-primary font-medium">إشعارات الأمان</p>
              <p className="text-sm text-secondary">تلقي تنبيهات عند تسجيل دخول جديد</p>
            </div>
            <Button variant="outline" disabled>قيد التطوير</Button>
          </div>
        </div>
      </div>
    </div>
  )
}
