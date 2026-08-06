export type SafeLeadDTO = {
  id: string
  companyName: string
  contactName: string
  email: string | null
  phone: string | null
  source: string
  status: string
  createdAt: Date
}

export type SafeOpportunityDTO = {
  id: string
  title: string
  status: string
  estimatedValueMinor: number
  currency: string
  probabilityPercent: number
  expectedCloseDate: Date | null
}

export type SafeQuoteDTO = {
  id: string
  quoteNumber: string
  status: string
  currency: string
  validUntil: Date | null
  totalMinor: number
}

export function toSafeLeadDTO(lead: any): SafeLeadDTO {
  return {
    id: lead.id,
    companyName: lead.companyName,
    contactName: lead.contactName,
    email: lead.email,
    phone: lead.phone,
    source: lead.source,
    status: lead.status,
    createdAt: lead.createdAt,
  }
}

export function toSafeOpportunityDTO(opp: any): SafeOpportunityDTO {
  return {
    id: opp.id,
    title: opp.title,
    status: opp.status,
    estimatedValueMinor: opp.estimatedValueMinor,
    currency: opp.currency,
    probabilityPercent: opp.probabilityPercent,
    expectedCloseDate: opp.expectedCloseDate,
  }
}

export function toSafeQuoteDTO(quote: any): SafeQuoteDTO {
  return {
    id: quote.id,
    quoteNumber: quote.quoteNumber,
    status: quote.status,
    currency: quote.currency,
    validUntil: quote.validUntil,
    totalMinor: quote.currentVersion?.totalMinor ?? 0,
  }
}
