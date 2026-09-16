import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { 
  User, 
  Mail, 
  Phone, 
  Building2, 
  Globe, 
  ShieldCheck, 
  Bell, 
  KeyRound, 
  Camera, 
  Check, 
  Sparkles, 
  Clock, 
  Lock, 
  CheckCircle2, 
  AlertCircle,
  Save,
  Laptop,
  Layers,
  FileCheck
} from 'lucide-react';
import { UserNotificationSettings } from '../types';

const PRESET_AVATARS = [
  'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1580489944761-15a19d654956?w=150&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1531746020798-e6953c6e8e04?w=150&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=150&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150&auto=format&fit=crop&q=80',
];

type SettingsTab = 'personal' | 'role' | 'notifications' | 'security';

export const ProfileSettingsView: React.FC = () => {
  const { 
    currentUser, 
    roleConfig, 
    updateUserProfile, 
    changePassword, 
    addToast,
    resetToDefaults
  } = useApp();

  const [activeTab, setActiveTab] = useState<SettingsTab>('personal');

  // Personal Info Form State
  const [name, setName] = useState(currentUser.name);
  const [phone, setPhone] = useState(currentUser.phone || '+65 9123 4567');
  const [department, setDepartment] = useState(currentUser.department || 'Client Services & Operations');
  const [timezone, setTimezone] = useState(currentUser.timezone || 'Asia/Singapore (GMT+8)');
  const [bio, setBio] = useState(currentUser.bio || 'Managing client portfolios, cross-functional campaign velocity, and deliverable sign-offs.');
  const [avatar, setAvatar] = useState(currentUser.avatar);
  const [customAvatarUrl, setCustomAvatarUrl] = useState('');
  const [showAvatarPicker, setShowAvatarPicker] = useState(false);

  // Notification Settings Form State
  const [notifications, setNotifications] = useState<UserNotificationSettings>(() => ({
    emailAlerts: currentUser.notificationSettings?.emailAlerts ?? true,
    deadlineReminders: currentUser.notificationSettings?.deadlineReminders ?? true,
    approvalNotifications: currentUser.notificationSettings?.approvalNotifications ?? true,
    weeklyDigest: currentUser.notificationSettings?.weeklyDigest ?? true,
  }));

  // Security Form State
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [twoFactorEnabled, setTwoFactorEnabled] = useState(true);

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      addToast('Name Required', 'Please provide a valid full name.', 'error');
      return;
    }

    updateUserProfile({
      name: name.trim(),
      phone: phone.trim(),
      department: department.trim(),
      timezone,
      bio: bio.trim(),
      avatar,
      notificationSettings: notifications,
    });
  };

  const handleSaveNotifications = () => {
    updateUserProfile({
      notificationSettings: notifications,
    });
    addToast('Preferences Saved', 'Notification settings updated.', 'success');
  };

  const handleChangePassword = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPassword || newPassword.length < 6) {
      addToast('Password Error', 'Password must be at least 6 characters.', 'error');
      return;
    }
    if (newPassword !== confirmPassword) {
      addToast('Password Mismatch', 'New password and confirmation do not match.', 'error');
      return;
    }

    const res = changePassword(currentPassword, newPassword);
    if (res.success) {
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
    }
  };

  return (
    <div className="space-y-6 pb-12 font-['Montserrat']">
      {/* Top Header Card */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="relative group">
            <img
              src={avatar}
              alt={name}
              className="w-16 h-16 rounded-2xl object-cover ring-4 ring-[#16B296]/20 shadow-sm"
            />
            <button
              type="button"
              onClick={() => setShowAvatarPicker(!showAvatarPicker)}
              className="absolute -bottom-1 -right-1 p-1.5 bg-[#16B296] hover:bg-[#118C76] text-white rounded-xl shadow-md transition-all cursor-pointer"
              title="Change Profile Photo"
            >
              <Camera className="w-3.5 h-3.5" />
            </button>
          </div>

          <div>
            <div className="flex items-center gap-2.5">
              <h1 className="text-xl font-bold text-slate-900 tracking-tight">
                {currentUser.name}
              </h1>
              <span className={`inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-0.5 rounded-full border ${roleConfig.badgeBg} ${roleConfig.badgeColor} ${roleConfig.badgeBorder}`}>
                <Sparkles className="w-3 h-3" />
                {currentUser.role}
              </span>
            </div>
            <p className="text-xs text-slate-500 mt-0.5 flex items-center gap-2">
              <span>{currentUser.email}</span>
              <span>•</span>
              <span>{department}</span>
            </p>
          </div>
        </div>

        {/* Quick Save Badge */}
        <div className="flex items-center gap-2">
          <div className="px-3 py-1.5 rounded-xl bg-slate-50 border border-slate-200/80 text-xs text-slate-600 flex items-center gap-1.5">
            <ShieldCheck className="w-4 h-4 text-[#16B296]" />
            <span className="font-medium">Active Agency Account</span>
          </div>
        </div>
      </div>

      {/* Avatar Picker Drawer/Modal */}
      {showAvatarPicker && (
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm animate-in fade-in duration-150">
          <div className="flex items-center justify-between mb-3">
            <p className="text-xs font-bold uppercase tracking-wider text-slate-600">
              Select Profile Picture
            </p>
            <button
              type="button"
              onClick={() => setShowAvatarPicker(false)}
              className="text-xs text-slate-400 hover:text-slate-600 font-semibold cursor-pointer"
            >
              Close
            </button>
          </div>

          <div className="grid grid-cols-4 sm:grid-cols-8 gap-3 mb-4">
            {PRESET_AVATARS.map((url, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => {
                  setAvatar(url);
                  setShowAvatarPicker(false);
                }}
                className={`relative rounded-xl overflow-hidden border-2 transition-all cursor-pointer ${
                  avatar === url ? 'border-[#16B296] ring-2 ring-[#16B296]/30' : 'border-transparent hover:border-slate-300'
                }`}
              >
                <img src={url} alt={`Preset ${idx + 1}`} className="w-full h-14 object-cover" />
                {avatar === url && (
                  <div className="absolute inset-0 bg-[#16B296]/30 flex items-center justify-center">
                    <Check className="w-4 h-4 text-white" />
                  </div>
                )}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2 pt-2 border-t border-slate-100">
            <input
              type="url"
              placeholder="Or paste custom image URL (https://...)"
              value={customAvatarUrl}
              onChange={(e) => setCustomAvatarUrl(e.target.value)}
              className="flex-1 px-3 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:border-[#16B296]"
            />
            <button
              type="button"
              onClick={() => {
                if (customAvatarUrl.trim()) {
                  setAvatar(customAvatarUrl.trim());
                  setCustomAvatarUrl('');
                  setShowAvatarPicker(false);
                }
              }}
              className="px-3 py-1.5 bg-slate-800 hover:bg-slate-900 text-white rounded-lg text-xs font-semibold cursor-pointer"
            >
              Apply
            </button>
          </div>
        </div>
      )}

      {/* Settings Navigation Tabs */}
      <div className="flex border-b border-slate-200 bg-white px-4 rounded-xl">
        <div className="flex gap-2 overflow-x-auto py-2">
          <button
            type="button"
            onClick={() => setActiveTab('personal')}
            className={`flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
              activeTab === 'personal'
                ? 'bg-[#16B296]/10 text-[#118C76]'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
            }`}
          >
            <User className="w-4 h-4" />
            <span>Personal Profile</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('role')}
            className={`flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
              activeTab === 'role'
                ? 'bg-[#16B296]/10 text-[#118C76]'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
            }`}
          >
            <ShieldCheck className="w-4 h-4" />
            <span>Role & Permissions</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('notifications')}
            className={`flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
              activeTab === 'notifications'
                ? 'bg-[#16B296]/10 text-[#118C76]'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
            }`}
          >
            <Bell className="w-4 h-4" />
            <span>Notifications</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('security')}
            className={`flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
              activeTab === 'security'
                ? 'bg-[#16B296]/10 text-[#118C76]'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
            }`}
          >
            <KeyRound className="w-4 h-4" />
            <span>Security</span>
          </button>
        </div>
      </div>

      {/* TAB CONTENT 1: PERSONAL PROFILE */}
      {activeTab === 'personal' && (
        <form onSubmit={handleSaveProfile} className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-xs space-y-6">
          <div className="border-b border-slate-100 pb-4">
            <h2 className="text-base font-bold text-slate-900">Personal Information</h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Update your contact details, bio, and operational timezone.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Full Name <span className="text-rose-500">*</span>
              </label>
              <div className="relative">
                <User className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full pl-9 pr-3.5 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-[#16B296] focus:outline-none transition-all font-medium"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Email Address (Bound Account Identifier)
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="email"
                  disabled
                  value={currentUser.email}
                  className="w-full pl-9 pr-3.5 py-2 text-xs bg-slate-100/80 border border-slate-200 rounded-xl text-slate-500 cursor-not-allowed font-medium"
                />
              </div>
              <p className="text-[10px] text-slate-400 mt-1">
                To prevent cross-role conflicts, account emails are locked to their assigned agency role.
              </p>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Phone Number
              </label>
              <div className="relative">
                <Phone className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+65 9123 4567"
                  className="w-full pl-9 pr-3.5 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-[#16B296] focus:outline-none transition-all font-medium"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Agency Department
              </label>
              <div className="relative">
                <Building2 className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  value={department}
                  onChange={(e) => setDepartment(e.target.value)}
                  className="w-full pl-9 pr-3.5 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-[#16B296] focus:outline-none transition-all font-medium"
                />
              </div>
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Operational Timezone
              </label>
              <div className="relative">
                <Globe className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <select
                  value={timezone}
                  onChange={(e) => setTimezone(e.target.value)}
                  className="w-full pl-9 pr-3.5 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-[#16B296] focus:outline-none transition-all font-medium cursor-pointer"
                >
                  <option value="Asia/Singapore (GMT+8)">Asia/Singapore (GMT+8)</option>
                  <option value="Asia/Tokyo (GMT+9)">Asia/Tokyo (GMT+9)</option>
                  <option value="Asia/Kolkata (GMT+5:30)">Asia/Kolkata (GMT+5:30)</option>
                  <option value="Europe/London (GMT+0)">Europe/London (GMT+0 / GMT+1)</option>
                  <option value="America/New_York (GMT-5)">America/New_York (EST / EDT)</option>
                  <option value="America/Los_Angeles (GMT-8)">America/Los_Angeles (PST / PDT)</option>
                  <option value="Australia/Sydney (GMT+10)">Australia/Sydney (AEST)</option>
                </select>
              </div>
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Bio & Internal Notes
              </label>
              <textarea
                rows={3}
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                placeholder="Brief summary of your expertise and primary responsibilities..."
                className="w-full p-3 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-[#16B296] focus:outline-none transition-all font-medium resize-none"
              />
            </div>
          </div>

          <div className="pt-4 border-t border-slate-100 flex items-center justify-end gap-3">
            <button
              type="submit"
              className="flex items-center gap-2 px-5 py-2.5 bg-[#16B296] hover:bg-[#118C76] text-white rounded-xl text-xs font-semibold shadow-sm shadow-[#16B296]/20 transition-all cursor-pointer"
            >
              <Save className="w-4 h-4" />
              <span>Save Profile Changes</span>
            </button>
          </div>
        </form>
      )}

      {/* TAB CONTENT 2: ROLE & AGENCY PERMISSIONS */}
      {activeTab === 'role' && (
        <div className="space-y-6">
          <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-xs">
            <div className="border-b border-slate-100 pb-4 mb-5">
              <h2 className="text-base font-bold text-slate-900">Assigned Role Governance</h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Your role determines workspace view access, data management permissions, and approval authority.
              </p>
            </div>

            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200/80 flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
              <div className="flex items-center gap-3.5">
                <div className="p-3 rounded-xl bg-white border border-slate-200 shadow-xs">
                  <ShieldCheck className="w-6 h-6 text-[#16B296]" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="text-sm font-bold text-slate-900">{roleConfig.title}</h3>
                    <span className={`text-[11px] font-semibold px-2 py-0.5 rounded-full border ${roleConfig.badgeBg} ${roleConfig.badgeColor} ${roleConfig.badgeBorder}`}>
                      {roleConfig.portalName}
                    </span>
                  </div>
                  <p className="text-xs text-slate-600 mt-1 max-w-xl">
                    {roleConfig.description}
                  </p>
                </div>
              </div>
            </div>

            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-3">
              Role Authority & Permissions Matrix
            </h4>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              <div className="p-3.5 rounded-xl border border-slate-100 bg-white flex items-start gap-3">
                <div className={`p-1.5 rounded-lg shrink-0 ${roleConfig.canManageClients ? 'bg-emerald-50 text-emerald-600' : 'bg-slate-100 text-slate-400'}`}>
                  {roleConfig.canManageClients ? <CheckCircle2 className="w-4 h-4" /> : <Lock className="w-4 h-4" />}
                </div>
                <div>
                  <p className="text-xs font-semibold text-slate-900">Client Portfolio Management</p>
                  <p className="text-[11px] text-slate-500 mt-0.5">
                    {roleConfig.canManageClients ? 'Authorized to add and modify client accounts' : 'View-only / restricted for this role'}
                  </p>
                </div>
              </div>

              <div className="p-3.5 rounded-xl border border-slate-100 bg-white flex items-start gap-3">
                <div className={`p-1.5 rounded-lg shrink-0 ${roleConfig.canManageCampaigns ? 'bg-emerald-50 text-emerald-600' : 'bg-slate-100 text-slate-400'}`}>
                  {roleConfig.canManageCampaigns ? <CheckCircle2 className="w-4 h-4" /> : <Lock className="w-4 h-4" />}
                </div>
                <div>
                  <p className="text-xs font-semibold text-slate-900">Campaign Creation & Budgeting</p>
                  <p className="text-[11px] text-slate-500 mt-0.5">
                    {roleConfig.canManageCampaigns ? 'Authorized to launch new client campaigns' : 'Restricted to assigned campaign deliverables'}
                  </p>
                </div>
              </div>

              <div className="p-3.5 rounded-xl border border-slate-100 bg-white flex items-start gap-3">
                <div className={`p-1.5 rounded-lg shrink-0 ${roleConfig.canCreateDeliverables ? 'bg-emerald-50 text-emerald-600' : 'bg-slate-100 text-slate-400'}`}>
                  {roleConfig.canCreateDeliverables ? <CheckCircle2 className="w-4 h-4" /> : <Lock className="w-4 h-4" />}
                </div>
                <div>
                  <p className="text-xs font-semibold text-slate-900">Deliverable Creation</p>
                  <p className="text-[11px] text-slate-500 mt-0.5">
                    {roleConfig.canCreateDeliverables ? 'Authorized to add deliverables and tasks' : 'View or review only'}
                  </p>
                </div>
              </div>

              <div className="p-3.5 rounded-xl border border-slate-100 bg-white flex items-start gap-3">
                <div className={`p-1.5 rounded-lg shrink-0 ${roleConfig.canSubmitApproval ? 'bg-emerald-50 text-emerald-600' : 'bg-slate-100 text-slate-400'}`}>
                  {roleConfig.canSubmitApproval ? <CheckCircle2 className="w-4 h-4" /> : <Lock className="w-4 h-4" />}
                </div>
                <div>
                  <p className="text-xs font-semibold text-slate-900">Submit for Client Review</p>
                  <p className="text-[11px] text-slate-500 mt-0.5">
                    {roleConfig.canSubmitApproval ? 'Authorized to submit deliverables for review' : 'Restricted'}
                  </p>
                </div>
              </div>

              <div className="p-3.5 rounded-xl border border-slate-100 bg-white flex items-start gap-3">
                <div className={`p-1.5 rounded-lg shrink-0 ${roleConfig.canClientSignOff ? 'bg-emerald-50 text-emerald-600' : 'bg-slate-100 text-slate-400'}`}>
                  {roleConfig.canClientSignOff ? <CheckCircle2 className="w-4 h-4" /> : <Lock className="w-4 h-4" />}
                </div>
                <div>
                  <p className="text-xs font-semibold text-slate-900">Client Approval Sign-Off</p>
                  <p className="text-[11px] text-slate-500 mt-0.5">
                    {roleConfig.canClientSignOff ? 'Authorized to approve or request client revisions' : 'Approval handoff handled by Account Manager / Partner'}
                  </p>
                </div>
              </div>

              <div className="p-3.5 rounded-xl border border-slate-100 bg-white flex items-start gap-3">
                <div className={`p-1.5 rounded-lg shrink-0 ${roleConfig.canManageTeam ? 'bg-emerald-50 text-emerald-600' : 'bg-slate-100 text-slate-400'}`}>
                  {roleConfig.canManageTeam ? <CheckCircle2 className="w-4 h-4" /> : <Lock className="w-4 h-4" />}
                </div>
                <div>
                  <p className="text-xs font-semibold text-slate-900">Agency Team Governance</p>
                  <p className="text-[11px] text-slate-500 mt-0.5">
                    {roleConfig.canManageTeam ? 'Full access to agency team directory and workloads' : 'Team member view only'}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB CONTENT 3: NOTIFICATIONS */}
      {activeTab === 'notifications' && (
        <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-xs space-y-6">
          <div className="border-b border-slate-100 pb-4">
            <h2 className="text-base font-bold text-slate-900">Notification Preferences</h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Choose how you want to receive deliverable updates, approval alerts, and schedule reminders.
            </p>
          </div>

          <div className="space-y-4">
            <div className="flex items-center justify-between p-4 rounded-xl bg-slate-50 border border-slate-200/60">
              <div className="flex items-start gap-3">
                <div className="p-2 rounded-lg bg-blue-50 text-blue-600 mt-0.5">
                  <Mail className="w-4 h-4" />
                </div>
                <div>
                  <p className="text-xs font-bold text-slate-900">Email Deliverable Alerts</p>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Receive instant notifications when new deliverables are assigned to you or modified.
                  </p>
                </div>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={notifications.emailAlerts}
                  onChange={(e) => setNotifications({ ...notifications, emailAlerts: e.target.checked })}
                  className="sr-only peer"
                />
                <div className="w-10 h-5 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-[#16B296]"></div>
              </label>
            </div>

            <div className="flex items-center justify-between p-4 rounded-xl bg-slate-50 border border-slate-200/60">
              <div className="flex items-start gap-3">
                <div className="p-2 rounded-lg bg-rose-50 text-rose-600 mt-0.5">
                  <Clock className="w-4 h-4" />
                </div>
                <div>
                  <p className="text-xs font-bold text-slate-900">Deadline & Due Date Reminders</p>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Proactive warnings for deliverables due today or falling due within the next 48 hours.
                  </p>
                </div>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={notifications.deadlineReminders}
                  onChange={(e) => setNotifications({ ...notifications, deadlineReminders: e.target.checked })}
                  className="sr-only peer"
                />
                <div className="w-10 h-5 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-[#16B296]"></div>
              </label>
            </div>

            <div className="flex items-center justify-between p-4 rounded-xl bg-slate-50 border border-slate-200/60">
              <div className="flex items-start gap-3">
                <div className="p-2 rounded-lg bg-amber-50 text-amber-600 mt-0.5">
                  <FileCheck className="w-4 h-4" />
                </div>
                <div>
                  <p className="text-xs font-bold text-slate-900">Client Approval & Feedback Notifications</p>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Instant alerts when clients approve assets, request revisions, or submit notes.
                  </p>
                </div>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={notifications.approvalNotifications}
                  onChange={(e) => setNotifications({ ...notifications, approvalNotifications: e.target.checked })}
                  className="sr-only peer"
                />
                <div className="w-10 h-5 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-[#16B296]"></div>
              </label>
            </div>

            <div className="flex items-center justify-between p-4 rounded-xl bg-slate-50 border border-slate-200/60">
              <div className="flex items-start gap-3">
                <div className="p-2 rounded-lg bg-purple-50 text-purple-600 mt-0.5">
                  <Layers className="w-4 h-4" />
                </div>
                <div>
                  <p className="text-xs font-bold text-slate-900">Weekly Executive Digest</p>
                  <p className="text-xs text-slate-500 mt-0.5">
                    A consolidated weekly recap summarizing campaign progress and completed deliverables.
                  </p>
                </div>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={notifications.weeklyDigest}
                  onChange={(e) => setNotifications({ ...notifications, weeklyDigest: e.target.checked })}
                  className="sr-only peer"
                />
                <div className="w-10 h-5 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-[#16B296]"></div>
              </label>
            </div>
          </div>

          <div className="pt-4 border-t border-slate-100 flex items-center justify-end">
            <button
              type="button"
              onClick={handleSaveNotifications}
              className="flex items-center gap-2 px-5 py-2.5 bg-[#16B296] hover:bg-[#118C76] text-white rounded-xl text-xs font-semibold shadow-sm shadow-[#16B296]/20 transition-all cursor-pointer"
            >
              <Save className="w-4 h-4" />
              <span>Save Preferences</span>
            </button>
          </div>
        </div>
      )}

      {/* TAB CONTENT 4: SECURITY */}
      {activeTab === 'security' && (
        <div className="space-y-6">
          <form onSubmit={handleChangePassword} className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-xs space-y-6">
            <div className="border-b border-slate-100 pb-4">
              <h2 className="text-base font-bold text-slate-900">Change Account Password</h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Ensure your agency credentials use a secure, strong passphrase.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Current Password
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    type="password"
                    placeholder="••••••••"
                    value={currentPassword}
                    onChange={(e) => setCurrentPassword(e.target.value)}
                    className="w-full pl-9 pr-3.5 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-[#16B296] focus:outline-none transition-all font-medium"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  New Password <span className="text-rose-500">*</span>
                </label>
                <div className="relative">
                  <KeyRound className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    type="password"
                    required
                    placeholder="At least 6 characters"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    className="w-full pl-9 pr-3.5 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-[#16B296] focus:outline-none transition-all font-medium"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Confirm New Password <span className="text-rose-500">*</span>
                </label>
                <div className="relative">
                  <KeyRound className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    type="password"
                    required
                    placeholder="Re-enter password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    className="w-full pl-9 pr-3.5 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-[#16B296] focus:outline-none transition-all font-medium"
                  />
                </div>
              </div>
            </div>

            <div className="pt-2 flex items-center justify-end">
              <button
                type="submit"
                className="flex items-center gap-2 px-5 py-2.5 bg-[#16B296] hover:bg-[#118C76] text-white rounded-xl text-xs font-semibold shadow-sm shadow-[#16B296]/20 transition-all cursor-pointer"
              >
                <Lock className="w-4 h-4" />
                <span>Update Password</span>
              </button>
            </div>
          </form>

          {/* Active Session & Danger Zone */}
          <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-xs space-y-5">
            <div className="border-b border-slate-100 pb-4">
              <h2 className="text-base font-bold text-slate-900">Active Agency Session</h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Current browser and workspace credentials information.
              </p>
            </div>

            <div className="flex items-center justify-between p-4 rounded-xl bg-slate-50 border border-slate-200/60">
              <div className="flex items-center gap-3">
                <div className="p-2.5 rounded-xl bg-emerald-50 text-emerald-600">
                  <Laptop className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-xs font-bold text-slate-900">Current Web Session (Active)</p>
                  <p className="text-[11px] text-slate-500 mt-0.5">
                    Chrome on macOS • IP: 104.28.192.1 • Singapore (GMT+8)
                  </p>
                </div>
              </div>

              <span className="text-[11px] font-semibold text-emerald-700 bg-emerald-100/60 px-2.5 py-1 rounded-full">
                This Device
              </span>
            </div>

            <div className="pt-2 flex items-center justify-between">
              <div>
                <p className="text-xs font-bold text-slate-800">Reset Local Storage Cache</p>
                <p className="text-[11px] text-slate-500">
                  Restore default initial campaign and deliverable test fixtures.
                </p>
              </div>
              <button
                type="button"
                onClick={resetToDefaults}
                className="px-3.5 py-2 text-xs font-semibold text-slate-600 hover:text-slate-900 hover:bg-slate-100 border border-slate-200 rounded-xl transition-all cursor-pointer"
              >
                Reset Prototype Data
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
