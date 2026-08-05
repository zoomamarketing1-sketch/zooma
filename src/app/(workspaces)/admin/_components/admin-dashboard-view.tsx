"use client"

import React, { useState } from "react"
import { motion, Variants } from "framer-motion"
import { Building2, FolderKanban, CheckSquare, HeadphonesIcon, ScrollText, Clock, TrendingUp, Activity } from "lucide-react"
import Link from "next/link"
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts"

interface AdminDashboardViewProps {
  metrics: any
  visibleStats: any[]
  recentEvents: any[]
}

const data = [
  { name: 'Jan', active: 4000, revenue: 2400 },
  { name: 'Feb', active: 3000, revenue: 1398 },
  { name: 'Mar', active: 2000, revenue: 9800 },
  { name: 'Apr', active: 2780, revenue: 3908 },
  { name: 'May', active: 1890, revenue: 4800 },
  { name: 'Jun', active: 2390, revenue: 3800 },
  { name: 'Jul', active: 3490, revenue: 4300 },
];

export function AdminDashboardView({ metrics, visibleStats, recentEvents }: AdminDashboardViewProps) {
  const containerVariants: Variants = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: { staggerChildren: 0.1 }
    }
  }

  const itemVariants: Variants = {
    hidden: { opacity: 0, y: 20 },
    show: { opacity: 1, y: 0, transition: { type: "spring", stiffness: 300, damping: 24 } }
  }

  const eventTypeLabel: Record<string, string> = {
    SESSION_CREATED: 'تسجيل دخول',
    SESSION_REVOKED: 'إلغاء جلسة',
    MAGIC_LINK_REQUESTED: 'طلب رابط دخول',
    MAGIC_LINK_VERIFIED: 'تحقق من الرابط',
    FILE_UPLOADED: 'رفع ملف',
    FILE_ACCESSED: 'الوصول لملف',
    APPROVAL_DECISION: 'قرار موافقة',
    TICKET_CREATED: 'فتح تذكرة',
    SERVICE_REQUEST_CREATED: 'طلب خدمة جديد',
  }

  const IconMap: Record<string, React.ComponentType<{ className?: string }>> = {
    Building2,
    FolderKanban,
    CheckSquare,
    HeadphonesIcon,
    ScrollText,
  }

  return (
    <motion.div 
      variants={containerVariants} 
      initial="hidden" 
      animate="show" 
      className="space-y-8"
    >
      {/* Header Section */}
      <motion.div variants={itemVariants} className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h2 className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-white to-slate-400 mb-2">مرحباً بك في بوابة الإدارة</h2>
          <p className="text-sm text-slate-400">نظرة عامة على حالة المنصة في الوقت الفعلي بأداء فائق.</p>
        </div>
        <div className="flex gap-3">
          <button className="glass px-4 py-2 rounded-lg text-sm font-medium hover:bg-white/10 transition-colors flex items-center gap-2">
            <Activity className="w-4 h-4 text-emerald-400" />
            حالة النظام
          </button>
        </div>
      </motion.div>

      {/* Metric Cards */}
      <motion.div variants={itemVariants} className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
        {visibleStats.map(stat => {
          const Icon = IconMap[stat.icon] || FolderKanban
          return (
            <Link key={stat.label} href={stat.href} className="block group">
              <motion.div 
                whileHover={{ y: -5, scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                className={`h-full flex flex-col gap-4 p-5 rounded-2xl glass-panel relative overflow-hidden`}
              >
                {/* Decorative background glow */}
                <div className={`absolute -right-6 -top-6 w-24 h-24 rounded-full blur-3xl opacity-20 group-hover:opacity-40 transition-opacity ${stat.color.replace('text-', 'bg-')}`} />
                
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center backdrop-blur-md border shadow-inner ${stat.bg}`}>
                  <Icon className={`w-5 h-5 ${stat.color}`} />
                </div>
                <div>
                  <div className="text-3xl font-black text-white tracking-tight">{stat.value}</div>
                  <div className="text-sm font-medium text-slate-400 mt-1">{stat.label}</div>
                </div>
              </motion.div>
            </Link>
          )
        })}
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Chart Section */}
        <motion.div variants={itemVariants} className="lg:col-span-2 glass-panel rounded-2xl p-6">
          <div className="flex items-center justify-between mb-8">
            <h3 className="text-lg font-bold text-white flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-indigo-400" />
              نشاط المنصة
            </h3>
            <select className="bg-white/5 border border-white/10 rounded-lg px-3 py-1.5 text-sm text-slate-300 outline-none focus:ring-2 focus:ring-indigo-500/50">
              <option>هذا الشهر</option>
              <option>الشهر الماضي</option>
              <option>هذا العام</option>
            </select>
          </div>
          <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={data} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorActive" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#818cf8" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#818cf8" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#ffffff10" vertical={false} />
                <XAxis dataKey="name" stroke="#ffffff50" tick={{fill: '#ffffff50'}} axisLine={false} tickLine={false} />
                <YAxis stroke="#ffffff50" tick={{fill: '#ffffff50'}} axisLine={false} tickLine={false} />
                <Tooltip 
                  contentStyle={{ backgroundColor: 'rgba(0,0,0,0.8)', borderColor: 'rgba(255,255,255,0.1)', borderRadius: '12px', backdropFilter: 'blur(8px)' }}
                  itemStyle={{ color: '#fff' }}
                />
                <Area type="monotone" dataKey="active" stroke="#818cf8" strokeWidth={3} fillOpacity={1} fill="url(#colorActive)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </motion.div>

        {/* Recent Activity */}
        <motion.div variants={itemVariants} className="glass-panel rounded-2xl p-0 overflow-hidden flex flex-col">
          <div className="p-6 border-b border-white/10 flex items-center gap-3 bg-white/5">
            <div className="p-2 bg-indigo-500/20 rounded-lg">
              <Clock className="w-5 h-5 text-indigo-400" />
            </div>
            <h3 className="text-lg font-bold text-white">سجل الأحداث</h3>
          </div>
          
          <div className="flex-1 overflow-y-auto max-h-[300px] p-2 space-y-1">
            {recentEvents.length === 0 ? (
              <div className="p-8 text-center text-sm text-slate-500 flex flex-col items-center justify-center h-full">
                <Activity className="w-8 h-8 mb-3 opacity-20" />
                لا توجد أحداث حديثة
              </div>
            ) : (
              recentEvents.map((event: any, i: number) => (
                <motion.div 
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.05 }}
                  key={event.id} 
                  className="px-4 py-3 flex flex-col gap-1 rounded-xl hover:bg-white/5 transition-colors cursor-default"
                >
                  <div className="flex justify-between items-start">
                    <span className="text-sm text-slate-200 font-semibold">
                      {eventTypeLabel[event.eventType] || event.eventType.replace(/_/g, ' ')}
                    </span>
                    <span className="text-xs text-slate-500 font-mono">
                      {new Date(event.createdAt).toLocaleTimeString('ar-SA', { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>
                  {event.actorUser && (
                    <span className="text-xs text-indigo-400/80">{event.actorUser.name || event.actorUser.email}</span>
                  )}
                </motion.div>
              ))
            )}
          </div>
        </motion.div>
      </div>
    </motion.div>
  )
}
