export type ExportFormat = 'CSV' | 'JSON'

export interface ExportDefinition {
  type: string
  format: ExportFormat
  description: string
  requiredPermission: string
  allowedForClient: boolean
}

export const EXPORT_REGISTRY: Record<string, ExportDefinition> = {
  'LEADS_CSV': {
    type: 'LEADS_CSV',
    format: 'CSV',
    description: 'Export internal CRM leads data to CSV',
    requiredPermission: 'admin.crm.read',
    allowedForClient: false
  },
  'LEADS_JSON': {
    type: 'LEADS_JSON',
    format: 'JSON',
    description: 'Export internal CRM leads data to JSON',
    requiredPermission: 'admin.crm.read',
    allowedForClient: false
  },
  'INTELLIGENCE_CSV': {
    type: 'INTELLIGENCE_CSV',
    format: 'CSV',
    description: 'Export client intelligence summary',
    requiredPermission: 'client.intelligence.read',
    allowedForClient: true
  }
}

export class ExportRegistryService {
  getDefinition(type: string): ExportDefinition | null {
    return EXPORT_REGISTRY[type] || null
  }

  isSupported(type: string): boolean {
    return !!this.getDefinition(type)
  }
}
