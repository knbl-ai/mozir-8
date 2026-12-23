import 'server-only';
import { MongoClient, type Db } from 'mongodb';
import { env } from './env';
import type { LeadSource } from '@/lib/lead-sources';

// One client per warm serverless instance.
const g = globalThis as typeof globalThis & { __leadsMongo?: Promise<MongoClient> };

export async function db(): Promise<Db> {
 g.__leadsMongo ??= new MongoClient(env.mongoUri(), { maxPoolSize: 5 }).connect().catch(err => { g.__leadsMongo = undefined; throw err; });
 return (await g.__leadsMongo).db(env.mongoDb());
}

let indexed = false;
export async function leads() {
 const col = (await db()).collection<Lead>('leads');
 if (!indexed) {
  await Promise.all([col.createIndex({ createdAt: -1 }), col.createIndex({ email: 1 }), col.createIndex({ ip: 1, createdAt: -1 })]);
  indexed = true;
 }
 return col;
}

export type Lead = {
 schemaVersion: 1;
 name: string;
 email: string;
 phone: string;
 /** conference fields (RESID-76); absent on older leads */
 title?: string;
 company?: string;
 role?: string;
 country?: string;
 website?: string;
 description: string;
 plan: { path: string; filename: string; contentType: string; size: number } | null;
 /** agreed to receive the newsletter (checkbox on the form, checked by default); absent on older leads */
 newsletter?: boolean;
 lang: 'en' | 'he';
 source: LeadSource;
 status: 'new' | 'suspect';
 ip: string;
 userAgent: string;
 createdAt: Date;
 emails?: { user: 'sent' | 'failed'; team: 'sent' | 'failed'; error?: string; at: Date };
 /** copy of the lead in the Google Sheet (app/api/leads); 'failed' ones are picked up by scripts/sync-leads-sheet.ts */
 sheet?: 'ok' | 'failed';
 /** the ad campaign the visitor came from (UTM tags, click ids), first and latest */
 attribution?: { first: LeadTouch; last: LeadTouch } | null;
};
export type LeadTouch = { params: Record<string, string>; landingPage: string; referrer: string; at: string };
