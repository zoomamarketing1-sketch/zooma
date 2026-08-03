import { requireStaffContext } from '@/modules/auth/application/staff-context'

export default async function Page() {
  const ctx = await requireStaffContext('delivery.capacity.read')

  return (
    <div className="p-8">
      <h1 className="text-2xl font-bold mb-4">revisions</h1>
      <p>This is a scaffolded page for src/app/admin/delivery/revisions/page.tsx.</p>
    </div>
  )
}
