import { requireAdminContext } from '@/modules/auth/application/admin-context'
import { NextResponse } from 'next/server'

export async function POST(_req: Request) {
  try {
    const context = await requireAdminContext({ requireStepUp: true })
    return NextResponse.json({ success: true, userId: context.userId })
  } catch (error: unknown) {
    // Next.js redirect() throws a special error - propagate it so the framework handles the 307
    const e = error as { digest?: string; message?: string }
    if (e?.digest?.startsWith('NEXT_REDIRECT') || e?.message?.includes('NEXT_REDIRECT')) {
      throw error
    }
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  }
}
