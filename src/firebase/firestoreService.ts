import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
} from 'firebase/firestore';
import { db } from './config';
import { Client, Campaign, Deliverable, Activity, TeamMember } from '../types';

// Firestore stores createdAt/updatedAt as server Timestamps; the rest of the app works with
// plain ISO strings (as it always has), so documents are normalized to that shape on the way out.
function toIsoString(value: unknown): string | undefined {
  if (value instanceof Timestamp) return value.toDate().toISOString();
  if (typeof value === 'string') return value;
  return undefined;
}

function normalizeDoc<T>(id: string, data: Record<string, any>): T {
  const normalized: Record<string, any> = { ...data, id };
  if ('createdAt' in normalized) normalized.createdAt = toIsoString(normalized.createdAt) || normalized.createdAt;
  if ('updatedAt' in normalized) normalized.updatedAt = toIsoString(normalized.updatedAt) || normalized.updatedAt;
  return normalized as T;
}

function subscribeCollection<T>(
  collectionName: string,
  onData: (items: T[]) => void,
  onError: (message: string) => void
): () => void {
  const q = query(collection(db, collectionName), orderBy('createdAt', 'desc'));
  return onSnapshot(
    q,
    (snapshot) => {
      const items = snapshot.docs.map((d) => normalizeDoc<T>(d.id, d.data()));
      onData(items);
    },
    (err) => onError(friendlyFirestoreError(err))
  );
}

export function friendlyFirestoreError(err: unknown): string {
  const code = (err as any)?.code || '';
  switch (code) {
    case 'permission-denied':
      return "You don't have permission to perform this action.";
    case 'unavailable':
      return 'Unable to reach the server. Please check your connection and try again.';
    case 'not-found':
      return 'The requested record could not be found.';
    case 'unauthenticated':
      return 'Please sign in again to continue.';
    default:
      return 'Something went wrong while syncing data. Please try again.';
  }
}

// --- Subscriptions (real-time) ---

export const subscribeClients = (onData: (items: Client[]) => void, onError: (m: string) => void) =>
  subscribeCollection<Client>('clients', onData, onError);

export const subscribeCampaigns = (onData: (items: Campaign[]) => void, onError: (m: string) => void) =>
  subscribeCollection<Campaign>('campaigns', onData, onError);

export const subscribeDeliverables = (onData: (items: Deliverable[]) => void, onError: (m: string) => void) =>
  subscribeCollection<Deliverable>('deliverables', onData, onError);

export const subscribeActivities = (onData: (items: Activity[]) => void, onError: (m: string) => void) =>
  subscribeCollection<Activity>('activities', onData, onError);

export const subscribeTeamMembers = (onData: (items: TeamMember[]) => void, onError: (m: string) => void) =>
  subscribeCollection<TeamMember>('users', onData, onError);

// --- Mutations ---

export async function createClient(data: Omit<Client, 'id' | 'createdAt'>): Promise<string> {
  const ref = await addDoc(collection(db, 'clients'), { ...data, createdAt: serverTimestamp() });
  return ref.id;
}

export async function updateClientDoc(id: string, updates: Partial<Client>): Promise<void> {
  await updateDoc(doc(db, 'clients', id), { ...updates, updatedAt: serverTimestamp() });
}

export async function createCampaign(data: Omit<Campaign, 'id' | 'createdAt'>): Promise<string> {
  const ref = await addDoc(collection(db, 'campaigns'), { ...data, createdAt: serverTimestamp() });
  return ref.id;
}

export async function updateCampaignDoc(id: string, updates: Partial<Campaign>): Promise<void> {
  await updateDoc(doc(db, 'campaigns', id), { ...updates, updatedAt: serverTimestamp() });
}

export async function createDeliverable(data: Omit<Deliverable, 'id' | 'createdAt'>): Promise<string> {
  const ref = await addDoc(collection(db, 'deliverables'), { ...data, createdAt: serverTimestamp() });
  return ref.id;
}

export async function updateDeliverableDoc(id: string, updates: Partial<Deliverable>): Promise<void> {
  await updateDoc(doc(db, 'deliverables', id), { ...updates, updatedAt: serverTimestamp() });
}

export async function deleteDeliverableDoc(id: string): Promise<void> {
  await deleteDoc(doc(db, 'deliverables', id));
}

export async function createActivity(data: Omit<Activity, 'id'>): Promise<void> {
  await addDoc(collection(db, 'activities'), { ...data, createdAt: serverTimestamp() });
}
