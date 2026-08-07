"use server"

import { invalidateSession } from '@/modules/auth/infrastructure/session'
import { redirect } from 'next/navigation'

export async function logoutAction() {
  await invalidateSession()
  redirect('/')
}
