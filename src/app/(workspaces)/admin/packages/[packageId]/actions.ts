"use server"

import { PackageService, PackagePriceInput, PackageLimitInput } from "@/modules/billing/application/package-service"
import { revalidatePath } from "next/cache"

export async function createDraftVersionAction(
  packageId: string,
  details: { publicDescription: string; internalNotes: string },
  prices: PackagePriceInput[],
  limits: PackageLimitInput[]
) {
  "use server"
  await PackageService.createPackageVersion(packageId, details, prices, limits)
  revalidatePath(`/admin/packages/${packageId}`)
}

export async function updateDraftVersionAction(
  versionId: string,
  packageId: string,
  details: { publicDescription: string; internalNotes: string },
  prices: PackagePriceInput[],
  limits: PackageLimitInput[]
) {
  "use server"
  await PackageService.updateDraftPackageVersion(versionId, details, prices, limits)
  revalidatePath(`/admin/packages/${packageId}`)
}

export async function publishVersionAction(packageId: string, versionId: string, actorId: string) {
  "use server"
  await PackageService.publishPackageVersion(packageId, versionId, actorId)
  revalidatePath(`/admin/packages/${packageId}`)
  revalidatePath("/admin/packages")
}

export async function archivePackageAction(packageId: string, actorId: string) {
  "use server"
  await PackageService.archivePackage(packageId, actorId)
  revalidatePath(`/admin/packages/${packageId}`)
  revalidatePath("/admin/packages")
}
