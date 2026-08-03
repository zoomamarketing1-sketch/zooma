import { NextResponse } from 'next/server'
import { HandoffService } from '@/modules/execution/application/handoff-service'
import { requireStaffContext } from '@/modules/auth/application/staff-context'

export async function POST(req: Request) {
  let ctx;
  try {
    ctx = await requireStaffContext()
  } catch(e) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const data = await req.json()
  const tenantId = ctx.tenantId
  const userId = ctx.userId

  try {
    const handoff = await HandoffService.requestHandoff(tenantId, userId, data.workType, data.workId, data.toUserId)
    return NextResponse.json(handoff)
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 400 })
  }
}

export async function PUT(req: Request) {
  let ctx;
  try {
    ctx = await requireStaffContext()
  } catch(e) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const data = await req.json()
  const tenantId = ctx.tenantId
  const userId = ctx.userId

  try {
    const handoff = await HandoffService.acceptHandoff(tenantId, data.handoffId, userId, data.expectedVersion)
    return NextResponse.json(handoff)
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 400 })
  }
}
