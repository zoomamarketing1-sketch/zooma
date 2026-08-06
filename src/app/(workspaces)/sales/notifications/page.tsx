import { requireSalesContext } from '@/modules/auth/application/sales-context'
import { NotificationsCenter } from '../../_components/notifications-center'

export const metadata = {
  title: 'الإشعارات | لوحة المبيعات',
}

export default async function SalesNotificationsPage() {
  await requireSalesContext('sales.workspace.read')

  return (
    <div className="py-6">
      <NotificationsCenter />
    </div>
  )
}
