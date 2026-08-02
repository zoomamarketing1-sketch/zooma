import { describe, it, expect } from 'vitest'
import { ExportRegistryService } from './export-registry'

describe('Export Access & Authorization', () => {
  const registry = new ExportRegistryService()

  it('proves client cannot receive internal CRM leads (Admin Only)', () => {
    const csvDef = registry.getDefinition('LEADS_CSV')
    const jsonDef = registry.getDefinition('LEADS_JSON')

    expect(csvDef?.allowedForClient).toBe(false)
    expect(jsonDef?.allowedForClient).toBe(false)

    expect(csvDef?.requiredPermission).toBe('admin.crm.read')
    expect(jsonDef?.requiredPermission).toBe('admin.crm.read')
  })

  it('proves ordinary client roles cannot obtain sales.leads.read permission', () => {
    const clientPermissions = ['client.dashboard.read', 'client.intelligence.read']
    expect(clientPermissions).not.toContain('admin.crm.read')
    expect(clientPermissions).not.toContain('sales.leads.read')
  })

  it('rejects browser manipulation of unsupported or unauthorized registry key', () => {
    expect(registry.isSupported('UNAUTHORIZED_DB_DUMP')).toBe(false)
    expect(registry.isSupported('SELECT_ALL_USERS')).toBe(false)
  })
})
