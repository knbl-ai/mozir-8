import { leads, type Lead, type LeadTouch } from '@/lib/server/mongo';
import { privateBucket, PLAN_MAX_BYTES } from '@/lib/server/storage';
import { sendMail } from '@/lib/server/gmail';
import { teamMail, userMail } from '@/lib/server/lead-emails';
import { appendLeads } from '@/lib/server/sheets';
import { env } from '@/lib/server/env';
import { leadSource } from '@/lib/lead-sources';

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const str = (v: unknown, max: number) => typeof v === 'string' ? v.trim().slice(0, max) : '';
const HOURLY_LIMIT = 5;
const CONFERENCE_HOURLY_LIMIT = 300;  // a stand's devices share one Wi-Fi address
const ROLES = new Set(['developer', 'agent', 'architect', 'investor', 'other']);
const CAMPAIGN_KEYS = new Set(['utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'utm_content', 'utm_id', 'gclid', 'gbraid', 'wbraid', 'fbclid', 'msclkid', 'ttclid', 'li_fat_id']);
// the campaign the browser remembered (lib/attribution.ts): only known keys, short strings
const touch = (v: unknown): LeadTouch | null => {
 if (!v || typeof v !== 'object') return null;
 const t = v as Record<string, unknown>;
 const params: Record<string, string> = {};
 if (t.params && typeof t.params === 'object') for (const [k, val] of Object.entries(t.params as Record<string, unknown>)) if (CAMPAIGN_KEYS.has(k) && str(val, 300)) params[k] = str(val, 300);
 return { params, landingPage: str(t.landingPage, 500), referrer: str(t.referrer, 500), at: str(t.at, 40) };
};
const attributionOf = (v: unknown): Lead['attribution'] => {
 const a = v && typeof v === 'object' ? v as Record<string, unknown> : null;
 const first = touch(a?.first), last = touch(a?.last);
 return first && last ? { first, last } : null;
};

// Step 2 of the demo form: store the lead, then mail the visitor and the team. A mail failure never loses the lead.
export async function POST(request: Request) {
 const body = await request.json().catch(() => null) as Record<string, unknown> | null;
 if (!body) return Response.json({ error: 'body' }, { status: 400 });
 // honeypot (hp_extra, a checkbox bots tick): such a lead is still stored, as status 'suspect', but not mailed or copied to the sheet. Dropping it silently lost real people whose browser filled the trap.
 const trapped = Boolean(body.hp_extra);

 const email = str(body.email, 200).toLowerCase();
 if (!EMAIL.test(email)) return Response.json({ error: 'email' }, { status: 400 });

 const ip = (request.headers.get('x-forwarded-for') || '').split(',')[0].trim() || 'unknown';
 const col = await leads();
 const recent = await col.countDocuments({ ip, createdAt: { $gt: new Date(Date.now() - 3600_000) } });
 if (recent >= (body.source === 'conference' ? CONFERENCE_HOURLY_LIMIT : HOURLY_LIMIT)) return Response.json({ error: 'rate' }, { status: 429 });

 let plan: Lead['plan'] = null;
 const planPath = str(body.planPath, 300);
 if (planPath) {
  if (!planPath.startsWith(`${env.leadsPrefix()}/`) || planPath.includes('..')) return Response.json({ error: 'plan' }, { status: 400 });
  const file = privateBucket().file(planPath);
  const [exists] = await file.exists();
  if (!exists) return Response.json({ error: 'plan' }, { status: 400 });
  const [meta] = await file.getMetadata();
  const size = Number(meta.size);
  if (size > PLAN_MAX_BYTES) { await file.delete().catch(() => {}); return Response.json({ error: 'size' }, { status: 400 }); }
  plan = { path: planPath, filename: str(body.planName, 200) || planPath.split('/').pop()!, contentType: meta.contentType || '', size };
 }

 const lead: Lead = {
  schemaVersion: 1,
  name: str(body.name, 120),
  email,
  phone: str(body.phone, 40),
  title: str(body.title, 120),
  company: str(body.company, 160),
  role: ROLES.has(str(body.role, 20)) ? str(body.role, 20) : '',
  country: str(body.country, 80),
  website: str(body.website_url, 300),
  description: str(body.description, 4000),
  plan,
  newsletter: body.newsletter === true,
  lang: body.lang === 'he' ? 'he' : 'en',
  source: leadSource(body.source),
  status: trapped ? 'suspect' : 'new',
  ip,
  userAgent: str(request.headers.get('user-agent'), 300),
  attribution: attributionOf(body.attribution),
  createdAt: new Date(),
 };
 const { insertedId } = await col.insertOne(lead);
 if (trapped) { console.warn('lead honeypot hit (stored as suspect)', insertedId.toString()); return Response.json({ ok: true }); }

 const planUrl = plan ? (await privateBucket().file(plan.path).getSignedUrl({ version: 'v4', action: 'read', expires: Date.now() + 7 * 24 * 3600 * 1000 }))[0] : null;
 const [user, team, sheet] = await Promise.allSettled([sendMail(userMail(lead)), sendMail(teamMail(lead, env.leadsNotify(), planUrl)), appendLeads([{ lead, id: insertedId.toString() }])]);
 if (sheet.status === 'rejected') console.error('lead sheet failed', insertedId.toString(), String(sheet.reason?.message || sheet.reason));
 if (env.leadsSheet()) await col.updateOne({ _id: insertedId }, { $set: { sheet: sheet.status === 'fulfilled' ? 'ok' : 'failed' } });
 const error = [user, team].filter(r => r.status === 'rejected').map(r => String((r as PromiseRejectedResult).reason?.message || r.reason)).join(' | ');
 if (error) console.error('lead mail failed', insertedId.toString(), error);
 await col.updateOne({ _id: insertedId }, { $set: { emails: {
  user: user.status === 'fulfilled' ? 'sent' : 'failed', team: team.status === 'fulfilled' ? 'sent' : 'failed', ...(error ? { error: error.slice(0, 1000) } : {}), at: new Date(),
 } } });

 return Response.json({ ok: true });
}
