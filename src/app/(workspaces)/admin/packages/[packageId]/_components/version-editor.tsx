"use client"

import { useState } from "react"
import { createDraftVersionAction, updateDraftVersionAction } from "../actions"
import { PackagePriceInput, PackageLimitInput } from "@/modules/billing/application/package-service"
import { Plus, Trash, Save, Settings, DollarSign, ListCollapse } from "lucide-react"

interface VersionEditorProps {
  packageId: string
  existingVersion?: {
    id: string
    publicDescription?: string | null
    internalNotes?: string | null
    PackagePrice: Array<{
      billingInterval: string
      currency: string
      basePriceMinor: number
      setupFeeMinor: number
      taxPolicy: string
    }>
    entitlements: Array<{
      featureKey: string
      valueType: string
      value: string
    }>
  }
}

export function VersionEditor({ packageId, existingVersion }: VersionEditorProps) {
  const [publicDescription, setPublicDescription] = useState(existingVersion?.publicDescription || "")
  const [internalNotes, setInternalNotes] = useState(existingVersion?.internalNotes || "")

  // Prices State
  const initialPrices = existingVersion?.PackagePrice.map(p => ({
    billingInterval: p.billingInterval as any,
    currency: p.currency as any,
    basePriceMinor: p.basePriceMinor,
    setupFeeMinor: p.setupFeeMinor,
    taxPolicy: p.taxPolicy,
  })) || [
    { billingInterval: "MONTHLY", currency: "SAR", basePriceMinor: 10000, setupFeeMinor: 0, taxPolicy: "STANDARD" }
  ]
  const [prices, setPrices] = useState<PackagePriceInput[]>(initialPrices)

  // Limits State
  const initialLimits = existingVersion?.entitlements.map(e => {
    try {
      return JSON.parse(e.value) as PackageLimitInput
    } catch {
      return {
        key: e.featureKey,
        labelAr: "ميزة",
        labelEn: "Feature",
        limitType: e.valueType as any,
        includedQuantity: 0,
        resetPolicy: "MONTHLY",
        overagePolicy: "BLOCK",
        overagePriceMinor: 0,
        unit: "UNIT",
        visibleToClient: true,
      } as PackageLimitInput
    }
  }) || [
    { key: "PROJECTS", labelAr: "عدد المشاريع", labelEn: "Projects Count", limitType: "COUNT", includedQuantity: 5, resetPolicy: "NEVER", overagePolicy: "BLOCK", overagePriceMinor: 0, unit: "PROJECT", visibleToClient: true }
  ]
  const [limits, setLimits] = useState<PackageLimitInput[]>(initialLimits)

  const [loading, setLoading] = useState(false)
  const [success, setSuccess] = useState(false)

  const addPrice = () => {
    setPrices([...prices, { billingInterval: "MONTHLY", currency: "SAR", basePriceMinor: 0, setupFeeMinor: 0, taxPolicy: "STANDARD" }])
  }

  const removePrice = (index: number) => {
    setPrices(prices.filter((_, i) => i !== index))
  }

  const updatePrice = (index: number, key: keyof PackagePriceInput, value: any) => {
    const updated = [...prices]
    updated[index] = { ...updated[index], [key]: value }
    setPrices(updated)
  }

  const addLimit = () => {
    setLimits([...limits, { key: "", labelAr: "", labelEn: "", limitType: "COUNT", includedQuantity: 0, resetPolicy: "MONTHLY", overagePolicy: "BLOCK", overagePriceMinor: 0, unit: "UNIT", visibleToClient: true }])
  }

  const removeLimit = (index: number) => {
    setLimits(limits.filter((_, i) => i !== index))
  }

  const updateLimit = (index: number, key: keyof PackageLimitInput, value: any) => {
    const updated = [...limits]
    updated[index] = { ...updated[index], [key]: value }
    setLimits(updated)
  }

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setSuccess(false)
    try {
      if (existingVersion) {
        await updateDraftVersionAction(existingVersion.id, packageId, { publicDescription, internalNotes }, prices, limits)
      } else {
        await createDraftVersionAction(packageId, { publicDescription, internalNotes }, prices, limits)
      }
      setSuccess(true)
    } catch (err: any) {
      alert(err.message || "خطأ أثناء حفظ نسخة الباقة")
    } finally {
      setLoading(false)
    }
  }

  return (
    <form onSubmit={handleSave} className="space-y-8 animate-fade-in-up">
      <div className="glass-panel p-6 border border-white/5 rounded-2xl space-y-4">
        <h3 className="font-bold text-white text-base flex items-center gap-2">
          <Settings className="w-5 h-5 text-indigo-400" />
          <span>تفاصيل النسخة العامة</span>
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-1">
            <label className="text-xs font-semibold text-slate-300">الوصف العام (يظهر للعميل)</label>
            <textarea
              value={publicDescription}
              onChange={(e) => setPublicDescription(e.target.value)}
              placeholder="شرح العروض التجارية والمميزات للعميل..."
              rows={3}
              className="w-full bg-white/5 border border-white/10 text-white rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/50 transition-all"
            />
          </div>
          <div className="space-y-1">
            <label className="text-xs font-semibold text-slate-300">ملاحظات داخلية (خاص بالموظفين)</label>
            <textarea
              value={internalNotes}
              onChange={(e) => setInternalNotes(e.target.value)}
              placeholder="تفاصيل التكلفة وهامش الربح وشروط تفعيل المبيعات..."
              rows={3}
              className="w-full bg-white/5 border border-white/10 text-white rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/50 transition-all"
            />
          </div>
        </div>
      </div>

      {/* Pricing Configuration */}
      <div className="glass-panel p-6 border border-white/5 rounded-2xl space-y-4">
        <div className="flex justify-between items-center">
          <h3 className="font-bold text-white text-base flex items-center gap-2">
            <DollarSign className="w-5 h-5 text-green-400" />
            <span>خيارات التسعير (في الهللات / الفلسات)</span>
          </h3>
          <button
            type="button"
            onClick={addPrice}
            className="flex items-center gap-1 text-xs font-bold text-indigo-400 bg-indigo-500/10 hover:bg-indigo-500/20 px-3 py-1.5 rounded-lg border border-indigo-500/20 transition-all"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>إضافة تسعير</span>
          </button>
        </div>

        <div className="space-y-4">
          {prices.map((p, idx) => (
            <div key={idx} className="grid grid-cols-2 md:grid-cols-6 gap-4 p-4 bg-white/5 rounded-xl border border-white/5 relative">
              <div className="space-y-1">
                <label className="text-xs text-slate-400 block">دورة الفوترة</label>
                <select
                  value={p.billingInterval}
                  onChange={(e) => updatePrice(idx, "billingInterval", e.target.value)}
                  className="w-full bg-slate-900 border border-white/10 text-white rounded-xl px-3 py-2 text-xs focus:outline-none"
                >
                  <option value="MONTHLY">شهري (MONTHLY)</option>
                  <option value="QUARTERLY">ربع سنوي (QUARTERLY)</option>
                  <option value="ANNUAL">سنوي (ANNUAL)</option>
                  <option value="CUSTOM">مخصص (CUSTOM)</option>
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-xs text-slate-400 block">العملة</label>
                <select
                  value={p.currency}
                  onChange={(e) => updatePrice(idx, "currency", e.target.value)}
                  className="w-full bg-slate-900 border border-white/10 text-white rounded-xl px-3 py-2 text-xs focus:outline-none"
                >
                  <option value="SAR">SAR (ريال سعودي)</option>
                  <option value="JOD">JOD (دينار أردني)</option>
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-xs text-slate-400 block">السعر الأساسي (بالوحدات الصغرى)</label>
                <input
                  type="number"
                  value={p.basePriceMinor}
                  onChange={(e) => updatePrice(idx, "basePriceMinor", parseInt(e.target.value) || 0)}
                  placeholder="e.g. 10000 Halalas = 100 SAR"
                  className="w-full bg-white/5 border border-white/10 text-white rounded-xl px-3 py-2 text-xs font-mono"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs text-slate-400 block">رسوم التأسيس (بالوحدات الصغرى)</label>
                <input
                  type="number"
                  value={p.setupFeeMinor}
                  onChange={(e) => updatePrice(idx, "setupFeeMinor", parseInt(e.target.value) || 0)}
                  className="w-full bg-white/5 border border-white/10 text-white rounded-xl px-3 py-2 text-xs font-mono"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs text-slate-400 block">سياسة الضريبة</label>
                <input
                  type="text"
                  value={p.taxPolicy}
                  onChange={(e) => updatePrice(idx, "taxPolicy", e.target.value)}
                  className="w-full bg-white/5 border border-white/10 text-white rounded-xl px-3 py-2 text-xs"
                />
              </div>

              <div className="flex items-end justify-center pb-1">
                <button
                  type="button"
                  onClick={() => removePrice(idx)}
                  className="p-2 bg-red-500/10 hover:bg-red-500/20 text-red-400 rounded-xl border border-red-500/20 transition-all"
                >
                  <Trash className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Feature limits Configuration */}
      <div className="glass-panel p-6 border border-white/5 rounded-2xl space-y-4">
        <div className="flex justify-between items-center">
          <h3 className="font-bold text-white text-base flex items-center gap-2">
            <ListCollapse className="w-5 h-5 text-indigo-400" />
            <span>حدود ميزات الباقة الاستهلاكية</span>
          </h3>
          <button
            type="button"
            onClick={addLimit}
            className="flex items-center gap-1 text-xs font-bold text-indigo-400 bg-indigo-500/10 hover:bg-indigo-500/20 px-3 py-1.5 rounded-lg border border-indigo-500/20 transition-all"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>إضافة حد ميزة</span>
          </button>
        </div>

        <div className="space-y-6">
          {limits.map((l, idx) => (
            <div key={idx} className="p-4 bg-white/5 rounded-xl border border-white/5 space-y-4 relative">
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div className="space-y-1">
                  <label className="text-xs text-slate-400">معرّف الميزة (Limit Key) <span className="text-red-400">*</span></label>
                  <input
                    type="text"
                    required
                    value={l.key}
                    onChange={(e) => updateLimit(idx, "key", e.target.value)}
                    placeholder="e.g. STORAGE_GB"
                    className="w-full bg-white/5 border border-white/10 text-white rounded-xl px-3 py-2 text-xs font-mono"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs text-slate-400">الاسم بالعربية</label>
                  <input
                    type="text"
                    required
                    value={l.labelAr}
                    onChange={(e) => updateLimit(idx, "labelAr", e.target.value)}
                    placeholder="المساحة السحابية"
                    className="w-full bg-white/5 border border-white/10 text-white rounded-xl px-3 py-2 text-xs"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs text-slate-400">الاسم بالإنجليزية</label>
                  <input
                    type="text"
                    required
                    value={l.labelEn}
                    onChange={(e) => updateLimit(idx, "labelEn", e.target.value)}
                    placeholder="Cloud Storage"
                    className="w-full bg-white/5 border border-white/10 text-white rounded-xl px-3 py-2 text-xs"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs text-slate-400">نوع الميزة</label>
                  <select
                    value={l.limitType}
                    onChange={(e) => updateLimit(idx, "limitType", e.target.value)}
                    className="w-full bg-slate-900 border border-white/10 text-white rounded-xl px-3 py-2 text-xs focus:outline-none"
                  >
                    <option value="COUNT">كمّي / عددي (COUNT)</option>
                    <option value="STORAGE">مساحة تخزين (STORAGE)</option>
                    <option value="BOOLEAN">تفعيل / تعطيل (BOOLEAN)</option>
                    <option value="UNLIMITED">مفتوح / غير محدود (UNLIMITED)</option>
                  </select>
                </div>

                {l.limitType !== "BOOLEAN" && l.limitType !== "UNLIMITED" && (
                  <>
                    <div className="space-y-1">
                      <label className="text-xs text-slate-400">الكمية المدرجة بالباقة</label>
                      <input
                        type="number"
                        value={l.includedQuantity}
                        onChange={(e) => updateLimit(idx, "includedQuantity", parseInt(e.target.value) || 0)}
                        className="w-full bg-white/5 border border-white/10 text-white rounded-xl px-3 py-2 text-xs font-mono"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-xs text-slate-400">وحدة القياس</label>
                      <input
                        type="text"
                        value={l.unit}
                        onChange={(e) => updateLimit(idx, "unit", e.target.value)}
                        placeholder="GB, GBs, projects, tickets"
                        className="w-full bg-white/5 border border-white/10 text-white rounded-xl px-3 py-2 text-xs font-mono"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-xs text-slate-400">دورة إعادة التعيين</label>
                      <select
                        value={l.resetPolicy}
                        onChange={(e) => updateLimit(idx, "resetPolicy", e.target.value)}
                        className="w-full bg-slate-900 border border-white/10 text-white rounded-xl px-3 py-2 text-xs focus:outline-none"
                      >
                        <option value="MONTHLY">شهرياً (MONTHLY)</option>
                        <option value="QUARTERLY">كل 3 أشهر (QUARTERLY)</option>
                        <option value="ANNUAL">سنوياً (ANNUAL)</option>
                        <option value="SUBSCRIPTION_TERM">مع دورة الفوترة (SUBSCRIPTION_TERM)</option>
                        <option value="NEVER">أبداً / مستمر (NEVER)</option>
                      </select>
                    </div>
                  </>
                )}

                <div className="space-y-1">
                  <label className="text-xs text-slate-400">سياسة الاستهلاك المتجاوز</label>
                  <select
                    value={l.overagePolicy}
                    onChange={(e) => updateLimit(idx, "overagePolicy", e.target.value)}
                    className="w-full bg-slate-900 border border-white/10 text-white rounded-xl px-3 py-2 text-xs focus:outline-none"
                  >
                    <option value="BLOCK">منع كلي وتام (BLOCK)</option>
                    <option value="ALLOW_WITH_WARNING">سماح مع إصدار تحذير للعميل</option>
                    <option value="ALLOW_AND_BILL">سماح بالاستخدام والفوترة كأوفريدج</option>
                    <option value="MANUAL_APPROVAL">موافقة إدارية مطلوبة</option>
                  </select>
                </div>

                {l.overagePolicy === "ALLOW_AND_BILL" && (
                  <div className="space-y-1">
                    <label className="text-xs text-slate-400">سعر الاستهلاك المتجاوز لكل وحدة (بالهللات)</label>
                    <input
                      type="number"
                      value={l.overagePriceMinor}
                      onChange={(e) => updateLimit(idx, "overagePriceMinor", parseInt(e.target.value) || 0)}
                      placeholder="e.g. 50 halalas per GB"
                      className="w-full bg-white/5 border border-white/10 text-white rounded-xl px-3 py-2 text-xs font-mono"
                    />
                  </div>
                )}
              </div>

              <div className="flex items-center justify-between pt-2">
                <div className="flex items-center gap-3">
                  <input
                    type="checkbox"
                    checked={l.visibleToClient}
                    onChange={(e) => updateLimit(idx, "visibleToClient", e.target.checked)}
                    id={`visible_${idx}`}
                    className="w-4 h-4 rounded border-white/10 bg-white/5 text-indigo-600 focus:ring-indigo-500/50"
                  />
                  <label htmlFor={`visible_${idx}`} className="text-xs font-medium text-slate-300 select-none cursor-pointer">
                    مرئي للعميل في لوحة التحكم (Portal Client UI)
                  </label>
                </div>

                <button
                  type="button"
                  onClick={() => removeLimit(idx)}
                  className="flex items-center gap-1.5 text-xs font-bold text-red-400 bg-red-500/10 hover:bg-red-500/20 px-3 py-1.5 rounded-lg border border-red-500/20 transition-all"
                >
                  <Trash className="w-3.5 h-3.5" />
                  <span>حذف الحد</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="flex items-center justify-end gap-3 pt-6 border-t border-white/10">
        {success && (
          <span className="text-sm font-semibold text-green-400 animate-pulse">
            ✓ تم حفظ نسخة الباقة بنجاح!
          </span>
        )}
        <button
          type="submit"
          disabled={loading}
          className="flex items-center gap-2 bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-600 hover:to-purple-700 text-white text-sm font-semibold px-8 py-3 rounded-xl transition-all shadow-lg shadow-indigo-500/20 hover:scale-[1.02] disabled:opacity-50"
        >
          <Save className="w-4 h-4" />
          <span>{loading ? "جاري الحفظ..." : "حفظ نسخة المسودة"}</span>
        </button>
      </div>
    </form>
  )
}
