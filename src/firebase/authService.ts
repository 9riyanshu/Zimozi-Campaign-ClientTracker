import {
  applyActionCode,
  createUserWithEmailAndPassword,
  EmailAuthProvider,
  onAuthStateChanged,
  reauthenticateWithCredential,
  sendEmailVerification,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signOut,
  updatePassword,
  updateProfile,
  type User as FirebaseUser,
} from 'firebase/auth';
import {
  doc,
  getDoc,
  getDocs,
  query,
  collection,
  where,
  limit,
  serverTimestamp,
  setDoc,
} from 'firebase/firestore';
import { auth, db } from './config';
import { AgencyRole } from '../utils/permissions';
import { User } from '../types';

export interface AuthResult {
  success: boolean;
  error?: string;
  emailVerified?: boolean;
}

const DEFAULT_AVATAR =
  'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80';

// Firebase raises terse machine codes (auth/invalid-credential, auth/email-already-in-use, ...).
// Translate the ones users can actually hit here into plain language.
function friendlyAuthError(code: string): string {
  switch (code) {
    case 'auth/invalid-email':
      return 'Please enter a valid email address.';
    case 'auth/user-not-found':
    case 'auth/invalid-credential':
    case 'auth/wrong-password':
      return 'Incorrect email or password.';
    case 'auth/email-already-in-use':
      return 'This email is already registered. Please sign in instead.';
    case 'auth/weak-password':
      return 'Password must be at least 6 characters.';
    case 'auth/too-many-requests':
      return 'Too many attempts. Please wait a moment and try again.';
    case 'auth/missing-email':
      return 'Please enter a valid email address.';
    case 'auth/expired-action-code':
      return 'This verification link has expired. Request a new email and try again.';
    case 'auth/invalid-action-code':
      return 'This verification link is invalid or has already been used.';
    case 'auth/network-request-failed':
      return 'Network error. Please check your connection and try again.';
    case 'auth/operation-not-allowed':
    case 'auth/configuration-not-found':
      return 'Email/password sign-in is not enabled for this project yet. Contact your administrator.';
    default:
      return 'Something went wrong while signing you in. Please try again.';
  }
}

function verificationActionCodeSettings() {
  if (typeof window === 'undefined') return undefined;
  return {
    url: `${window.location.origin}/`,
    handleCodeInApp: false,
  };
}

// If this email matches a seeded/demo team roster member, new signups inherit that
// person's name/avatar/role so the demo team stays recognizable end-to-end.
async function findRosterMatch(email: string): Promise<Partial<User & { role: AgencyRole }> | null> {
  const rosterQuery = query(collection(db, 'users'), where('email', '==', email.toLowerCase()), limit(1));
  const snap = await getDocs(rosterQuery);
  if (snap.empty) return null;
  const data = snap.docs[0].data();
  return {
    name: data.name,
    avatar: data.avatar,
    role: data.role,
  };
}

async function ensureUserProfile(
  firebaseUser: FirebaseUser,
  fallbackName?: string,
  fallbackRole?: AgencyRole
): Promise<User & { role: AgencyRole }> {
  const userRef = doc(db, 'users', firebaseUser.uid);
  const existing = await getDoc(userRef);

  if (existing.exists()) {
    const data = existing.data();
    return {
      id: firebaseUser.uid,
      name: data.name,
      email: data.email,
      role: data.role,
      avatar: data.avatar,
      phone: data.phone,
      department: data.department,
      bio: data.bio,
      timezone: data.timezone,
      location: data.location,
      notificationSettings: data.notificationSettings,
    };
  }

  const email = firebaseUser.email || '';
  const roster = await findRosterMatch(email);

  const name = fallbackName || roster?.name || email.split('@')[0];
  const role: AgencyRole = fallbackRole || (roster?.role as AgencyRole) || 'Account Manager';
  const avatar = roster?.avatar || firebaseUser.photoURL || DEFAULT_AVATAR;

  const newProfile = {
    id: firebaseUser.uid,
    name,
    email,
    role,
    avatar,
    createdAt: serverTimestamp(),
  };

  await setDoc(userRef, newProfile);

  return { id: firebaseUser.uid, name, email, role, avatar };
}

export async function sendVerificationEmail(): Promise<AuthResult> {
  const user = auth.currentUser;
  if (!user) {
    return { success: false, error: 'You must be signed in to verify your email.' };
  }
  try {
    await sendEmailVerification(user, verificationActionCodeSettings());
    return { success: true };
  } catch (err: any) {
    return { success: false, error: friendlyAuthError(err?.code || '') };
  }
}

export async function refreshEmailVerified(): Promise<boolean> {
  if (!auth.currentUser) return false;
  await auth.currentUser.reload();
  await auth.currentUser.getIdToken(true);
  return auth.currentUser.emailVerified;
}

/** Completes Firebase email verification when the app is opened with ?mode=verifyEmail&oobCode=... */
export async function completeEmailVerificationFromUrl(): Promise<boolean> {
  if (typeof window === 'undefined') return false;
  const params = new URLSearchParams(window.location.search);
  const mode = params.get('mode');
  const oobCode = params.get('oobCode');
  if (mode !== 'verifyEmail' || !oobCode) return false;

  await applyActionCode(auth, oobCode);
  if (auth.currentUser) {
    await auth.currentUser.reload();
    await auth.currentUser.getIdToken(true);
  }

  const url = new URL(window.location.href);
  ['mode', 'oobCode', 'apiKey', 'continueUrl', 'lang'].forEach((key) => url.searchParams.delete(key));
  const next = `${url.pathname}${url.search}${url.hash}`;
  window.history.replaceState({}, document.title, next || '/');

  return auth.currentUser?.emailVerified ?? true;
}

export async function signUp(
  name: string,
  email: string,
  role: AgencyRole,
  password: string
): Promise<AuthResult> {
  try {
    const credential = await createUserWithEmailAndPassword(auth, email.trim(), password);
    await updateProfile(credential.user, { displayName: name.trim() });
    await ensureUserProfile(credential.user, name.trim(), role);
    try {
      await sendEmailVerification(credential.user, verificationActionCodeSettings());
    } catch {
      // Account is created; the verification screen can resend the email.
    }
    return { success: true, emailVerified: false };
  } catch (err: any) {
    return { success: false, error: friendlyAuthError(err?.code || '') };
  }
}

export async function logIn(email: string, password: string): Promise<AuthResult> {
  try {
    const credential = await signInWithEmailAndPassword(auth, email.trim(), password);
    await credential.user.reload();
    return { success: true, emailVerified: credential.user.emailVerified };
  } catch (err: any) {
    return { success: false, error: friendlyAuthError(err?.code || '') };
  }
}

export async function logOut(): Promise<void> {
  await signOut(auth);
}

export async function requestPasswordReset(email: string): Promise<AuthResult> {
  try {
    await sendPasswordResetEmail(auth, email.trim());
    return { success: true };
  } catch (err: any) {
    return { success: false, error: friendlyAuthError(err?.code || '') };
  }
}

export async function changeUserPassword(oldPassword: string, newPassword: string): Promise<AuthResult> {
  const user = auth.currentUser;
  if (!user || !user.email) {
    return { success: false, error: 'You must be signed in to change your password.' };
  }
  try {
    const credential = EmailAuthProvider.credential(user.email, oldPassword);
    await reauthenticateWithCredential(user, credential);
    await updatePassword(user, newPassword);
    return { success: true };
  } catch (err: any) {
    return { success: false, error: friendlyAuthError(err?.code || '') };
  }
}

export function watchAuthState(
  onUser: (profile: (User & { role: AgencyRole }) | null, emailVerified: boolean) => void,
  onError: (message: string) => void
): () => void {
  return onAuthStateChanged(
    auth,
    async (firebaseUser) => {
      if (!firebaseUser) {
        onUser(null, false);
        return;
      }
      try {
        const profile = await ensureUserProfile(firebaseUser);
        onUser(profile, firebaseUser.emailVerified);
      } catch (err: any) {
        onError(friendlyAuthError(err?.code || ''));
        onUser(null, false);
      }
    },
    (err: any) => onError(friendlyAuthError(err?.code || ''))
  );
}

export async function updateUserProfileDoc(uid: string, updates: Partial<User>): Promise<void> {
  const userRef = doc(db, 'users', uid);
  await setDoc(userRef, updates, { merge: true });
}
