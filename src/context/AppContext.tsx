import React, { createContext, useContext, useState, useEffect, useMemo, useRef, ReactNode } from 'react';
import {
  Client,
  Campaign,
  Deliverable,
  TeamMember,
  Activity,
  User,
  ActiveView,
  WorkStatus,
  ApprovalStatus,
  DeadlineStatus
} from '../types';
import {
  AgencyRole,
  RoleConfig,
  getRoleConfig
} from '../utils/permissions';
import {
  signUp,
  logIn,
  logOut,
  watchAuthState,
  updateUserProfileDoc,
  requestPasswordReset,
  changeUserPassword,
  sendVerificationEmail,
  refreshEmailVerified,
  completeEmailVerificationFromUrl
} from '../firebase/authService';
import {
  subscribeClients,
  subscribeCampaigns,
  subscribeDeliverables,
  subscribeActivities,
  subscribeTeamMembers,
  createClient,
  updateClientDoc,
  createCampaign,
  updateCampaignDoc,
  createDeliverable,
  updateDeliverableDoc,
  deleteDeliverableDoc,
  createActivity,
  friendlyFirestoreError
} from '../firebase/firestoreService';

export interface Toast {
  id: string;
  title: string;
  message?: string;
  type: 'success' | 'info' | 'warning' | 'error';
}

interface CampaignProgress {
  percentage: number;
  total: number;
  completed: number;
  inProgress: number;
  pendingApproval: number;
  overdue: number;
}

interface ClientMetrics {
  activeCampaignsCount: number;
  pendingApprovalsCount: number;
  overdueCount: number;
  totalDeliverablesCount: number;
}

interface DashboardMetrics {
  activeClientsCount: number;
  activeCampaignsCount: number;
  pendingApprovalsCount: number;
  overdueCount: number;
  dueThisWeekCount: number;
  changesRequestedCount: number;
}

interface AppContextType {
  // Authentication
  currentUser: User;
  roleConfig: RoleConfig;
  isAuthenticated: boolean;
  needsEmailVerification: boolean;
  authLoading: boolean;
  isDataLoading: boolean;
  authView: 'login' | 'signup' | 'forgot-password';
  setAuthView: (view: 'login' | 'signup' | 'forgot-password') => void;
  login: (email: string, password: string) => Promise<{ success: boolean; error?: string }>;
  signup: (name: string, email: string, role: string, password: string) => Promise<{ success: boolean; error?: string }>;
  requestPasswordReset: (email: string) => Promise<{ success: boolean; error?: string }>;
  resendVerificationEmail: () => Promise<{ success: boolean; error?: string }>;
  checkEmailVerified: (options?: { silent?: boolean }) => Promise<boolean>;
  logout: () => void;
  isViewAllowed: (view: ActiveView) => boolean;

  // Navigation
  currentView: ActiveView;
  selectedClientId?: string;
  selectedCampaignId?: string;
  selectedDeliverableId?: string;
  selectedTeamMemberId?: string;
  navigateTo: (
    view: ActiveView,
    params?: {
      clientId?: string;
      campaignId?: string;
      deliverableId?: string;
      teamMemberId?: string;
    }
  ) => void;
  goBack: () => void;
  canGoBack: boolean;

  // Data Collections
  clients: Client[];
  campaigns: Campaign[];
  deliverables: Deliverable[];
  teamMembers: TeamMember[];
  activities: Activity[];

  // Entity Finders
  getClient: (id?: string) => Client | undefined;
  getCampaign: (id?: string) => Campaign | undefined;
  getDeliverable: (id?: string) => Deliverable | undefined;
  getTeamMember: (id?: string) => TeamMember | undefined;
  getClientCampaigns: (clientId: string) => Campaign[];
  getCampaignDeliverables: (campaignId: string) => Deliverable[];
  getClientDeliverables: (clientId: string) => Deliverable[];

  // Calculations
  calculateCampaignProgress: (campaignId: string) => CampaignProgress;
  calculateClientMetrics: (clientId: string) => ClientMetrics;
  dashboardMetrics: DashboardMetrics;
  getDeliverableDeadlineStatus: (deliverable: Deliverable) => DeadlineStatus;

  // Data Mutation Actions
  updateDeliverableWorkStatus: (id: string, workStatus: WorkStatus) => void;
  updateDeliverableApprovalStatus: (id: string, approvalStatus: ApprovalStatus, clientFeedback?: string) => void;
  addDeliverable: (deliverable: Omit<Deliverable, 'id' | 'createdAt'>) => void;
  updateDeliverable: (id: string, updates: Partial<Deliverable>) => void;
  deleteDeliverable: (id: string) => void;
  addCampaign: (campaign: Omit<Campaign, 'id' | 'createdAt'>) => void;
  updateCampaign: (id: string, updates: Partial<Campaign>) => void;
  addClient: (client: Omit<Client, 'id' | 'createdAt'>) => void;
  updateClient: (id: string, updates: Partial<Client>) => void;
  addActivity: (activity: Omit<Activity, 'id' | 'timestamp' | 'displayDate'>) => void;

  // Toast Notifications
  toasts: Toast[];
  addToast: (title: string, message?: string, type?: 'success' | 'info' | 'warning' | 'error') => void;
  removeToast: (id: string) => void;

  // User Profile Actions
  updateUserProfile: (updates: Partial<User>) => void;
  changePassword: (oldPassword: string, newPassword: string) => Promise<{ success: boolean; error?: string }>;

  // Global Quick Action Modal State
  activeModal: 'add-deliverable' | 'edit-deliverable' | 'add-campaign' | 'add-client' | 'change-approval' | null;
  modalContextData?: any;
  openModal: (modal: 'add-deliverable' | 'edit-deliverable' | 'add-campaign' | 'add-client' | 'change-approval', data?: any) => void;
  closeModal: () => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

const ANONYMOUS_USER: User = {
  id: '',
  name: '',
  email: '',
  role: 'Account Manager',
  avatar: '',
};

export const AppProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  // Authentication State (driven by Firebase Auth)
  const [currentUser, setCurrentUser] = useState<User>(ANONYMOUS_USER);
  const [isEmailVerified, setIsEmailVerified] = useState<boolean>(false);
  const [authLoading, setAuthLoading] = useState<boolean>(true);
  const [authView, setAuthView] = useState<'login' | 'signup' | 'forgot-password'>('login');
  const needsEmailVerification = authLoading ? false : !!currentUser.id && !isEmailVerified;
  const isAuthenticated = authLoading ? false : !!currentUser.id && isEmailVerified;

  const roleConfig = useMemo(() => {
    return getRoleConfig(currentUser.role);
  }, [currentUser.role]);

  // Navigation State
  const [currentView, setCurrentView] = useState<ActiveView>('dashboard');
  const [selectedClientId, setSelectedClientId] = useState<string | undefined>(undefined);
  const [selectedCampaignId, setSelectedCampaignId] = useState<string | undefined>(undefined);
  const [selectedDeliverableId, setSelectedDeliverableId] = useState<string | undefined>(undefined);
  const [selectedTeamMemberId, setSelectedTeamMemberId] = useState<string | undefined>(undefined);
  const [navHistory, setNavHistory] = useState<{
    view: ActiveView;
    clientId?: string;
    campaignId?: string;
    deliverableId?: string;
    teamMemberId?: string;
  }[]>([]);

  // Modal State
  const [activeModal, setActiveModal] = useState<'add-deliverable' | 'edit-deliverable' | 'add-campaign' | 'add-client' | 'change-approval' | null>(null);
  const [modalContextData, setModalContextData] = useState<any>(undefined);

  // Core Data Collections (populated from Firestore in real time)
  const [clients, setClients] = useState<Client[]>([]);
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [deliverables, setDeliverables] = useState<Deliverable[]>([]);
  const [teamMembers, setTeamMembers] = useState<TeamMember[]>([]);
  const [activities, setActivities] = useState<Activity[]>([]);
  const [loadedFlags, setLoadedFlags] = useState({
    clients: false,
    campaigns: false,
    deliverables: false,
    teamMembers: false,
    activities: false,
  });
  const isDataLoading = isAuthenticated && !Object.values(loadedFlags).every(Boolean);

  // Toasts
  const [toasts, setToasts] = useState<Toast[]>([]);

  const addToast = (title: string, message?: string, type: 'success' | 'info' | 'warning' | 'error' = 'success') => {
    const id = 'toast-' + Math.random().toString(36).substr(2, 9);
    setToasts((prev) => [...prev, { id, title, message, type }]);
    setTimeout(() => {
      removeToast(id);
    }, 4500);
  };

  const addToastRef = useRef(addToast);
  addToastRef.current = addToast;

  const removeToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  // Watch Firebase Auth state
  useEffect(() => {
    const unsubscribe = watchAuthState(
      (profile, emailVerified) => {
        if (profile) {
          setCurrentUser({
            id: profile.id,
            name: profile.name,
            email: profile.email,
            role: profile.role,
            avatar: profile.avatar,
            phone: profile.phone,
            department: profile.department,
            bio: profile.bio,
            timezone: profile.timezone,
            location: profile.location,
            notificationSettings: profile.notificationSettings,
          });
          setIsEmailVerified(emailVerified);
        } else {
          setCurrentUser(ANONYMOUS_USER);
          setIsEmailVerified(false);
        }
        setAuthLoading(false);
      },
      (message) => {
        addToastRef.current('Authentication Error', message, 'error');
        setAuthLoading(false);
      }
    );

    completeEmailVerificationFromUrl()
      .then((verifiedFromLink) => {
        if (verifiedFromLink) {
          setIsEmailVerified(true);
          addToastRef.current('Email verified', 'Your agency workspace is ready.', 'success');
        }
      })
      .catch(() => {
        // Invalid/expired links can be retried from the verification screen.
      });

    return unsubscribe;
  }, []);

  // Subscribe to Firestore collections once authenticated; tear down on logout
  useEffect(() => {
    if (!isAuthenticated) {
      setClients([]);
      setCampaigns([]);
      setDeliverables([]);
      setTeamMembers([]);
      setActivities([]);
      setLoadedFlags({ clients: false, campaigns: false, deliverables: false, teamMembers: false, activities: false });
      return;
    }

    const onErr = (message: string) => addToastRef.current('Sync Error', message, 'error');

    const unsubClients = subscribeClients((items) => {
      setClients(items);
      setLoadedFlags((prev) => ({ ...prev, clients: true }));
    }, onErr);

    const unsubCampaigns = subscribeCampaigns((items) => {
      setCampaigns(items);
      setLoadedFlags((prev) => ({ ...prev, campaigns: true }));
    }, onErr);

    const unsubDeliverables = subscribeDeliverables((items) => {
      setDeliverables(items);
      setLoadedFlags((prev) => ({ ...prev, deliverables: true }));
    }, onErr);

    const unsubTeamMembers = subscribeTeamMembers((items) => {
      setTeamMembers(items);
      setLoadedFlags((prev) => ({ ...prev, teamMembers: true }));
    }, onErr);

    const unsubActivities = subscribeActivities((items) => {
      setActivities(items);
      setLoadedFlags((prev) => ({ ...prev, activities: true }));
    }, onErr);

    return () => {
      unsubClients();
      unsubCampaigns();
      unsubDeliverables();
      unsubTeamMembers();
      unsubActivities();
    };
  }, [isAuthenticated]);

  // Check if a view is allowed by the active role
  const isViewAllowed = (view: ActiveView): boolean => {
    return roleConfig.allowedViews.includes(view);
  };

  // --- Auth Actions ---
  const login = async (email: string, password: string) => {
    if (!email || !email.trim()) {
      const error = 'Please enter your email address.';
      addToast('Sign In Failed', error, 'error');
      return { success: false, error };
    }
    if (!password) {
      const error = 'Please enter your password.';
      addToast('Sign In Failed', error, 'error');
      return { success: false, error };
    }

    const res = await logIn(email, password);
    if (res.success && res.emailVerified === false) {
      setAuthView('login');
      addToast('Verify your email', 'Open the verification link we sent, then return here to enter the workspace.', 'info');
    } else if (res.success) {
      setAuthView('login');
      setCurrentView('dashboard');
      addToast('Welcome back!', 'You have been signed in.', 'success');
    } else {
      addToast('Sign In Failed', res.error, 'error');
    }
    return res;
  };

  const signup = async (name: string, email: string, role: string, password: string) => {
    if (!name.trim()) {
      const error = 'Please enter your full name.';
      addToast('Registration Failed', error, 'error');
      return { success: false, error };
    }

    const res = await signUp(name, email, (role as AgencyRole) || 'Account Manager', password);
    if (res.success) {
      addToast('Verify your email', `We sent a verification link to ${email}.`, 'info');
    } else {
      addToast('Registration Failed', res.error, 'error');
    }
    return res;
  };

  const handleRequestPasswordReset = async (email: string) => {
    const res = await requestPasswordReset(email);
    if (res.success) {
      addToast('Reset Link Sent', `Check ${email} for a secure password reset link.`, 'success');
    } else {
      addToast('Reset Failed', res.error, 'error');
    }
    return res;
  };

  const logout = () => {
    logOut();
    setIsEmailVerified(false);
    setAuthView('login');
    setCurrentView('dashboard');
    addToast('Signed out', 'You have been logged out of your account.', 'info');
  };

  const resendVerificationEmail = async () => {
    const res = await sendVerificationEmail();
    if (res.success) {
      addToast('Email sent', 'Check your inbox for a new verification link.', 'success');
    } else {
      addToast('Could not resend', res.error, 'error');
    }
    return res;
  };

  const checkEmailVerified = async (options?: { silent?: boolean }) => {
    try {
      const verified = await refreshEmailVerified();
      setIsEmailVerified(verified);
      if (verified && !options?.silent) {
        addToast('Email verified', 'Your agency workspace is ready.', 'success');
      }
      return verified;
    } catch (err: any) {
      if (!options?.silent) {
        addToast('Verification check failed', err?.message || 'Please try again.', 'error');
      }
      return false;
    }
  };

  const updateUserProfile = (updates: Partial<User>) => {
    if (!currentUser.id) return;
    setCurrentUser((prev) => ({ ...prev, ...updates }));
    updateUserProfileDoc(currentUser.id, updates)
      .then(() => addToast('Profile Updated', 'Your profile settings have been saved successfully.', 'success'))
      .catch((err) => addToast('Update Failed', friendlyFirestoreError(err), 'error'));
  };

  const changePassword = async (oldPassword: string, newPassword: string) => {
    if (!newPassword || newPassword.length < 6) {
      const error = 'New password must be at least 6 characters long.';
      addToast('Password Error', error, 'error');
      return { success: false, error };
    }

    const res = await changeUserPassword(oldPassword, newPassword);
    if (res.success) {
      addToast('Password Changed', 'Your account security credentials have been updated.', 'success');
    } else {
      addToast('Password Error', res.error, 'error');
    }
    return res;
  };

  // Navigation Logic with Role Permission Guarding
  const navigateTo = (
    view: ActiveView,
    params?: {
      clientId?: string;
      campaignId?: string;
      deliverableId?: string;
      teamMemberId?: string;
    }
  ) => {
    if (!roleConfig.allowedViews.includes(view)) {
      addToast(
        'Access Restricted',
        `Your current role (${currentUser.role}) does not have permission to access ${view}.`,
        'warning'
      );
      return;
    }

    setNavHistory((prev) => [
      ...prev,
      {
        view: currentView,
        clientId: selectedClientId,
        campaignId: selectedCampaignId,
        deliverableId: selectedDeliverableId,
        teamMemberId: selectedTeamMemberId,
      },
    ]);

    setCurrentView(view);
    if (params?.clientId !== undefined) setSelectedClientId(params.clientId);
    if (params?.campaignId !== undefined) setSelectedCampaignId(params.campaignId);
    if (params?.deliverableId !== undefined) setSelectedDeliverableId(params.deliverableId);
    if (params?.teamMemberId !== undefined) setSelectedTeamMemberId(params.teamMemberId);

    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const goBack = () => {
    if (navHistory.length === 0) {
      setCurrentView('dashboard');
      return;
    }

    const previous = navHistory[navHistory.length - 1];
    setNavHistory((prev) => prev.slice(0, -1));

    setCurrentView(previous.view);
    setSelectedClientId(previous.clientId);
    setSelectedCampaignId(previous.campaignId);
    setSelectedDeliverableId(previous.deliverableId);
    setSelectedTeamMemberId(previous.teamMemberId);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Finders
  const getClient = (id?: string) => clients.find((c) => c.id === id);
  const getCampaign = (id?: string) => campaigns.find((c) => c.id === id);
  const getDeliverable = (id?: string) => deliverables.find((d) => d.id === id);
  const getTeamMember = (id?: string) => teamMembers.find((t) => t.id === id);

  const getClientCampaigns = (clientId: string) =>
    campaigns.filter((c) => c.clientId === clientId);

  const getCampaignDeliverables = (campaignId: string) =>
    deliverables.filter((d) => d.campaignId === campaignId);

  const getClientDeliverables = (clientId: string) =>
    deliverables.filter((d) => d.clientId === clientId);

  // Deadline Status Evaluator (uses the real current date now that data is live)
  const getDeliverableDeadlineStatus = (deliverable: Deliverable): DeadlineStatus => {
    if (deliverable.workStatus === 'Completed') {
      return 'Completed';
    }

    const due = new Date(deliverable.dueDate).getTime();
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const diffDays = Math.ceil((due - today.getTime()) / (1000 * 60 * 60 * 24));

    if (diffDays < 0) return 'Overdue';
    if (diffDays === 0) return 'Due Today';
    if (diffDays <= 2) return 'Due Soon';
    return 'Upcoming';
  };

  // Campaign Progress Calculator
  const calculateCampaignProgress = (campaignId: string): CampaignProgress => {
    const campaignItems = deliverables.filter((d) => d.campaignId === campaignId);
    const total = campaignItems.length;

    if (total === 0) {
      return { percentage: 0, total: 0, completed: 0, inProgress: 0, pendingApproval: 0, overdue: 0 };
    }

    const completed = campaignItems.filter((d) => d.workStatus === 'Completed').length;
    const inProgress = campaignItems.filter((d) => d.workStatus === 'In Progress').length;
    const pendingApproval = campaignItems.filter((d) => d.approvalStatus === 'Pending Review').length;

    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const overdue = campaignItems.filter((d) => {
      if (d.workStatus === 'Completed') return false;
      return new Date(d.dueDate) < today;
    }).length;

    const percentage = Math.round((completed / total) * 100);

    return {
      percentage,
      total,
      completed,
      inProgress,
      pendingApproval,
      overdue,
    };
  };

  // Client Metrics Calculator
  const calculateClientMetrics = (clientId: string): ClientMetrics => {
    const clientCamps = campaigns.filter((c) => c.clientId === clientId && c.status === 'Active');
    const clientDelivs = deliverables.filter((d) => d.clientId === clientId);

    const pendingApprovalsCount = clientDelivs.filter((d) => d.approvalStatus === 'Pending Review').length;
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const overdueCount = clientDelivs.filter((d) => {
      if (d.workStatus === 'Completed') return false;
      return new Date(d.dueDate) < today;
    }).length;

    return {
      activeCampaignsCount: clientCamps.length,
      pendingApprovalsCount,
      overdueCount,
      totalDeliverablesCount: clientDelivs.length,
    };
  };

  // Dashboard Aggregated Metrics
  const dashboardMetrics: DashboardMetrics = useMemo(() => {
    const activeClientsCount = clients.filter((c) => c.status === 'Active').length;
    const activeCampaignsCount = campaigns.filter((c) => c.status === 'Active').length;
    const pendingApprovalsCount = deliverables.filter((d) => d.approvalStatus === 'Pending Review').length;

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const overdueCount = deliverables.filter((d) => {
      if (d.workStatus === 'Completed') return false;
      return new Date(d.dueDate) < today;
    }).length;

    const dueThisWeekCount = deliverables.filter((d) => {
      if (d.workStatus === 'Completed') return false;
      const due = new Date(d.dueDate).getTime();
      const diffDays = Math.ceil((due - today.getTime()) / (1000 * 60 * 60 * 24));
      return diffDays >= 0 && diffDays <= 7;
    }).length;

    const changesRequestedCount = deliverables.filter((d) => d.approvalStatus === 'Changes Requested').length;

    return {
      activeClientsCount,
      activeCampaignsCount,
      pendingApprovalsCount,
      overdueCount,
      dueThisWeekCount,
      changesRequestedCount,
    };
  }, [clients, campaigns, deliverables]);

  // Activity Logger
  const addActivity = (activity: Omit<Activity, 'id' | 'timestamp' | 'displayDate'>) => {
    const now = new Date();
    const day = now.getDate();
    const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const displayDate = `${day} ${monthNames[now.getMonth()]}`;
    const timestamp = `${displayDate} ${now.getFullYear()}, ${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}`;

    createActivity({
      ...activity,
      displayDate,
      timestamp,
    }).catch((err) => addToast('Sync Error', friendlyFirestoreError(err), 'error'));
  };

  // --- Data Mutations (Firestore-backed) ---
  const updateDeliverableWorkStatus = (id: string, workStatus: WorkStatus) => {
    const target = deliverables.find((d) => d.id === id);
    if (!target) return;

    const updates: Partial<Deliverable> = {
      workStatus,
      completedDate: workStatus === 'Completed' ? new Date().toISOString().slice(0, 10) : target.completedDate,
    };

    updateDeliverableDoc(id, updates)
      .then(() => {
        addActivity({
          deliverableId: id,
          campaignId: target.campaignId,
          clientId: target.clientId,
          text: `Work status for "${target.name}" changed to ${workStatus}`,
          actorName: currentUser.name,
          type: 'status_change',
        });
        addToast('Status Updated', `Deliverable work status marked as "${workStatus}".`, 'success');
      })
      .catch((err) => addToast('Update Failed', friendlyFirestoreError(err), 'error'));
  };

  const updateDeliverableApprovalStatus = (id: string, approvalStatus: ApprovalStatus, clientFeedback?: string) => {
    const target = deliverables.find((d) => d.id === id);
    if (!target) return;

    const today = new Date().toISOString().slice(0, 10);
    const updates: Partial<Deliverable> = {
      approvalStatus,
      clientFeedback: clientFeedback !== undefined ? clientFeedback : target.clientFeedback,
      approvalDate: approvalStatus === 'Approved' ? today : target.approvalDate,
      submittedDate: (approvalStatus === 'Pending Review' && !target.submittedDate) ? today : target.submittedDate,
    };

    updateDeliverableDoc(id, updates)
      .then(() => {
        const client = clients.find((c) => c.id === target.clientId);
        const clientName = client ? client.name : 'Client';

        let messageText = `Approval status for "${target.name}" updated to ${approvalStatus}`;
        if (approvalStatus === 'Approved') {
          messageText = `Deliverable "${target.name}" approved by ${clientName}`;
        } else if (approvalStatus === 'Changes Requested') {
          messageText = `${clientName} requested revisions for "${target.name}"`;
        } else if (approvalStatus === 'Pending Review') {
          messageText = `"${target.name}" submitted to ${clientName} for client review`;
        }

        addActivity({
          deliverableId: id,
          campaignId: target.campaignId,
          clientId: target.clientId,
          text: messageText,
          actorName: approvalStatus === 'Approved' ? (client?.contactPerson || 'Client') : currentUser.name,
          type: 'approval_change',
        });

        addToast('Approval Status Updated', `Deliverable approval status set to "${approvalStatus}".`, 'success');
      })
      .catch((err) => addToast('Update Failed', friendlyFirestoreError(err), 'error'));
  };

  const addDeliverable = (deliverableData: Omit<Deliverable, 'id' | 'createdAt'>) => {
    createDeliverable(deliverableData)
      .then((newId) => {
        addActivity({
          deliverableId: newId,
          campaignId: deliverableData.campaignId,
          clientId: deliverableData.clientId,
          text: `Created new deliverable "${deliverableData.name}"`,
          actorName: currentUser.name,
          type: 'created',
        });
        addToast('Deliverable Created', `"${deliverableData.name}" added to campaign.`, 'success');
      })
      .catch((err) => addToast('Create Failed', friendlyFirestoreError(err), 'error'));
  };

  const updateDeliverable = (id: string, updates: Partial<Deliverable>) => {
    const target = deliverables.find((d) => d.id === id);
    updateDeliverableDoc(id, updates)
      .then(() => {
        if (target) {
          addActivity({
            deliverableId: id,
            campaignId: updates.campaignId || target.campaignId,
            clientId: updates.clientId || target.clientId,
            text: `Updated details for deliverable "${updates.name || target.name}"`,
            actorName: currentUser.name,
            type: 'status_change',
          });
        }
        addToast('Changes Saved', 'Deliverable information updated successfully.', 'success');
      })
      .catch((err) => addToast('Update Failed', friendlyFirestoreError(err), 'error'));
  };

  const deleteDeliverable = (id: string) => {
    const target = deliverables.find((d) => d.id === id);
    deleteDeliverableDoc(id)
      .then(() => {
        if (target) addToast('Deliverable Deleted', `"${target.name}" was removed.`, 'info');
      })
      .catch((err) => addToast('Delete Failed', friendlyFirestoreError(err), 'error'));
  };

  const addCampaign = (campaignData: Omit<Campaign, 'id' | 'createdAt'>) => {
    createCampaign(campaignData)
      .then((newId) => {
        addActivity({
          campaignId: newId,
          clientId: campaignData.clientId,
          text: `Created new campaign "${campaignData.name}"`,
          actorName: currentUser.name,
          type: 'created',
        });
        addToast('Campaign Created', `"${campaignData.name}" created successfully.`, 'success');
      })
      .catch((err) => addToast('Create Failed', friendlyFirestoreError(err), 'error'));
  };

  const updateCampaign = (id: string, updates: Partial<Campaign>) => {
    updateCampaignDoc(id, updates)
      .then(() => addToast('Campaign Updated', 'Campaign details saved successfully.', 'success'))
      .catch((err) => addToast('Update Failed', friendlyFirestoreError(err), 'error'));
  };

  const addClient = (clientData: Omit<Client, 'id' | 'createdAt'>) => {
    createClient(clientData)
      .then(() => addToast('Client Added', `"${clientData.name}" added to client portfolio.`, 'success'))
      .catch((err) => addToast('Create Failed', friendlyFirestoreError(err), 'error'));
  };

  const updateClient = (id: string, updates: Partial<Client>) => {
    updateClientDoc(id, updates)
      .then(() => addToast('Client Updated', 'Client profile updated successfully.', 'success'))
      .catch((err) => addToast('Update Failed', friendlyFirestoreError(err), 'error'));
  };

  const openModal = (modal: 'add-deliverable' | 'edit-deliverable' | 'add-campaign' | 'add-client' | 'change-approval', data?: any) => {
    setActiveModal(modal);
    setModalContextData(data);
  };

  const closeModal = () => {
    setActiveModal(null);
    setModalContextData(undefined);
  };

  return (
    <AppContext.Provider
      value={{
        currentUser,
        roleConfig,
        isAuthenticated,
        needsEmailVerification,
        authLoading,
        isDataLoading,
        authView,
        setAuthView,
        login,
        signup,
        requestPasswordReset: handleRequestPasswordReset,
        resendVerificationEmail,
        checkEmailVerified,
        logout,
        isViewAllowed,
        currentView,
        selectedClientId,
        selectedCampaignId,
        selectedDeliverableId,
        selectedTeamMemberId,
        navigateTo,
        goBack,
        canGoBack: navHistory.length > 0,
        clients,
        campaigns,
        deliverables,
        teamMembers,
        activities,
        getClient,
        getCampaign,
        getDeliverable,
        getTeamMember,
        getClientCampaigns,
        getCampaignDeliverables,
        getClientDeliverables,
        calculateCampaignProgress,
        calculateClientMetrics,
        dashboardMetrics,
        getDeliverableDeadlineStatus,
        updateDeliverableWorkStatus,
        updateDeliverableApprovalStatus,
        addDeliverable,
        updateDeliverable,
        deleteDeliverable,
        addCampaign,
        updateCampaign,
        addClient,
        updateClient,
        addActivity,
        toasts,
        addToast,
        removeToast,
        updateUserProfile,
        changePassword,
        activeModal,
        modalContextData,
        openModal,
        closeModal,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};
