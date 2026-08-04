import { requireStaffContext } from '@/modules/auth/application/staff-context'

export default async function Page() {
  const ctx = await requireStaffContext('design.workspace.read')

  return (
    <div className="p-8">
      <h1 className="text-2xl font-bold mb-4">review</h1>
      <p>This is a scaffolded page for src/app/staff/design/review/page.tsx.</p>
    </div>
  )
}
