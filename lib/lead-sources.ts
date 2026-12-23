// Which form a lead came from: stored with the lead, shown in the team's mail and in the "Source" column of the leads sheet.
export const LEAD_SOURCES = ['landing', 'conference', 'landmark'] as const;
export type LeadSource = typeof LEAD_SOURCES[number];
export const leadSource = (v: unknown): LeadSource => LEAD_SOURCES.find(s => s === v) ?? 'landing';
