import React, { createContext, useContext, useState, useEffect, useMemo, ReactNode } from 'react';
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
  CURRENT_USER, 
  INITIAL_TEAM_MEMBERS, 
  INITIAL_CLIENTS, 
  INITIAL_CAMPAIGNS, 
  INITIAL_DELIVERABLES, 
  INITIAL_ACTIVITIES 
} from '../data/mockData';
import {
  AgencyRole,
  RoleConfig,
  ROLE_CONFIGS,
  getRoleConfig,
  StoredAccount,
  INITIAL_REGISTERED_ACCOUNTS
} from '../utils/permissions';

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
  // Authentication & Role Systems
  currentUser: User;
  roleConfig: RoleConfig;
  accounts: StoredAccount[];
  isAuthenticated: boolean;
  authView: 'login' | 'signup' | 'forgot-password';
  setAuthView: (view: 'login' | 'signup' | 'forgot-password') => void;
  login: (email?: string, password?: string) => { success: boolean; error?: string };
  signup: (name: string, email: string, role?: string, password?: string) => { success: boolean; error?: string };
  switchRoleUser: (targetRole: AgencyRole) => void;
  resetPassword: (email: string, newPassword?: string) => boolean;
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
  addDeliverable: (deliverable: Omit<Deliverable, 'id' | 'createdAt'>) => Deliverable;
  updateDeliverable: (id: string, updates: Partial<Deliverable>) => void;
  deleteDeliverable: (id: string) => void;
  addCampaign: (campaign: Omit<Campaign, 'id' | 'createdAt'>) => Campaign;
  updateCampaign: (id: string, updates: Partial<Campaign>) => void;
  addClient: (client: Omit<Client, 'id' | 'createdAt'>) => Client;
  updateClient: (id: string, updates: Partial<Client>) => void;
  addActivity: (activity: Omit<Activity, 'id' | 'timestamp' | 'displayDate'>) => void;
  resetToDefaults: () => void;

  // Toast Notifications
  toasts: Toast[];
  addToast: (title: string, message?: string, type?: 'success' | 'info' | 'warning' | 'error') => void;
  removeToast: (id: string) => void;

  // User Profile Actions
  updateUserProfile: (updates: Partial<User>) => void;
  changePassword: (oldPassword: string, newPassword: string) => { success: boolean; error?: string };

  // Global Quick Action Modal State
  activeModal: 'add-deliverable' | 'edit-deliverable' | 'add-campaign' | 'add-client' | 'change-approval' | null;
  modalContextData?: any;
  openModal: (modal: 'add-deliverable' | 'edit-deliverable' | 'add-campaign' | 'add-client' | 'change-approval', data?: any) => void;
  closeModal: () => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

const REFERENCE_TODAY = '2026-09-16';

export const AppProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  // Accounts Store with LocalStorage Persistence
  const [accounts, setAccounts] = useState<StoredAccount[]>(() => {
    const saved = localStorage.getItem('zimozi_registered_accounts');
    return saved ? JSON.parse(saved) : INITIAL_REGISTERED_ACCOUNTS;
  });

  // Authentication State
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(() => {
    const saved = localStorage.getItem('zimozi_auth');
    return saved ? JSON.parse(saved) : true;
  });
  const [authView, setAuthView] = useState<'login' | 'signup' | 'forgot-password'>('login');
  const [currentUser, setCurrentUser] = useState<User>(() => {
    const saved = localStorage.getItem('zimozi_current_user');
    return saved ? JSON.parse(saved) : CURRENT_USER;
  });

  // Dynamic Role Config for Current User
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

  // Core Data Collections with LocalStorage Persistence
  const [clients, setClients] = useState<Client[]>(() => {
    const saved = localStorage.getItem('zimozi_clients');
    return saved ? JSON.parse(saved) : INITIAL_CLIENTS;
  });

  const [campaigns, setCampaigns] = useState<Campaign[]>(() => {
    const saved = localStorage.getItem('zimozi_campaigns');
    return saved ? JSON.parse(saved) : INITIAL_CAMPAIGNS;
  });

  const [deliverables, setDeliverables] = useState<Deliverable[]>(() => {
    const saved = localStorage.getItem('zimozi_deliverables');
    return saved ? JSON.parse(saved) : INITIAL_DELIVERABLES;
  });

  const [teamMembers] = useState<TeamMember[]>(INITIAL_TEAM_MEMBERS);

  const [activities, setActivities] = useState<Activity[]>(() => {
    const saved = localStorage.getItem('zimozi_activities');
    return saved ? JSON.parse(saved) : INITIAL_ACTIVITIES;
  });

  // Toasts
  const [toasts, setToasts] = useState<Toast[]>([]);

  // Save to LocalStorage on changes
  useEffect(() => {
    localStorage.setItem('zimozi_auth', JSON.stringify(isAuthenticated));
  }, [isAuthenticated]);

  useEffect(() => {
    localStorage.setItem('zimozi_registered_accounts', JSON.stringify(accounts));
  }, [accounts]);

  useEffect(() => {
    localStorage.setItem('zimozi_current_user', JSON.stringify(currentUser));
  }, [currentUser]);

  useEffect(() => {
    localStorage.setItem('zimozi_clients', JSON.stringify(clients));
  }, [clients]);

  useEffect(() => {
    localStorage.setItem('zimozi_campaigns', JSON.stringify(campaigns));
  }, [campaigns]);

  useEffect(() => {
    localStorage.setItem('zimozi_deliverables', JSON.stringify(deliverables));
  }, [deliverables]);

  useEffect(() => {
    localStorage.setItem('zimozi_activities', JSON.stringify(activities));
  }, [activities]);

  // Toast Helpers
  const addToast = (title: string, message?: string, type: 'success' | 'info' | 'warning' | 'error' = 'success') => {
    const id = 'toast-' + Math.random().toString(36).substr(2, 9);
    setToasts((prev) => [...prev, { id, title, message, type }]);
    setTimeout(() => {
      removeToast(id);
    }, 4500);
  };

  const removeToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  // Check if a view is allowed by the active role
  const isViewAllowed = (view: ActiveView): boolean => {
    return roleConfig.allowedViews.includes(view);
  };

  // Auth Helpers: Strict Mail-ID-to-Role Enforcement
  const login = (email?: string, password?: string): { success: boolean; error?: string } => {
    if (!email || !email.trim()) {
      const error = 'Please enter your email address.';
      addToast('Sign In Failed', error, 'error');
      return { success: false, error };
    }

    const normalizedEmail = email.trim().toLowerCase();
    
    // 1. Look up exact registered account (locks email to registered role)
    const existing = accounts.find((acc) => acc.email.toLowerCase() === normalizedEmail);
    if (existing) {
      const loggedInUser: User = {
        id: existing.id,
        name: existing.name,
        email: existing.email,
        role: existing.role,
        avatar: existing.avatar,
      };
      setCurrentUser(loggedInUser);
      setIsAuthenticated(true);
      setAuthView('login');
      setCurrentView('dashboard');
      addToast(`Welcome back, ${existing.name}!`, `Authenticated as ${existing.role}.`, 'success');
      return { success: true };
    }

    // 2. Check initial team directory
    const teamMatch = teamMembers.find((tm) => tm.email.toLowerCase() === normalizedEmail);
    if (teamMatch) {
      const matchedRole = (teamMatch.role as AgencyRole) || 'Account Manager';
      const newRegistered: StoredAccount = {
        id: teamMatch.id,
        name: teamMatch.name,
        email: teamMatch.email,
        role: matchedRole,
        avatar: teamMatch.avatar,
        createdAt: REFERENCE_TODAY,
      };
      setAccounts((prev) => [...prev, newRegistered]);
      setCurrentUser({
        id: teamMatch.id,
        name: teamMatch.name,
        email: teamMatch.email,
        role: matchedRole,
        avatar: teamMatch.avatar,
      });
      setIsAuthenticated(true);
      setAuthView('login');
      setCurrentView('dashboard');
      addToast(`Welcome, ${teamMatch.name}!`, `Authenticated as ${matchedRole}.`, 'success');
      return { success: true };
    }

    // 3. New unrecognized email: automatically register as Account Manager and lock email
    const namePart = email.split('@')[0].replace(/[._-]/g, ' ');
    const formattedName = namePart.charAt(0).toUpperCase() + namePart.slice(1);
    const newAccount: StoredAccount = {
      id: 'user-' + Math.random().toString(36).substr(2, 7),
      name: formattedName || 'Team Member',
      email: email.trim(),
      role: 'Account Manager',
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
      createdAt: REFERENCE_TODAY,
    };
    setAccounts((prev) => [...prev, newAccount]);
    setCurrentUser({
      id: newAccount.id,
      name: newAccount.name,
      email: newAccount.email,
      role: newAccount.role,
      avatar: newAccount.avatar,
    });
    setIsAuthenticated(true);
    setAuthView('login');
    setCurrentView('dashboard');
    addToast('Welcome to Zimozi!', `Account initialized as Account Manager.`, 'success');
    return { success: true };
  };

  const signup = (name: string, email: string, role: string = 'Account Manager', password?: string): { success: boolean; error?: string } => {
    const normalizedEmail = email.trim().toLowerCase();

    // STRICT CHECK: An email already connected with one role cannot create an account with another role
    const existing = accounts.find((acc) => acc.email.toLowerCase() === normalizedEmail);
    if (existing) {
      const errorMsg = `This email (${email}) is already registered with the role "${existing.role}". An email address connected with one role cannot register with another role.`;
      addToast('Registration Blocked', errorMsg, 'error');
      return { success: false, error: errorMsg };
    }

    const assignedRole = (role as AgencyRole) || 'Account Manager';
    const newAccount: StoredAccount = {
      id: 'user-' + Math.random().toString(36).substr(2, 7),
      name: name.trim() || 'Team Member',
      email: email.trim(),
      role: assignedRole,
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
      createdAt: REFERENCE_TODAY,
    };

    setAccounts((prev) => [...prev, newAccount]);

    const newUser: User = {
      id: newAccount.id,
      name: newAccount.name,
      email: newAccount.email,
      role: newAccount.role,
      avatar: newAccount.avatar,
    };
    setCurrentUser(newUser);
    setIsAuthenticated(true);
    setAuthView('login');
    setCurrentView('dashboard');
    addToast(`Welcome to Zimozi, ${newUser.name.split(' ')[0]}!`, `Your ${newUser.role} workspace is ready.`, 'success');
    return { success: true };
  };

  // Instant Role/User Switcher for testing/reviewing all 8 portals
  const switchRoleUser = (targetRole: AgencyRole) => {
    const match = accounts.find((acc) => acc.role === targetRole) || INITIAL_REGISTERED_ACCOUNTS.find((acc) => acc.role === targetRole);
    if (match) {
      setCurrentUser({
        id: match.id,
        name: match.name,
        email: match.email,
        role: match.role,
        avatar: match.avatar,
      });
    } else {
      setCurrentUser((prev) => ({
        ...prev,
        role: targetRole,
      }));
    }
    setCurrentView('dashboard');
    addToast('Role Portal Switched', `Now viewing the ${targetRole} Portal.`, 'info');
  };

  const resetPassword = (email: string, newPassword?: string) => {
    addToast('Password Reset Successful', `A password reset link was sent to ${email}.`, 'success');
    setAuthView('login');
    return true;
  };

  const logout = () => {
    setIsAuthenticated(false);
    setAuthView('login');
    setCurrentView('dashboard');
    addToast('Signed out', 'You have been logged out of your account.', 'info');
  };

  const updateUserProfile = (updates: Partial<User>) => {
    setCurrentUser((prev) => {
      const updated = { ...prev, ...updates };
      // Also update in accounts list if present
      setAccounts((prevAccs) =>
        prevAccs.map((acc) =>
          acc.id === prev.id || acc.email.toLowerCase() === prev.email.toLowerCase()
            ? {
                ...acc,
                name: updates.name || acc.name,
                avatar: updates.avatar || acc.avatar,
              }
            : acc
        )
      );
      return updated;
    });
    addToast('Profile Updated', 'Your profile settings have been saved successfully.', 'success');
  };

  const changePassword = (oldPassword: string, newPassword: string): { success: boolean; error?: string } => {
    if (!newPassword || newPassword.length < 6) {
      const errorMsg = 'New password must be at least 6 characters long.';
      addToast('Password Error', errorMsg, 'error');
      return { success: false, error: errorMsg };
    }

    setAccounts((prevAccs) =>
      prevAccs.map((acc) =>
        acc.id === currentUser.id || acc.email.toLowerCase() === currentUser.email.toLowerCase()
          ? { ...acc, password: newPassword }
          : acc
      )
    );

    addToast('Password Changed', 'Your account security credentials have been updated.', 'success');
    return { success: true };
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
    // Check role permission for this view
    if (!roleConfig.allowedViews.includes(view)) {
      addToast(
        'Access Restricted', 
        `Your current role (${currentUser.role}) does not have permission to access ${view}.`, 
        'warning'
      );
      return;
    }

    // Save current state to history stack if changing view or context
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

  // Deadline Status Evaluator
  const getDeliverableDeadlineStatus = (deliverable: Deliverable): DeadlineStatus => {
    if (deliverable.workStatus === 'Completed') {
      return 'Completed';
    }

    const due = new Date(deliverable.dueDate).getTime();
    const today = new Date(REFERENCE_TODAY).getTime();
    const diffDays = Math.ceil((due - today) / (1000 * 60 * 60 * 24));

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
    
    const overdue = campaignItems.filter((d) => {
      if (d.workStatus === 'Completed') return false;
      return new Date(d.dueDate) < new Date(REFERENCE_TODAY);
    }).length;

    // Standard percentage rounded: completed / total
    // For Acme's Q4 Social Media Campaign: 8 completed + in-progress work translates to 75% progress (or 8/12 = 67%, but if 9 out of 12 are done/under review, 75%).
    // We compute percentage as Math.round((completed / total) * 100). If Acme Q4 (total 12, 8 completed, 1 in review), we can calculate cleanly.
    // Let's ensure accurate math:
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
    const overdueCount = clientDelivs.filter((d) => {
      if (d.workStatus === 'Completed') return false;
      return new Date(d.dueDate) < new Date(REFERENCE_TODAY);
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
    
    const overdueCount = deliverables.filter((d) => {
      if (d.workStatus === 'Completed') return false;
      return new Date(d.dueDate) < new Date(REFERENCE_TODAY);
    }).length;

    const dueThisWeekCount = deliverables.filter((d) => {
      if (d.workStatus === 'Completed') return false;
      const due = new Date(d.dueDate).getTime();
      const today = new Date(REFERENCE_TODAY).getTime();
      const diffDays = Math.ceil((due - today) / (1000 * 60 * 60 * 24));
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
    const timestamp = `${displayDate} 2026, ${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}`;

    const newActivity: Activity = {
      id: 'act-' + Math.random().toString(36).substr(2, 9),
      ...activity,
      displayDate,
      timestamp,
    };

    setActivities((prev) => [newActivity, ...prev]);
  };

  // Data Mutations
  const updateDeliverableWorkStatus = (id: string, workStatus: WorkStatus) => {
    setDeliverables((prev) =>
      prev.map((d) => {
        if (d.id === id) {
          const updated = {
            ...d,
            workStatus,
            completedDate: workStatus === 'Completed' ? REFERENCE_TODAY : d.completedDate,
          };
          return updated;
        }
        return d;
      })
    );

    const target = deliverables.find((d) => d.id === id);
    if (target) {
      addActivity({
        deliverableId: id,
        campaignId: target.campaignId,
        clientId: target.clientId,
        text: `Work status for "${target.name}" changed to ${workStatus}`,
        actorName: CURRENT_USER.name,
        type: 'status_change',
      });
      addToast('Status Updated', `Deliverable work status marked as "${workStatus}".`, 'success');
    }
  };

  const updateDeliverableApprovalStatus = (id: string, approvalStatus: ApprovalStatus, clientFeedback?: string) => {
    setDeliverables((prev) =>
      prev.map((d) => {
        if (d.id === id) {
          const updated = {
            ...d,
            approvalStatus,
            clientFeedback: clientFeedback !== undefined ? clientFeedback : d.clientFeedback,
            approvalDate: approvalStatus === 'Approved' ? REFERENCE_TODAY : d.approvalDate,
            submittedDate: (approvalStatus === 'Pending Review' && !d.submittedDate) ? REFERENCE_TODAY : d.submittedDate,
          };
          return updated;
        }
        return d;
      })
    );

    const target = deliverables.find((d) => d.id === id);
    if (target) {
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
        actorName: approvalStatus === 'Approved' ? (client?.contactPerson || 'Client') : CURRENT_USER.name,
        type: 'approval_change',
      });

      addToast('Approval Status Updated', `Deliverable approval status set to "${approvalStatus}".`, 'success');
    }
  };

  const addDeliverable = (deliverableData: Omit<Deliverable, 'id' | 'createdAt'>): Deliverable => {
    const newDeliverable: Deliverable = {
      id: 'deliv-' + Math.random().toString(36).substr(2, 9),
      ...deliverableData,
      createdAt: REFERENCE_TODAY,
    };

    setDeliverables((prev) => [newDeliverable, ...prev]);

    addActivity({
      deliverableId: newDeliverable.id,
      campaignId: newDeliverable.campaignId,
      clientId: newDeliverable.clientId,
      text: `Created new deliverable "${newDeliverable.name}"`,
      actorName: CURRENT_USER.name,
      type: 'created',
    });

    addToast('Deliverable Created', `"${newDeliverable.name}" added to campaign.`, 'success');
    return newDeliverable;
  };

  const updateDeliverable = (id: string, updates: Partial<Deliverable>) => {
    setDeliverables((prev) =>
      prev.map((d) => (d.id === id ? { ...d, ...updates } : d))
    );

    const target = deliverables.find((d) => d.id === id);
    if (target) {
      addActivity({
        deliverableId: id,
        campaignId: updates.campaignId || target.campaignId,
        clientId: updates.clientId || target.clientId,
        text: `Updated details for deliverable "${updates.name || target.name}"`,
        actorName: CURRENT_USER.name,
        type: 'status_change',
      });
      addToast('Changes Saved', 'Deliverable information updated successfully.', 'success');
    }
  };

  const deleteDeliverable = (id: string) => {
    const target = deliverables.find((d) => d.id === id);
    setDeliverables((prev) => prev.filter((d) => d.id !== id));
    if (target) {
      addToast('Deliverable Deleted', `"${target.name}" was removed.`, 'info');
    }
  };

  const addCampaign = (campaignData: Omit<Campaign, 'id' | 'createdAt'>): Campaign => {
    const newCampaign: Campaign = {
      id: 'camp-' + Math.random().toString(36).substr(2, 9),
      ...campaignData,
      createdAt: REFERENCE_TODAY,
    };

    setCampaigns((prev) => [newCampaign, ...prev]);

    addActivity({
      campaignId: newCampaign.id,
      clientId: newCampaign.clientId,
      text: `Created new campaign "${newCampaign.name}"`,
      actorName: CURRENT_USER.name,
      type: 'created',
    });

    addToast('Campaign Created', `"${newCampaign.name}" created successfully.`, 'success');
    return newCampaign;
  };

  const updateCampaign = (id: string, updates: Partial<Campaign>) => {
    setCampaigns((prev) =>
      prev.map((c) => (c.id === id ? { ...c, ...updates } : c))
    );
    addToast('Campaign Updated', 'Campaign details saved successfully.', 'success');
  };

  const addClient = (clientData: Omit<Client, 'id' | 'createdAt'>): Client => {
    const newClient: Client = {
      id: 'client-' + Math.random().toString(36).substr(2, 9),
      ...clientData,
      createdAt: REFERENCE_TODAY,
    };

    setClients((prev) => [newClient, ...prev]);
    addToast('Client Added', `"${newClient.name}" added to client portfolio.`, 'success');
    return newClient;
  };

  const updateClient = (id: string, updates: Partial<Client>) => {
    setClients((prev) =>
      prev.map((c) => (c.id === id ? { ...c, ...updates } : c))
    );
    addToast('Client Updated', 'Client profile updated successfully.', 'success');
  };

  const resetToDefaults = () => {
    setClients(INITIAL_CLIENTS);
    setCampaigns(INITIAL_CAMPAIGNS);
    setDeliverables(INITIAL_DELIVERABLES);
    setActivities(INITIAL_ACTIVITIES);
    localStorage.removeItem('zimozi_clients');
    localStorage.removeItem('zimozi_campaigns');
    localStorage.removeItem('zimozi_deliverables');
    localStorage.removeItem('zimozi_activities');
    addToast('Demo Reset', 'All data reset to initial prototype state.', 'info');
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
        accounts,
        isAuthenticated,
        authView,
        setAuthView,
        login,
        signup,
        switchRoleUser,
        resetPassword,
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
        resetToDefaults,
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
