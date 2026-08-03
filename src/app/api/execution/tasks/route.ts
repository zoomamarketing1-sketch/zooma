import { NextResponse } from 'next/server'
import { TaskService } from '@/modules/execution/application/task-service'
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

  try {
    const task = await TaskService.createTask(tenantId, data.projectId, data)
    return NextResponse.json(task)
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

  try {
    const task = await TaskService.updateStatus(tenantId, data.taskId, data.status, data.expectedVersion)
    return NextResponse.json(task)
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 400 })
  }
}
