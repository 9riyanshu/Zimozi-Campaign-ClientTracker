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
