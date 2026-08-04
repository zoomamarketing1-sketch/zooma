import { requireStaffContext } from '@/modules/auth/application/staff-context'

export default async function Page({ params }: { params: { [key: string]: string } }) {
  const ctx = await requireStaffContext('staff.workspace.read')

  return (
    <div className="p-8">
      <h1 className="text-2xl font-bold mb-4">[conversationId]</h1>
      <p>This is a scaffolded page for src/app/staff/conversations/[conversationId]/page.tsx.</p>
    </div>
  )
}
