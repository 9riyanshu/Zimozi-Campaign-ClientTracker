import { ActiveView, DeliverableType, User } from '../types';

export type AgencyRole = 
  | 'Account Manager'
  | 'Creative Director'
  | 'Content Specialist'
  | 'Designer'
  | 'Performance Marketer'
  | 'SEO Specialist'
  | 'Video Specialist'
  | 'Client Partner';

export interface RoleConfig {
  role: AgencyRole;
  title: string;
  portalName: string;
  description: string;
  badgeColor: string;
  badgeBg: string;
  badgeBorder: string;
  allowedViews: ActiveView[];
  canManageClients: boolean;
  canManageCampaigns: boolean;
  canCreateDeliverables: boolean;
  canEditDeliverableDetails: boolean;
  canDeleteDeliverables: boolean;
  canSubmitApproval: boolean;
  canClientSignOff: boolean;
  canManageTeam: boolean;
  primaryDeliverableTypes: DeliverableType[] | 'all';
}

export const ROLE_CONFIGS: Record<AgencyRole, RoleConfig> = {
  'Account Manager': {
    role: 'Account Manager',
    title: 'Account Manager',
    portalName: 'Account Management Portal',
    description: 'Full client portfolio oversight, campaign management, approval handoffs, and deliverable governance.',
    badgeColor: 'text-[#118C76]',
    badgeBg: 'bg-[#16B296]/10',
    badgeBorder: 'border-[#16B296]/30',
    allowedViews: ['dashboard', 'clients', 'client-details', 'campaigns', 'campaign-details', 'deliverables', 'deliverable-details', 'approvals', 'team', 'profile-settings'],
    canManageClients: true,
    canManageCampaigns: true,
    canCreateDeliverables: true,
    canEditDeliverableDetails: true,
    canDeleteDeliverables: true,
    canSubmitApproval: true,
    canClientSignOff: true,
    canManageTeam: true,
    primaryDeliverableTypes: 'all',
  },
  'Creative Director': {
    role: 'Creative Director',
    title: 'Creative Director',
    portalName: 'Creative Direction Hub',
    description: 'Brand aesthetic governance, creative reviews, art direction, and client approval sign-off.',
    badgeColor: 'text-purple-600',
    badgeBg: 'bg-purple-50',
    badgeBorder: 'border-purple-200',
    allowedViews: ['dashboard', 'clients', 'client-details', 'campaigns', 'campaign-details', 'deliverables', 'deliverable-details', 'approvals', 'team', 'profile-settings'],
    canManageClients: false,
    canManageCampaigns: true,
    canCreateDeliverables: true,
    canEditDeliverableDetails: true,
    canDeleteDeliverables: false,
    canSubmitApproval: true,
    canClientSignOff: true,
    canManageTeam: true,
    primaryDeliverableTypes: ['Creative', 'Video', 'Social Media', 'Landing Page'],
  },
  'Content Specialist': {
    role: 'Content Specialist',
    title: 'Content Specialist',
    portalName: 'Content & Copywriting Portal',
    description: 'Editorial calendar execution, article drafting, social copy, and content deliverable delivery.',
    badgeColor: 'text-blue-600',
    badgeBg: 'bg-blue-50',
    badgeBorder: 'border-blue-200',
    allowedViews: ['dashboard', 'campaigns', 'campaign-details', 'deliverables', 'deliverable-details', 'approvals', 'profile-settings'],
    canManageClients: false,
    canManageCampaigns: false,
    canCreateDeliverables: true,
    canEditDeliverableDetails: false,
    canDeleteDeliverables: false,
    canSubmitApproval: true,
    canClientSignOff: false,
    canManageTeam: false,
    primaryDeliverableTypes: ['Blog', 'Content', 'Social Media'],
  },
  'Designer': {
    role: 'Designer',
    title: 'Designer',
    portalName: 'Design & Visual Studio',
    description: 'Visual asset production, branding kits, landing page graphics, and interactive prototypes.',
    badgeColor: 'text-amber-600',
    badgeBg: 'bg-amber-50',
    badgeBorder: 'border-amber-200',
    allowedViews: ['dashboard', 'campaigns', 'campaign-details', 'deliverables', 'deliverable-details', 'approvals', 'profile-settings'],
    canManageClients: false,
    canManageCampaigns: false,
    canCreateDeliverables: true,
    canEditDeliverableDetails: false,
    canDeleteDeliverables: false,
    canSubmitApproval: true,
    canClientSignOff: false,
    canManageTeam: false,
    primaryDeliverableTypes: ['Creative', 'Landing Page', 'Social Media'],
  },
  'Performance Marketer': {
    role: 'Performance Marketer',
    title: 'Performance Marketer',
    portalName: 'Performance & Paid Ads Portal',
    description: 'Paid ad campaigns, conversion tracking, analytics reporting, and ROAS deliverable execution.',
    badgeColor: 'text-emerald-600',
    badgeBg: 'bg-emerald-50',
    badgeBorder: 'border-emerald-200',
    allowedViews: ['dashboard', 'clients', 'client-details', 'campaigns', 'campaign-details', 'deliverables', 'deliverable-details', 'approvals', 'profile-settings'],
    canManageClients: false,
    canManageCampaigns: true,
    canCreateDeliverables: true,
    canEditDeliverableDetails: true,
    canDeleteDeliverables: false,
    canSubmitApproval: true,
    canClientSignOff: false,
    canManageTeam: false,
    primaryDeliverableTypes: ['Advertisement', 'Report', 'Landing Page'],
  },
  'SEO Specialist': {
    role: 'SEO Specialist',
    title: 'SEO Specialist',
    portalName: 'SEO & Search Strategy Portal',
    description: 'Keyword research, technical on-page audits, backlink deliverables, and search ranking reports.',
    badgeColor: 'text-cyan-600',
    badgeBg: 'bg-cyan-50',
    badgeBorder: 'border-cyan-200',
    allowedViews: ['dashboard', 'campaigns', 'campaign-details', 'deliverables', 'deliverable-details', 'approvals', 'profile-settings'],
    canManageClients: false,
    canManageCampaigns: false,
    canCreateDeliverables: true,
    canEditDeliverableDetails: false,
    canDeleteDeliverables: false,
    canSubmitApproval: true,
    canClientSignOff: false,
    canManageTeam: false,
    primaryDeliverableTypes: ['SEO', 'Report', 'Blog'],
  },
  'Video Specialist': {
    role: 'Video Specialist',
    title: 'Video Specialist',
    portalName: 'Video Production Studio',
    description: 'Video storytelling, motion design, social reels, editing workflows, and video sign-offs.',
    badgeColor: 'text-rose-600',
    badgeBg: 'bg-rose-50',
    badgeBorder: 'border-rose-200',
    allowedViews: ['dashboard', 'campaigns', 'campaign-details', 'deliverables', 'deliverable-details', 'approvals', 'profile-settings'],
    canManageClients: false,
    canManageCampaigns: false,
    canCreateDeliverables: true,
    canEditDeliverableDetails: false,
    canDeleteDeliverables: false,
    canSubmitApproval: true,
    canClientSignOff: false,
    canManageTeam: false,
    primaryDeliverableTypes: ['Video', 'Creative', 'Social Media'],
  },
  'Client Partner': {
    role: 'Client Partner',
    title: 'Client Partner',
    portalName: 'Executive Client Partner Portal',
    description: 'Executive relationship management, strategic account health, contracts, and stakeholder sign-offs.',
    badgeColor: 'text-indigo-600',
    badgeBg: 'bg-indigo-50',
    badgeBorder: 'border-indigo-200',
    allowedViews: ['dashboard', 'clients', 'client-details', 'campaigns', 'campaign-details', 'deliverables', 'deliverable-details', 'approvals', 'team', 'profile-settings'],
    canManageClients: true,
    canManageCampaigns: true,
    canCreateDeliverables: false,
    canEditDeliverableDetails: false,
    canDeleteDeliverables: false,
    canSubmitApproval: true,
    canClientSignOff: true,
    canManageTeam: true,
    primaryDeliverableTypes: 'all',
  },
};

export const getRoleConfig = (roleName?: string): RoleConfig => {
  if (roleName && roleName in ROLE_CONFIGS) {
    return ROLE_CONFIGS[roleName as AgencyRole];
  }
  return ROLE_CONFIGS['Account Manager'];
};

export interface StoredAccount {
  id: string;
  name: string;
  email: string;
  role: AgencyRole;
  password?: string;
  avatar: string;
  createdAt: string;
}

export const INITIAL_REGISTERED_ACCOUNTS: StoredAccount[] = [
  {
    id: 'user-sarah',
    name: 'Sarah Lim',
    email: 'sarah@agency.example',
    role: 'Account Manager',
    avatar: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150&auto=format&fit=crop&q=80',
    createdAt: '2026-01-10',
  },
  {
    id: 'user-demo',
    name: 'Sarah Lim',
    email: 'demo@agency.com',
    role: 'Account Manager',
    avatar: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150&auto=format&fit=crop&q=80',
    createdAt: '2026-01-10',
  },
  {
    id: 'user-john',
    name: 'John Tan',
    email: 'john@agency.example',
    role: 'Content Specialist',
    avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
    createdAt: '2026-02-15',
  },
  {
    id: 'user-priya',
    name: 'Priya Shah',
    email: 'priya@agency.example',
    role: 'Designer',
    avatar: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?w=150&auto=format&fit=crop&q=80',
    createdAt: '2026-02-18',
  },
  {
    id: 'user-mike',
    name: 'Mike Chen',
    email: 'mike@agency.example',
    role: 'SEO Specialist',
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80',
    createdAt: '2026-03-01',
  },
  {
    id: 'user-rachel',
    name: 'Rachel Wong',
    email: 'rachel@agency.example',
    role: 'Performance Marketer',
    avatar: 'https://images.unsplash.com/photo-1531746020798-e6953c6e8e04?w=150&auto=format&fit=crop&q=80',
    createdAt: '2026-03-12',
  },
  {
    id: 'user-david',
    name: 'David Lee',
    email: 'david@agency.example',
    role: 'Video Specialist',
    avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&auto=format&fit=crop&q=80',
    createdAt: '2026-04-05',
  },
  {
    id: 'user-marcus',
    name: 'Marcus Vance',
    email: 'marcus@agency.example',
    role: 'Creative Director',
    avatar: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=150&auto=format&fit=crop&q=80',
    createdAt: '2026-01-05',
  },
  {
    id: 'user-elena',
    name: 'Elena Rostova',
    email: 'elena@agency.example',
    role: 'Client Partner',
    avatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150&auto=format&fit=crop&q=80',
    createdAt: '2026-01-08',
  },
];
