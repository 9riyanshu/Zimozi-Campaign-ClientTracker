// One-time / re-runnable Firestore seed script.
//
// Uses a Google-authenticated OAuth access token (from `gcloud auth print-access-token`,
// run by a project Editor/Owner) to write directly via the Firestore REST API. This
// bypasses Firestore Security Rules the same way the Admin SDK would (rules only govern
// client SDK access), which is required here because Firebase Authentication has not been
// turned on for this project yet, so there is no way to sign in as an app user to seed data.
//
// All documents use deterministic IDs (matching src/data/mockData.ts) and are written with
// PATCH (upsert), so re-running this script is safe: it will not create duplicates, only
// overwrite the same seed records with the same content.
//
// Usage:
//   $env:FIREBASE_ACCESS_TOKEN = (gcloud auth print-access-token --account=you@example.com)
//   npx tsx scripts/seed-firestore.ts

import {
  INITIAL_TEAM_MEMBERS,
  INITIAL_CLIENTS,
  INITIAL_CAMPAIGNS,
  INITIAL_DELIVERABLES,
  INITIAL_ACTIVITIES,
} from '../src/data/mockData';

const PROJECT_ID = process.env.FIREBASE_PROJECT_ID || 'campaign-client-tracker-ac39c';
const TOKEN = process.env.FIREBASE_ACCESS_TOKEN;

if (!TOKEN) {
  console.error('Missing FIREBASE_ACCESS_TOKEN. Run: gcloud auth print-access-token');
  process.exit(1);
}

const BASE_URL = `https://firestore.googleapis.com/v1/projects/${PROJECT_ID}/databases/(default)/documents`;

// Fields that are real Firestore Timestamps in the live app (see src/firebase/firestoreService.ts,
// which writes them via serverTimestamp()). Every other date-like field (dueDate, completedDate,
// approvalDate, submittedDate) is a plain 'YYYY-MM-DD' string throughout the app and must stay that
// way here too, or Firestore's mixed-type ordering would sort seed data inconsistently against
// documents the running app creates later.
const TIMESTAMP_FIELDS = new Set(['createdAt', 'updatedAt']);

function toFirestoreValue(value: unknown, isTimestamp: boolean): any {
  if (value === null || value === undefined) return { nullValue: null };
  if (isTimestamp && typeof value === 'string') {
    return { timestampValue: new Date(value).toISOString() };
  }
  if (typeof value === 'string') return { stringValue: value };
  if (typeof value === 'boolean') return { booleanValue: value };
  if (typeof value === 'number') {
    return Number.isInteger(value) ? { integerValue: String(value) } : { doubleValue: value };
  }
  if (Array.isArray(value)) {
    return { arrayValue: { values: value.map((v) => toFirestoreValue(v, false)) } };
  }
  if (typeof value === 'object') {
    return { mapValue: { fields: toFirestoreFields(value as Record<string, unknown>) } };
  }
  return { stringValue: String(value) };
}

function toFirestoreFields(obj: Record<string, unknown>): Record<string, any> {
  const fields: Record<string, any> = {};
  for (const [key, val] of Object.entries(obj)) {
    if (val === undefined) continue;
    fields[key] = toFirestoreValue(val, TIMESTAMP_FIELDS.has(key));
  }
  return fields;
}

async function upsertDoc(collection: string, id: string, data: Record<string, unknown>): Promise<void> {
  const fields = toFirestoreFields(data);
  const url = `${BASE_URL}/${collection}/${id}`;
  const res = await fetch(url, {
    method: 'PATCH',
    headers: {
      Authorization: `Bearer ${TOKEN}`,
      'x-goog-user-project': PROJECT_ID,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ fields }),
  });
  if (!res.ok) {
    const text = await res.text();
    throw new Error(`Failed to upsert ${collection}/${id}: ${res.status} ${text}`);
  }
  console.log(`  ok  ${collection}/${id}`);
}

async function main() {
  const nowIso = new Date().toISOString();

  console.log(`Seeding project: ${PROJECT_ID}\n`);

  console.log(`Users / team roster (${INITIAL_TEAM_MEMBERS.length}):`);
  for (const member of INITIAL_TEAM_MEMBERS) {
    const { id, ...rest } = member;
    await upsertDoc('users', id, { ...rest, id, createdAt: nowIso });
  }

  console.log(`\nClients (${INITIAL_CLIENTS.length}):`);
  for (const client of INITIAL_CLIENTS) {
    const { id, ...rest } = client;
    await upsertDoc('clients', id, { ...rest, id });
  }

  console.log(`\nCampaigns (${INITIAL_CAMPAIGNS.length}):`);
  for (const campaign of INITIAL_CAMPAIGNS) {
    const { id, ...rest } = campaign;
    await upsertDoc('campaigns', id, { ...rest, id });
  }

  console.log(`\nDeliverables (${INITIAL_DELIVERABLES.length}):`);
  for (const deliverable of INITIAL_DELIVERABLES) {
    const { id, ...rest } = deliverable;
    await upsertDoc('deliverables', id, { ...rest, id });
  }

  console.log(`\nActivities (${INITIAL_ACTIVITIES.length}):`);
  for (const activity of INITIAL_ACTIVITIES) {
    const { id, ...rest } = activity;
    await upsertDoc('activities', id, { ...rest, id, createdAt: nowIso });
  }

  console.log('\nSeed complete.');
}

main().catch((err) => {
  console.error('\nSeed failed:', err.message || err);
  process.exit(1);
});
