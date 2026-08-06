import { requireAdminContext } from '@/modules/auth/application/admin-context'
import { NotificationsCenter } from '../../_components/notifications-center'

export const metadata = {
  title: 'الإشعارات | لوحة الإدارة',
}

export default async function AdminNotificationsPage() {
  await requireAdminContext({ permission: 'admin.dashboard.read' })

  return (
    <div className="py-6">
      <NotificationsCenter />
    </div>
  )
}
