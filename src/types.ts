export type WorkStatus = 'Not Started' | 'In Progress' | 'Completed';

export type ApprovalStatus = 
  | 'Not Required' 
  | 'Pending Submission' 
  | 'Pending Review' 
  | 'Changes Requested' 
  | 'Approved';

export type CampaignStatus = 'Not Started' | 'Active' | 'On Hold' | 'Completed';

export type CampaignType = 
  | 'Social Media' 
  | 'SEO' 
  | 'Content' 
  | 'Paid Ads' 
  | 'Brand Campaign' 
  | 'Website Conversion' 
  | 'Product Launch'
  | 'Other';

export type DeliverableType = 
  | 'Blog' 
  | 'Social Media' 
  | 'Creative' 
  | 'Video' 
  | 'Landing Page' 
  | 'Report' 
  | 'SEO' 
  | 'Advertisement' 
  | 'Content'
  | 'Other';

export type Priority = 'Low' | 'Medium' | 'High';

export type DeadlineStatus = 'Overdue' | 'Due Today' | 'Due Soon' | 'Upcoming' | 'Completed';

export interface TeamMember {
  id: string;
  name: string;
  role: string;
  email: string;
  avatar: string;
  initials: string;
}

export interface Client {
  id: string;
  name: string;
  industry: string;
  contactPerson: string;
  email: string;
  phone: string;
  status: 'Active' | 'On Hold' | 'Archived';
  accountManagerId: string;
  notes?: string;
  createdAt: string;
}

export interface Campaign {
  id: string;
  clientId: string;
  name: string;
  type: CampaignType;
  ownerId: string;
  status: CampaignStatus;
  startDate: string;
  endDate: string;
  description?: string;
  budget?: string;
  targetAudience?: string;
  createdAt: string;
}

export interface Deliverable {
  id: string;
  campaignId: string;
  clientId: string;
  name: string;
  type: DeliverableType;
  assignedToId: string;
  dueDate: string; // YYYY-MM-DD
  priority: Priority;
  workStatus: WorkStatus;
  approvalStatus: ApprovalStatus;
  notes?: string;
  clientFeedback?: string;
  submittedDate?: string;
  completedDate?: string;
  approvalDate?: string;
  createdAt: string;
}

export interface Activity {
  id: string;
  deliverableId?: string;
  campaignId?: string;
  clientId?: string;
  timestamp: string; // e.g. "14 Sep 2026, 14:30" or ISO
  displayDate: string; // e.g. "14 Sep"
  text: string;
  actorName: string;
  type: 'status_change' | 'approval_change' | 'comment' | 'created';
}

export interface UserNotificationSettings {
  emailAlerts: boolean;
  deadlineReminders: boolean;
  approvalNotifications: boolean;
  weeklyDigest: boolean;
}

export interface User {
  id: string;
  name: string;
  email: string;
  role: string;
  avatar: string;
  phone?: string;
  department?: string;
  bio?: string;
  timezone?: string;
  location?: string;
  notificationSettings?: UserNotificationSettings;
}

export type ActiveView = 
  | 'dashboard' 
  | 'clients' 
  | 'client-details' 
  | 'campaigns' 
  | 'campaign-details' 
  | 'deliverables' 
  | 'deliverable-details' 
  | 'approvals' 
  | 'team'
  | 'profile-settings';

export interface NavigationState {
  view: ActiveView;
  selectedClientId?: string;
  selectedCampaignId?: string;
  selectedDeliverableId?: string;
  selectedTeamMemberId?: string;
  previousViews: {
    view: ActiveView;
    selectedClientId?: string;
    selectedCampaignId?: string;
    selectedDeliverableId?: string;
  }[];
}
