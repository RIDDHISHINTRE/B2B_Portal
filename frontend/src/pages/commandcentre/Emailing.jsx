import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { getAllUsers, getEmailTemplates, getEmailLogs, deleteEmailTemplate, sendEmailCampaign, updateEmailTemplate } from '../../api/adminApi';

const TEMPLATE_VARS = [
  { tag: '{{name}}', desc: "The user's full registered name." },
  { tag: '{{username}}', desc: 'Alternate identifier for the user name.' },
  { tag: '{{business_name}}', desc: 'The verified name of the associated business entity.' },
  { tag: '{{email}}', desc: "The recipient's primary email address." },
  { tag: '{{plan}}', desc: 'The user\'s current subscription plan name.' },
];

// ─── Sub-components ───────────────────────────────────────────────────────────

function StatusBadge({ status }) {
  const map = {
    Active: 'bg-[#1DB887]/10 text-[#1DB887] ring-[#1DB887]/20',
    Draft: 'bg-primary/5 text-primary/40 ring-primary/10',
    Sent: 'bg-[#1DB887]/10 text-[#1DB887] ring-[#1DB887]/20',
    Pending: 'bg-amber-100 text-amber-700 ring-amber-200',
    Failed: 'bg-red-100 text-red-600 ring-red-200',
  };
  const dot = { Sent: 'bg-[#1DB887]', Pending: 'bg-amber-500 animate-pulse', Failed: 'bg-red-500' };
  const isLog = ['Sent', 'Pending', 'Failed'].includes(status);
  return (
    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-black uppercase tracking-wider ring-1 ring-inset ${map[status]}`}>
      {isLog && <span className={`w-1.5 h-1.5 rounded-full ${dot[status]}`}></span>}
      {status}
    </span>
  );
}

// ─── Tab 1: Templates ─────────────────────────────────────────────────────────

function TemplatesTab() {
  const navigate = useNavigate();
  const [templates, setTemplates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [previewId, setPreviewId] = useState(null);

  useEffect(() => {
    fetchTemplates();
  }, []);

  const fetchTemplates = async () => {
    try {
      setLoading(true);
      const data = await getEmailTemplates();
      setTemplates(data);
    } catch (error) {
      console.error('Error fetching templates:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    try {
      await deleteEmailTemplate(id);
      setTemplates((prev) => prev.filter((t) => t.id !== id));
    } catch (error) {
      console.error('Error deleting template:', error);
    }
  };

  const handleToggleStatus = async (id, currentStatus) => {
    try {
      const newStatus = currentStatus === 'Active' ? 'draft' : 'active';
      await updateEmailTemplate(id, { status: newStatus });
      // Refresh templates
      await fetchTemplates();
    } catch (error) {
      console.error('Error toggling template status:', error);
    }
  };

  const previewTemplate = templates.find((t) => t.id === previewId);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
      {/* Template Cards */}
      <div className="lg:col-span-2 space-y-4">
        {/* Summary Stats */}
        <div className="grid grid-cols-3 gap-4 mb-2">
          {[
            { label: 'Total Templates', value: templates.length, icon: 'article', color: 'text-blue-600 bg-blue-50' },
            { label: 'Active', value: templates.filter((t) => t.status === 'Active').length, icon: 'check_circle', color: 'text-[#1DB887] bg-[#1DB887]/10' },
            { label: 'Drafts', value: templates.filter((t) => t.status === 'Draft').length, icon: 'edit_note', color: 'text-orange-500 bg-orange-50' },
          ].map((s) => (
            <div key={s.label} className="bg-surface-container-lowest rounded-2xl p-4 border border-primary/5 shadow-[0_4px_20px_rgba(27,42,94,0.05)] flex items-center gap-3">
              <div className={`p-2.5 rounded-xl ${s.color}`}>
                <span className="material-symbols-outlined text-[20px]">{s.icon}</span>
              </div>
              <div>
                <p className="text-[10px] uppercase tracking-widest font-black text-primary/40">{s.label}</p>
                <p className="font-mono text-xl font-black text-primary">{s.value}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Template List */}
        {templates.map((t) => (
          <div
            key={t.id}
            className={`bg-surface-container-lowest rounded-[20px] border border-primary/5 shadow-[0_8px_30px_rgba(27,42,94,0.07)] p-6 hover:shadow-[0_16px_40px_rgba(27,42,94,0.12)] transition-all group flex items-start gap-4 ${t.status === 'Draft' ? 'opacity-80' : ''}`}
          >
            <div className={`h-11 w-11 rounded-xl flex items-center justify-center shrink-0 ${t.iconBg}`}>
              <span className="material-symbols-outlined text-[22px]">{t.icon}</span>
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between gap-2 mb-1">
                <h3 className="font-['Bricolage_Grotesque'] text-sm font-bold text-primary truncate">{t.name}</h3>
                <StatusBadge status={t.status} />
              </div>
              <p className="text-xs text-primary/50 truncate mb-1">
                <span className="font-black text-[9px] uppercase tracking-widest text-primary/30 mr-2">Subject</span>
                {t.subject}
              </p>
              <p className="text-xs text-primary/30 truncate mb-3">{t.preview}</p>
              <div className="flex items-center justify-between pt-3 border-t border-primary/5">
                <div className="flex items-center gap-1.5 text-[11px] text-primary/30">
                  <span className="material-symbols-outlined text-[13px]">update</span>
                  Last updated: {t.updated}
                </div>
                <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button
                    onClick={() => navigate(`/admin/commandcentre/emailing/create-template?edit=${t.id}`)}
                    className="flex items-center gap-1 text-[#1DB887] hover:text-[#18a67a] text-xs font-bold px-2 py-1 rounded-lg hover:bg-[#1DB887]/5 transition-colors"
                  >
                    <span className="material-symbols-outlined text-[15px]">edit</span>
                    Edit
                  </button>
                  <button
                    onClick={() => setPreviewId(t.id)}
                    className="flex items-center gap-1 text-blue-500 hover:text-blue-700 text-xs font-bold px-2 py-1 rounded-lg hover:bg-blue-50 transition-colors"
                  >
                    <span className="material-symbols-outlined text-[15px]">visibility</span>
                    Preview
                  </button>
                  <button
                    onClick={() => handleToggleStatus(t.id, t.status)}
                    className={`flex items-center gap-1 text-xs font-bold px-2 py-1 rounded-lg transition-colors ${
                      t.status === 'Active'
                        ? 'text-orange-500 hover:text-orange-700 hover:bg-orange-50'
                        : 'text-green-500 hover:text-green-700 hover:bg-green-50'
                    }`}
                  >
                    <span className="material-symbols-outlined text-[15px]">
                      {t.status === 'Active' ? 'unpublished' : 'publish'}
                    </span>
                    {t.status === 'Active' ? 'Unpublish' : 'Publish'}
                  </button>
                  <button
                    onClick={() => handleDelete(t.id)}
                    className="flex items-center gap-1 text-red-400 hover:text-red-600 text-xs font-bold px-2 py-1 rounded-lg hover:bg-red-50 transition-colors"
                  >
                    <span className="material-symbols-outlined text-[15px]">delete</span>
                    Delete
                  </button>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Right Sidebar — Variables or Preview */}
      <div className="lg:col-span-1">
        {previewId && previewTemplate ? (
          <div className="bg-surface-container-lowest rounded-[20px] border border-primary/5 shadow-[0_8px_30px_rgba(27,42,94,0.07)] sticky top-24 overflow-hidden">
            <div className="bg-[#0F1A3D] px-7 py-5 flex items-center justify-between">
              <h3 className="font-['Bricolage_Grotesque'] text-base font-bold text-white flex items-center gap-2">
                <span className="material-symbols-outlined text-[18px] text-[#1DB887]">visibility</span>
                Preview
              </h3>
              <button onClick={() => setPreviewId(null)} className="text-white/40 hover:text-white transition-colors">
                <span className="material-symbols-outlined text-[18px]">close</span>
              </button>
            </div>
            <div className="p-7">
              <p className="text-[10px] font-black uppercase tracking-widest text-primary/30 mb-1">Template</p>
              <p className="font-bold text-sm text-primary mb-4">{previewTemplate.name}</p>
              <p className="text-[10px] font-black uppercase tracking-widest text-primary/30 mb-1">Subject</p>
              <p className="text-sm text-primary/70 mb-4">{previewTemplate.subject}</p>
              <p className="text-[10px] font-black uppercase tracking-widest text-primary/30 mb-2">Body</p>
              <div className="bg-surface-container rounded-xl p-4 border border-primary/5 text-sm text-primary/60 leading-relaxed" dangerouslySetInnerHTML={{ __html: previewTemplate.body }} />
              <div className="mt-5 pt-4 border-t border-primary/5">
                <StatusBadge status={previewTemplate.status} />
              </div>
            </div>
          </div>
        ) : (
          <div className="bg-surface-container-lowest rounded-[20px] border border-primary/5 shadow-[0_8px_30px_rgba(27,42,94,0.07)] p-7 sticky top-24">
            <div className="flex items-center gap-2 mb-3">
              <span className="material-symbols-outlined text-primary/30">data_object</span>
              <h3 className="font-['Bricolage_Grotesque'] text-base font-bold text-primary">Template Variables</h3>
            </div>
            <p className="text-sm text-primary/50 mb-5 leading-relaxed">
              Use these dynamic tags in your subject lines or email bodies. They will be automatically replaced with user data upon sending.
            </p>
            <div className="space-y-3">
              {TEMPLATE_VARS.map((v) => (
                <div key={v.tag} className="bg-surface-container rounded-xl p-3 border border-primary/5 flex items-start gap-3">
                  <code className="text-xs font-mono bg-[#1DB887]/10 text-[#1DB887] px-2 py-1 rounded-lg border border-[#1DB887]/20 shrink-0 whitespace-nowrap">{v.tag}</code>
                  <p className="text-xs text-primary/50 mt-0.5">{v.desc}</p>
                </div>
              ))}
            </div>
            <div className="mt-6 pt-5 border-t border-primary/5">
              <button className="text-sm text-[#1DB887] hover:text-[#18a67a] font-bold flex items-center gap-1 transition-colors">
                View full variable documentation
                <span className="material-symbols-outlined text-[16px]">arrow_forward</span>
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

// ─── Tab 2: Send Email ────────────────────────────────────────────────────────

function SendEmailTab() {
  const [audience, setAudience] = useState('individual');
  const [delivery, setDelivery] = useState('now');
  const [scheduleDate, setScheduleDate] = useState('');
  const [scheduleTime, setScheduleTime] = useState('');
  const [filters, setFilters] = useState({ new: false, pending: true, approved: true, inactive: false });
  const [emailSubject, setEmailSubject] = useState('');
  const [emailBody, setEmailBody] = useState('');
  const [templates, setTemplates] = useState([]);
  const [selectedTemplateId, setSelectedTemplateId] = useState('');
  const [users, setUsers] = useState([]);
  const [userSearch, setUserSearch] = useState('');
  const [filteredUsers, setFilteredUsers] = useState([]);
  const [selectedRecipients, setSelectedRecipients] = useState([]);
  const [loading, setLoading] = useState(false);
  const [sending, setSending] = useState(false);

  useEffect(() => {
    fetchTemplates();
    fetchUsers();
  }, []);

  useEffect(() => {
    const query = userSearch.trim().toLowerCase();
    if (!query) {
      setFilteredUsers([]);
      return;
    }

    const matches = users.filter((user) => {
      const fullName = user.name?.toLowerCase() || '';
      const email = user.email?.toLowerCase() || '';
      return fullName.includes(query) || email.includes(query);
    }).slice(0, 8);

    setFilteredUsers(matches);
  }, [userSearch, users]);

  const fetchTemplates = async () => {
    try {
      setLoading(true);
      const data = await getEmailTemplates();
      setTemplates(data);
    } catch (error) {
      console.error('Error fetching templates:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchUsers = async () => {
    try {
      const data = await getAllUsers();
      setUsers(data);
    } catch (error) {
      console.error('Error fetching users:', error);
    }
  };

  const handleTemplateChange = (templateId) => {
    setSelectedTemplateId(templateId);
    if (templateId) {
      const template = templates.find((t) => t.id === templateId);
      if (template) {
        setEmailSubject(template.subject);
        setEmailBody(template.body);
      }
    } else {
      setEmailSubject('');
      setEmailBody('');
    }
  };

  const handleAddRecipient = (user) => {
    if (!user?.email) {
      return;
    }
    const alreadySelected = selectedRecipients.some((recipient) => recipient.email === user.email);
    if (alreadySelected) {
      return;
    }
    setSelectedRecipients((prev) => [
      ...prev,
      {
        email: user.email,
        name: user.name || user.email,
        businessName: user.businessName || user.business_name || '',
      },
    ]);
    setUserSearch('');
    setFilteredUsers([]);
  };

  const handleRemoveRecipient = (email) => {
    setSelectedRecipients((prev) => prev.filter((recipient) => recipient.email !== email));
  };

  const handleSendEmail = async () => {
    if (!emailSubject.trim() || !emailBody.trim()) {
      alert('Please fill in both subject and body');
      return;
    }

    let recipients = [];
    if (audience === 'broadcast') {
      recipients = users
        .filter((user) => user.email)
        .map((user) => ({
          email: user.email,
          name: user.name || user.email,
          businessName: user.businessName || '',
        }));
      if (recipients.length === 0) {
        alert('No users found to send the broadcast to.');
        return;
      }
    } else {
      if (selectedRecipients.length === 0) {
        alert('Please select at least one user to send the email to.');
        return;
      }
      recipients = selectedRecipients;
    }

    if (delivery === 'schedule') {
      if (!scheduleDate || !scheduleTime) {
        alert('Please pick a date and time for scheduled delivery.');
        return;
      }
      const scheduledDateTime = new Date(`${scheduleDate}T${scheduleTime}:00`);
      if (scheduledDateTime.getTime() <= Date.now()) {
        alert('Scheduled delivery must be set to a future date and time.');
        return;
      }
    }

    try {
      setSending(true);

      const campaignData = {
        templateId: selectedTemplateId || null,
        recipients,
        customSubject: emailSubject,
        customBody: emailBody,
        deliveryMode: delivery,
        scheduledAt: delivery === 'schedule' ? `${scheduleDate}T${scheduleTime}:00` : null,
      };

      const result = await sendEmailCampaign(campaignData);
      if (delivery === 'schedule') {
        alert(result.message || 'Email campaign scheduled successfully.');
      } else {
        const sentCount = result.results.filter((r) => r.status === 'sent').length;
        const failedCount = result.results.filter((r) => r.status === 'failed').length;
        alert(`Email campaign completed! Sent: ${sentCount}, Failed: ${failedCount}`);
      }
    } catch (error) {
      const errorMessage =
        error?.response?.data?.message ||
        error?.message ||
        'Failed to send email. Please check your email configuration.';
      console.error('Error sending email:', error?.response?.data || error);
      alert(errorMessage);
    } finally {
      setSending(false);
    }
  };

  const audienceOptions = [
    { value: 'individual', label: 'Individual User', desc: 'Send to a specific account', icon: 'person' },
    { value: 'selected', label: 'Selected Users', desc: 'Pick multiple recipients', icon: 'group_add' },
    { value: 'broadcast', label: 'All Users', desc: 'Broadcast to everyone', icon: 'campaign' },
  ];

  const recipientCount = audience === 'broadcast' ? users.filter((u) => u.email).length : selectedRecipients.length || 0;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">

      {/* ── LEFT COLUMN: Audience + Compose (8 cols) ── */}
      <div className="lg:col-span-8 space-y-6">

        {/* 1. Target Audience */}
        <div className="bg-surface-container-lowest rounded-[20px] border border-primary/5 shadow-[0_12px_40px_rgba(27,42,94,0.08)] overflow-hidden">
          <div className="border-b border-primary/5 bg-surface-container/50 px-7 py-5 flex items-center gap-2">
            <span className="material-symbols-outlined text-[18px] text-[#1DB887]">group</span>
            <h3 className="font-['Bricolage_Grotesque'] text-base font-bold text-primary">1. Target Audience</h3>
          </div>
          <div className="p-7 space-y-6">
            <div>
              <label className="block text-xs font-black uppercase tracking-widest text-primary/40 mb-3">Select Audience Type</label>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {audienceOptions.map((opt) => (
                  <label
                    key={opt.value}
                    className={`relative flex cursor-pointer rounded-2xl border p-5 transition-all ${audience === opt.value ? 'border-[#1DB887] bg-[#1DB887]/5 ring-1 ring-[#1DB887]/30 shadow-md shadow-[#1DB887]/10' : 'border-primary/10 bg-surface-container/50 hover:border-[#1DB887]/30'}`}
                  >
                    <input className="sr-only" name="audience" type="radio" value={opt.value} checked={audience === opt.value} onChange={() => setAudience(opt.value)} />
                    <span className="flex flex-1 flex-col gap-1">
                      <span className="text-sm font-bold text-primary">{opt.label}</span>
                      <span className="text-xs text-primary/40">{opt.desc}</span>
                    </span>
                    <span className={`material-symbols-outlined text-[22px] ${audience === opt.value ? 'text-[#1DB887]' : 'text-primary/20'}`}>{opt.icon}</span>
                  </label>
                ))}
              </div>
            </div>
            <div>
              <label className="block text-xs font-black uppercase tracking-widest text-primary/40 mb-2">Search Users</label>
              <div className="relative">
                <span className="material-symbols-outlined absolute left-3.5 top-1/2 -translate-y-1/2 text-primary/30 text-[18px]">search</span>
                <input
                  value={userSearch}
                  onChange={(e) => setUserSearch(e.target.value)}
                  className="block w-full rounded-xl border border-primary/10 bg-surface-container py-3 pl-10 pr-4 text-sm text-primary placeholder:text-primary/30 focus:ring-2 focus:ring-[#1DB887]/30 focus:border-[#1DB887] focus:outline-none transition-all"
                  placeholder="Search by name or email..."
                  type="text"
                />
              </div>
              {filteredUsers.length > 0 && (
                <div className="mt-2 max-h-56 overflow-auto rounded-2xl border border-primary/10 bg-white shadow-sm">
                  {filteredUsers.map((user) => (
                    <button
                      key={user.email}
                      type="button"
                      onClick={() => handleAddRecipient(user)}
                      className="w-full text-left px-4 py-3 border-b last:border-b-0 border-primary/10 hover:bg-[#1DB887]/5 transition-colors"
                    >
                      <div className="flex items-center justify-between gap-3">
                        <div>
                          <p className="text-sm font-semibold text-primary">{user.name || 'Unnamed User'}</p>
                          <p className="text-xs text-primary/50">{user.email}</p>
                        </div>
                        <span className="text-[10px] uppercase tracking-widest text-primary/40">Add</span>
                      </div>
                    </button>
                  ))}
                </div>
              )}
              {selectedRecipients.length > 0 && (
                <div className="mt-3 flex flex-wrap gap-2">
                  {selectedRecipients.map((recipient) => (
                    <span key={recipient.email} className="inline-flex items-center gap-2 rounded-full bg-[#1DB887]/10 px-3 py-2 text-xs text-primary">
                      <span>{recipient.name || recipient.email}</span>
                      <button type="button" onClick={() => handleRemoveRecipient(recipient.email)} className="text-primary/50 hover:text-primary">
                        ✕
                      </button>
                    </span>
                  ))}
                </div>
              )}
            </div>
            <div className="pt-5 border-t border-primary/5">
              <label className="block text-xs font-black uppercase tracking-widest text-primary/40 mb-3">Filter Audience by Status</label>
              <div className="flex flex-wrap gap-4">
                {Object.entries(filters).map(([key, checked]) => (
                  <label key={key} className="inline-flex items-center gap-2 cursor-pointer group">
                    <input type="checkbox" checked={checked} className="rounded border-primary/20 text-[#1DB887] focus:ring-[#1DB887]/30" onChange={() => setFilters((f) => ({ ...f, [key]: !f[key] }))} />
                    <span className="text-sm font-medium text-primary/60 capitalize group-hover:text-primary transition-colors">{key}</span>
                  </label>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* 2. Compose Message */}
        <div className="bg-surface-container-lowest rounded-[20px] border border-primary/5 shadow-[0_12px_40px_rgba(27,42,94,0.08)] overflow-hidden">
          <div className="border-b border-primary/5 bg-surface-container/50 px-7 py-5 flex justify-between items-center">
            <div className="flex items-center gap-2">
              <span className="material-symbols-outlined text-[18px] text-blue-500">edit_note</span>
              <h3 className="font-['Bricolage_Grotesque'] text-base font-bold text-primary">2. Compose Message</h3>
            </div>
            <button className="inline-flex items-center gap-1.5 text-sm font-bold text-[#1DB887] hover:text-[#18a67a] bg-[#1DB887]/10 hover:bg-[#1DB887]/20 px-3.5 py-1.5 rounded-xl transition-colors">
              <span className="material-symbols-outlined text-[16px]">visibility</span>
              Preview
            </button>
          </div>
          <div className="p-7 space-y-5">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div>
                <label className="block text-xs font-black uppercase tracking-widest text-primary/40 mb-2">Load Template</label>
                <select
                  value={selectedTemplateId}
                  onChange={(e) => handleTemplateChange(e.target.value)}
                  className="block w-full rounded-xl border border-primary/10 bg-surface-container py-3 px-3 text-sm text-primary focus:ring-2 focus:ring-[#1DB887]/30 focus:outline-none"
                >
                  <option value="">Select a template...</option>
                  {templates.map((template) => (
                    <option key={template.id} value={template.id}>
                      {template.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-black uppercase tracking-widest text-primary/40 mb-2">Subject Line</label>
                <input
                  value={emailSubject}
                  onChange={(e) => setEmailSubject(e.target.value)}
                  className="block w-full rounded-xl border border-primary/10 bg-surface-container py-3 px-4 text-sm text-primary placeholder:text-primary/30 focus:ring-2 focus:ring-[#1DB887]/30 focus:outline-none"
                  placeholder="Enter email subject"
                  type="text"
                />
              </div>
            </div>
            <div>
              <div className="flex justify-between items-center mb-2">
                <label className="text-xs font-black uppercase tracking-widest text-primary/40">Message Body</label>
                <span className="text-[11px] text-primary/30">Supports HTML</span>
              </div>
              <div className="border border-primary/10 rounded-xl overflow-hidden focus-within:ring-2 focus-within:ring-[#1DB887]/30 focus-within:border-[#1DB887] transition-all">
                <div className="bg-surface-container border-b border-primary/5 px-4 py-2.5 flex items-center gap-1.5">
                  {['format_bold', 'format_italic', 'format_underlined', 'link', 'format_list_bulleted', 'format_list_numbered', 'code'].map((icon, i) => (
                    <React.Fragment key={icon}>
                      {(i === 3 || i === 5) && <div className="w-px h-4 bg-primary/10 mx-1"></div>}
                      <button type="button" className="p-1.5 text-primary/30 hover:text-primary hover:bg-surface-container-high rounded-lg transition-colors">
                        <span className="material-symbols-outlined text-[16px]">{icon}</span>
                      </button>
                    </React.Fragment>
                  ))}
                </div>
                <textarea
                  value={emailBody}
                  onChange={(e) => setEmailBody(e.target.value)}
                  className="block w-full border-0 py-4 px-4 text-sm text-primary bg-surface-container-lowest placeholder:text-primary/30 focus:ring-0 resize-y leading-relaxed"
                  placeholder="Type your message here. Use {{name}}, {{business_name}} for personalization..."
                  rows="12"
                ></textarea>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ── RIGHT COLUMN: Delivery + Variables + Actions (4 cols) ── */}
      <div className="lg:col-span-4 space-y-6">

        {/* Delivery Options */}
        <div className="bg-surface-container-lowest rounded-[20px] border border-primary/5 shadow-[0_12px_40px_rgba(27,42,94,0.08)] overflow-hidden">
          <div className="border-b border-primary/5 bg-surface-container/50 px-7 py-5 flex items-center gap-2">
            <span className="material-symbols-outlined text-[18px] text-purple-500">schedule_send</span>
            <h3 className="font-['Bricolage_Grotesque'] text-base font-bold text-primary">Delivery Options</h3>
          </div>
          <div className="p-7 space-y-4">
            {[
              { value: 'now', label: 'Send Now', desc: 'Dispatch immediately', icon: 'send' },
              { value: 'schedule', label: 'Schedule Later', desc: 'Pick date and time', icon: 'schedule' },
            ].map((opt) => (
              <label key={opt.value} className={`relative flex cursor-pointer rounded-2xl border p-4 transition-all ${delivery === opt.value ? 'border-[#1DB887] ring-1 ring-[#1DB887]/30 bg-[#1DB887]/5' : 'border-primary/10 hover:border-primary/20'}`}>
                <input className="sr-only" name="delivery" type="radio" value={opt.value} checked={delivery === opt.value} onChange={() => setDelivery(opt.value)} />
                <span className="flex flex-1 flex-col gap-1">
                  <span className="text-sm font-bold text-primary">{opt.label}</span>
                  <span className="text-xs text-primary/40">{opt.desc}</span>
                </span>
                <span className={`material-symbols-outlined text-[20px] ${delivery === opt.value ? 'text-[#1DB887]' : 'text-primary/20'}`}>{opt.icon}</span>
              </label>
            ))}
            <div className={`space-y-3 pt-3 transition-all ${delivery === 'schedule' ? 'opacity-100' : 'opacity-30 pointer-events-none'}`}>
              <div>
                <label className="block text-[10px] font-black uppercase tracking-widest text-primary/40 mb-1.5">Date</label>
                <input
                  value={scheduleDate}
                  onChange={(e) => setScheduleDate(e.target.value)}
                  type="date"
                  className="block w-full rounded-xl border border-primary/10 bg-surface-container py-2.5 px-4 text-sm text-primary focus:ring-2 focus:ring-[#1DB887]/30 focus:outline-none"
                  disabled={delivery !== 'schedule'}
                />
              </div>
              <div>
                <label className="block text-[10px] font-black uppercase tracking-widest text-primary/40 mb-1.5">Time</label>
                <input
                  value={scheduleTime}
                  onChange={(e) => setScheduleTime(e.target.value)}
                  type="time"
                  className="block w-full rounded-xl border border-primary/10 bg-surface-container py-2.5 px-4 text-sm text-primary focus:ring-2 focus:ring-[#1DB887]/30 focus:outline-none"
                  disabled={delivery !== 'schedule'}
                />
              </div>
            </div>
          </div>
        </div>

        {/* Quick Variables */}
        <div className="bg-surface-container-lowest rounded-[20px] border border-primary/5 shadow-[0_12px_40px_rgba(27,42,94,0.08)] overflow-hidden">
          <div className="border-b border-primary/5 bg-surface-container/50 px-7 py-5 flex items-center gap-2">
            <span className="material-symbols-outlined text-[18px] text-primary/30">data_object</span>
            <h3 className="font-['Bricolage_Grotesque'] text-base font-bold text-primary">Quick Variables</h3>
          </div>
          <div className="p-7">
            <p className="text-xs text-primary/40 mb-4">Click to insert into message body.</p>
            <div className="grid grid-cols-2 gap-2">
              {TEMPLATE_VARS.map((v) => (
                <button
                  key={v.tag}
                  type="button"
                  onClick={() => setEmailBody((prev) => prev + v.tag)}
                  className="bg-surface-container rounded-xl p-2.5 border border-primary/5 text-left hover:border-[#1DB887]/30 hover:bg-[#1DB887]/5 transition-all group cursor-pointer"
                >
                  <code className="text-[11px] font-mono text-[#1DB887] font-bold block">{v.tag}</code>
                  <p className="text-[10px] text-primary/30 group-hover:text-primary/50 mt-0.5 truncate">{v.desc}</p>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Summary & Actions */}
        <div className="bg-surface-container-lowest rounded-[20px] border border-primary/5 shadow-[0_12px_40px_rgba(27,42,94,0.08)] overflow-hidden sticky top-24">
          <div className="bg-[#0F1A3D] px-7 py-5">
            <h3 className="font-['Bricolage_Grotesque'] text-base font-bold text-white flex items-center gap-2">
              <span className="material-symbols-outlined text-[18px] text-[#1DB887]">summarize</span>
              Campaign Summary
            </h3>
          </div>
          <div className="p-7">
            <div className="space-y-3 mb-6">
              <div className="flex items-center justify-between p-3 bg-surface-container rounded-xl">
                <span className="text-xs font-bold text-primary/40">Audience</span>
                <span className="text-sm font-bold text-primary capitalize">{audience}</span>
              </div>
              <div className="flex items-center justify-between p-3 bg-surface-container rounded-xl">
                <span className="text-xs font-bold text-primary/40">Recipients</span>
                <span className="text-sm font-bold text-[#1DB887]">{recipientCount}</span>
              </div>
              <div className="flex items-center justify-between p-3 bg-surface-container rounded-xl">
                <span className="text-xs font-bold text-primary/40">Delivery</span>
                <span className="text-sm font-bold text-primary capitalize">{delivery === 'now' ? 'Immediate' : 'Scheduled'}</span>
              </div>
              <div className="flex items-center justify-between p-3 bg-surface-container rounded-xl">
                <span className="text-xs font-bold text-primary/40">Subject</span>
                <span className="text-sm font-bold text-primary truncate max-w-[140px]">{emailSubject || '—'}</span>
              </div>
            </div>

            <div className="space-y-3">
              <button type="button" className="w-full px-5 py-3 text-sm font-bold bg-surface-container border border-primary/10 text-primary rounded-xl hover:bg-surface-container-high transition-colors flex items-center justify-center gap-2">
                <span className="material-symbols-outlined text-[18px]">save</span>
                Save Draft
              </button>
              <button
                type="button"
                onClick={handleSendEmail}
                disabled={sending}
                className="w-full flex items-center justify-center gap-2 px-5 py-3 text-sm font-bold bg-[#1DB887] hover:bg-[#18a67a] disabled:bg-gray-400 text-white rounded-xl shadow-lg shadow-[#1DB887]/20 transition-all active:scale-[0.98] disabled:cursor-not-allowed"
              >
                <span className="material-symbols-outlined text-[18px]">{sending ? 'hourglass_empty' : 'send'}</span>
                {sending ? 'Sending...' : 'Send Email'}
              </button>
            </div>
            <p className="text-[11px] text-primary/30 mt-4 text-center italic">This action cannot be undone once sent.</p>
          </div>
        </div>

      </div>
    </div>
  );
}

// ─── Tab 3: Email Logs ────────────────────────────────────────────────────────

function EmailLogsTab() {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('All Statuses');
  const [dateFilter, setDateFilter] = useState('Last 7 Days');

  useEffect(() => {
    fetchLogs();
  }, []);

  const fetchLogs = async () => {
    try {
      setLoading(true);
      const data = await getEmailLogs();
      setLogs(data);
    } catch (error) {
      console.error('Error fetching email logs:', error);
      setLogs([]);
    } finally {
      setLoading(false);
    }
  };

  const filteredLogs = logs.filter((log) => {
    const search = searchTerm.trim().toLowerCase();
    const matchesSearch =
      !search ||
      log.subject?.toLowerCase().includes(search) ||
      log.recipients?.some((recipient) => recipient.email?.toLowerCase().includes(search) || recipient.name?.toLowerCase().includes(search));

    const matchesStatus =
      statusFilter === 'All Statuses' ||
      (statusFilter === 'Pending' && log.status === 'Pending') ||
      (statusFilter === 'Sent' && log.status === 'Sent') ||
      (statusFilter === 'Failed' && log.status === 'Failed') ||
      (statusFilter === 'Partial' && log.status === 'Partial');

    let matchesDate = true;
    if (dateFilter === 'Last 7 Days') {
      const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
      matchesDate = new Date(log.createdAt) >= sevenDaysAgo;
    } else if (dateFilter === 'Last 30 Days') {
      const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
      matchesDate = new Date(log.createdAt) >= thirtyDaysAgo;
    }

    return matchesSearch && matchesStatus && matchesDate;
  });

  return (
    <div>
      <div className="bg-surface-container-lowest rounded-[20px] border border-primary/5 shadow-[0_8px_30px_rgba(27,42,94,0.07)] p-5 mb-6 flex flex-col sm:flex-row gap-4 items-center justify-between">
        <div className="relative w-full sm:w-96">
          <span className="material-symbols-outlined absolute left-3.5 top-1/2 -translate-y-1/2 text-primary/30 text-[18px]">search</span>
          <input
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 border border-primary/10 bg-surface-container rounded-xl text-sm text-primary placeholder:text-primary/30 focus:ring-2 focus:ring-[#1DB887]/30 focus:outline-none"
            placeholder="Search subject or recipient..."
            type="text"
          />
        </div>
        <div className="flex gap-3 w-full sm:w-auto flex-col sm:flex-row">
          <div className="relative w-full sm:w-auto">
            <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-primary/30 text-[16px]">calendar_today</span>
            <select
              value={dateFilter}
              onChange={(e) => setDateFilter(e.target.value)}
              className="pl-9 pr-8 py-2.5 border border-primary/10 bg-surface-container rounded-xl text-sm text-primary/60 focus:ring-2 focus:ring-[#1DB887]/30 focus:outline-none appearance-none w-full"
            >
              <option>Last 7 Days</option>
              <option>Last 30 Days</option>
              <option>This Month</option>
            </select>
          </div>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-4 py-2.5 border border-primary/10 bg-surface-container rounded-xl text-sm text-primary/60 focus:ring-2 focus:ring-[#1DB887]/30 focus:outline-none appearance-none w-full sm:w-auto"
          >
            <option>All Statuses</option>
            <option>Sent</option>
            <option>Failed</option>
            <option>Pending</option>
            <option>Partial</option>
          </select>
        </div>
      </div>

      <div className="bg-surface-container-lowest rounded-[20px] border border-primary/5 shadow-[0_8px_30px_rgba(27,42,94,0.07)] overflow-hidden">
        {loading ? (
          <div className="p-12 text-center text-primary/50">Loading email logs...</div>
        ) : filteredLogs.length === 0 ? (
          <div className="p-12 text-center text-primary/50">
            <p className="text-lg font-bold text-primary">No email logs yet</p>
            <p className="mt-2 text-sm">Send a campaign from the Send Email tab and the history will appear here.</p>
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-surface-container border-b border-primary/5">
                    <th className="px-8 py-5 text-[11px] font-black text-primary/40 uppercase tracking-widest">Subject</th>
                    <th className="px-6 py-5 text-[11px] font-black text-primary/40 uppercase tracking-widest">Recipients</th>
                    <th className="px-6 py-5 text-[11px] font-black text-primary/40 uppercase tracking-widest">Status</th>
                    <th className="px-6 py-5 text-[11px] font-black text-primary/40 uppercase tracking-widest">Sent Date</th>
                    <th className="px-6 py-5 text-right text-[11px] font-black text-primary/40 uppercase tracking-widest">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-primary/5 text-sm">
                  {filteredLogs.map((log) => (
                    <tr key={log._id} className="hover:bg-surface-container/40 transition-colors">
                      <td className="px-8 py-4">
                        <p className="font-bold text-primary truncate">{log.subject}</p>
                        <p className="text-xs text-primary/30 mt-0.5">{log.deliveryMode === 'schedule' ? 'Scheduled campaign' : 'Immediate campaign'}</p>
                      </td>
                      <td className="px-6 py-4 text-primary/60">
                        {log.recipients?.length > 1 ? (
                          <span className="flex items-center gap-1.5">
                            <span className="material-symbols-outlined text-primary/30 text-[16px]">groups</span>
                            {log.recipients.length} recipients
                          </span>
                        ) : (
                          log.recipients?.[0]?.email || 'Unknown'
                        )}
                      </td>
                      <td className="px-6 py-4"><StatusBadge status={log.status} /></td>
                      <td className="px-6 py-4 text-primary/50">
                        {log.sentAt ? new Date(log.sentAt).toLocaleDateString() : new Date(log.createdAt).toLocaleDateString()}
                        <br />
                        <span className="text-xs text-primary/30">
                          {log.sentAt ? new Date(log.sentAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : new Date(log.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <button className="text-[#1DB887] hover:text-[#18a67a] font-bold text-sm flex items-center justify-end gap-0.5 ml-auto transition-colors">
                          View Details
                          <span className="material-symbols-outlined text-[16px]">chevron_right</span>
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="border-t border-primary/5 px-8 py-4 flex items-center justify-between bg-surface-container/30">
              <span className="text-sm text-primary/40">Showing {filteredLogs.length} log(s)</span>
              <div className="flex gap-2">
                <button disabled className="px-4 py-1.5 border border-primary/10 rounded-xl text-sm font-medium text-primary/30 bg-surface-container disabled:opacity-40">Previous</button>
                <button className="px-4 py-1.5 border border-primary/10 rounded-xl text-sm font-medium text-primary/60 bg-surface-container hover:bg-surface-container-high transition-colors">Next</button>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

// ─── Main Page ────────────────────────────────────────────────────────────────

const TABS = [
  { id: 'templates', label: 'Templates', icon: 'article' },
  { id: 'send', label: 'Send Email', icon: 'send' },
  { id: 'logs', label: 'Email Logs', icon: 'history' },
];

export default function Emailing() {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('templates');

  return (
    <div className="p-8 min-h-full">
      {/* Page Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
        <div>
          <h2 className="font-['Bricolage_Grotesque'] text-2xl font-black text-primary tracking-tight">Emailing &amp; Notifications</h2>
          <p className="text-sm text-primary/40 mt-1">Manage communication templates and delivery history.</p>
        </div>
        <button
          onClick={() => navigate('/admin/commandcentre/emailing/create-template')}
          className="flex items-center gap-2 bg-[#1DB887] hover:bg-[#18a67a] text-white px-5 py-2.5 rounded-xl text-sm font-bold transition-all active:scale-95 shadow-lg shadow-[#1DB887]/20"
        >
          <span className="material-symbols-outlined text-[18px]">add</span>
          Create New Template
        </button>
      </div>

      {/* Tab Navigation */}
      <div className="border-b border-primary/10 mb-8">
        <nav className="-mb-px flex space-x-1">
          {TABS.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-2 py-4 px-5 border-b-2 text-sm font-bold transition-all whitespace-nowrap ${
                activeTab === tab.id
                  ? 'border-[#1DB887] text-[#1DB887]'
                  : 'border-transparent text-primary/40 hover:text-primary/60 hover:border-primary/20'
              }`}
            >
              <span className="material-symbols-outlined text-[18px]">{tab.icon}</span>
              {tab.label}
            </button>
          ))}
        </nav>
      </div>

      {activeTab === 'templates' && <TemplatesTab />}
      {activeTab === 'send' && <SendEmailTab />}
      {activeTab === 'logs' && <EmailLogsTab />}
    </div>
  );
}
