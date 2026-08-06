import { requireStaffContext } from '@/modules/auth/application/staff-context'
import { NotificationsCenter } from '../../_components/notifications-center'

export const metadata = {
  title: 'الإشعارات | لوحة الموظفين',
}

export default async function StaffNotificationsPage() {
  await requireStaffContext('staff.workspace.read')

  return (
    <div className="py-6">
      <NotificationsCenter />
    </div>
  )
}
