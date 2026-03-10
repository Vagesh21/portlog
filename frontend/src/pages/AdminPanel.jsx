import React, { useEffect, useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { 
  BarChart3, Settings as SettingsIcon, Mail, Edit, Save, Trash2, Plus, RefreshCw,
  ArrowLeft, LogOut, Key, User, Briefcase, GraduationCap, Award, Code, X, Users,
  MousePointer, Eye, TrendingUp, Calendar, Globe, Monitor, Shield, Server,
  Download, Filter, ChevronLeft, ChevronRight, MapPin, Smartphone, Laptop, Tablet,
  Clock, Activity, Database, Lock, Send, CheckCircle, AlertTriangle
} from 'lucide-react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../components/ui/tabs';
import { Card } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Switch } from '../components/ui/switch';
import { toast } from '../hooks/use-toast';
import { 
  AreaChart, Area, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, 
  ResponsiveContainer, PieChart, Pie, Cell, LineChart, Line
} from 'recharts';
import { ComposableMap, Geographies, Geography, Marker, ZoomableGroup } from 'react-simple-maps';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const geoUrl = "https://cdn.jsdelivr.net/npm/world-atlas@2/countries-110m.json";

// Animated counter component
const AnimatedCounter = ({ value, duration = 1000 }) => {
  const [count, setCount] = useState(0);
  
  useEffect(() => {
    const numValue = typeof value === 'string' ? parseInt(value) || 0 : value;
    let start = 0;
    const increment = numValue / (duration / 16);
    const timer = setInterval(() => {
      start += increment;
      if (start >= numValue) {
        setCount(numValue);
        clearInterval(timer);
      } else {
        setCount(Math.floor(start));
      }
    }, 16);
    return () => clearInterval(timer);
  }, [value, duration]);
  
  return <span>{count.toLocaleString()}</span>;
};

const AdminPanel = () => {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('dashboard');
  const [settingsSubTab, setSettingsSubTab] = useState('smtp');
  
  // Analytics states
  const [stats, setStats] = useState({
    totalVisits: 0, totalClicks: 0, uniqueVisitors: 0, avgSessionTime: '0m 0s',
    visitorsToday: 0, topCountry: 'Unknown'
  });
  const [visitData, setVisitData] = useState([]);
  const [recentVisitors, setRecentVisitors] = useState([]);
  const [pageViews, setPageViews] = useState([]);
  const [deviceStats, setDeviceStats] = useState([]);
  const [visitorLocations, setVisitorLocations] = useState([]);
  
  // Visitors tab
  const [allVisitors, setAllVisitors] = useState([]);
  const [visitorPage, setVisitorPage] = useState(1);
  const [selectedVisitor, setSelectedVisitor] = useState(null);
  
  // Content states
  const [personalInfo, setPersonalInfo] = useState(null);
  const [projects, setProjects] = useState([]);
  const [skills, setSkills] = useState([]);
  const [certifications, setCertifications] = useState([]);
  const [experience, setExperience] = useState([]);
  const [education, setEducation] = useState([]);
  const [settings, setSettings] = useState({});
  const [contentLoading, setContentLoading] = useState(false);
  
  // Edit modal
  const [editModal, setEditModal] = useState({ open: false, type: '', data: null });
  
  // Messages
  const [contactMessages, setContactMessages] = useState([]);
  
  // SMTP Settings
  const [smtpSettings, setSmtpSettings] = useState({
    host: '', port: 587, username: '', password: '', from_email: '', use_tls: true
  });
  const [smtpLoading, setSmtpLoading] = useState(false);
  const [smtpConfigured, setSmtpConfigured] = useState(false);
  const [smtpTestStatus, setSmtpTestStatus] = useState(null);
  const [testEmail, setTestEmail] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  
  // 2FA Settings
  const [twoFAEnabled, setTwoFAEnabled] = useState(false);
  const [twoFALoading, setTwoFALoading] = useState(false);
  const [disablePassword, setDisablePassword] = useState('');
  
  // Password change
  const [showPasswordDialog, setShowPasswordDialog] = useState(false);
  const [passwordData, setPasswordData] = useState({
    currentPassword: '', newPassword: '', confirmPassword: ''
  });

  const getToken = () => localStorage.getItem('admin_token');

  // Fetch analytics
  const fetchAnalytics = useCallback(async () => {
    try {
      const response = await fetch(`${API}/analytics/stats?time_range=30d`);
      const data = await response.json();
      
      setStats({
        totalVisits: data.total_visits || 0,
        totalClicks: data.total_clicks || 0,
        uniqueVisitors: data.unique_visitors || 0,
        avgSessionTime: data.avg_session_time || '0m 0s',
        visitorsToday: data.visitors_today || Math.floor(data.total_visits / 7) || 0,
        topCountry: data.top_country || 'Unknown'
      });
      
      setVisitData(data.visit_data || []);
      setRecentVisitors(data.recent_visitors || []);
      setPageViews(data.page_views || []);
      setDeviceStats(data.device_stats || []);
      
      // Extract visitor locations for map
      const locations = (data.recent_visitors || [])
        .filter(v => v.location && v.location !== 'Unknown' && v.location !== 'Local Network')
        .map(v => ({
          name: v.location,
          coordinates: getCoordinatesForLocation(v.location)
        }));
      setVisitorLocations(locations);
      setAllVisitors(data.recent_visitors || []);
    } catch (error) {
      console.error('Error fetching analytics:', error);
    }
  }, []);

  // Get coordinates for location (basic implementation)
  const getCoordinatesForLocation = (location) => {
    const locationMap = {
      'Australia': [133.7751, -25.2744],
      'United States': [-95.7129, 37.0902],
      'India': [78.9629, 20.5937],
      'United Kingdom': [-3.4360, 55.3781],
      'Germany': [10.4515, 51.1657],
      'France': [2.2137, 46.2276],
      'Japan': [138.2529, 36.2048],
      'China': [104.1954, 35.8617],
      'Brazil': [-51.9253, -14.2350],
      'Canada': [-106.3468, 56.1304],
    };
    return locationMap[location] || [0, 0];
  };

  useEffect(() => {
    if (activeTab === 'dashboard' || activeTab === 'visitors') {
      fetchAnalytics();
      const interval = setInterval(fetchAnalytics, 30000);
      return () => clearInterval(interval);
    }
  }, [activeTab, fetchAnalytics]);

  // Fetch SMTP settings
  const fetchSMTPSettings = useCallback(async () => {
    try {
      const response = await fetch(`${API}/admin/2fa/smtp`, {
        headers: { 'Authorization': `Bearer ${getToken()}` }
      });
      const data = await response.json();
      if (data.configured) {
        setSmtpSettings({
          host: data.host || '',
          port: data.port || 587,
          username: data.username || '',
          password: '',
          from_email: data.from_email || '',
          use_tls: data.use_tls !== false
        });
        setSmtpConfigured(true);
        setSmtpTestStatus(data.test_status);
      }
    } catch (error) {
      console.error('Error fetching SMTP settings:', error);
    }
  }, []);

  // Fetch 2FA status
  const fetch2FAStatus = useCallback(async () => {
    try {
      const response = await fetch(`${API}/admin/2fa/status`, {
        headers: { 'Authorization': `Bearer ${getToken()}` }
      });
      const data = await response.json();
      setTwoFAEnabled(data.enabled || false);
      setSmtpConfigured(data.smtp_configured || false);
    } catch (error) {
      console.error('Error fetching 2FA status:', error);
    }
  }, []);

  // Fetch content
  const fetchContent = async () => {
    setContentLoading(true);
    try {
      const response = await fetch(`${API}/content/all`);
      const data = await response.json();
      setPersonalInfo(data.personal_info || null);
      setProjects(data.projects || []);
      setSkills(data.skills || []);
      setCertifications(data.certifications || []);
      setExperience(data.experience || []);
      setEducation(data.education || []);
    } catch (error) {
      console.error('Error fetching content:', error);
      toast({ title: "Error", description: "Failed to fetch content", variant: "destructive" });
    } finally {
      setContentLoading(false);
    }
  };

  // Fetch settings
  const fetchSettings = async () => {
    try {
      const response = await fetch(`${API}/content/settings`);
      const data = await response.json();
      setSettings(data);
    } catch (error) {
      console.error('Error fetching settings:', error);
    }
  };

  // Fetch messages
  const fetchContactMessages = async () => {
    try {
      const response = await fetch(`${API}/contact/list`);
      const data = await response.json();
      setContactMessages(data.contacts || []);
    } catch (error) {
      console.error('Error fetching contacts:', error);
    }
  };

  useEffect(() => {
    if (activeTab === 'messages') fetchContactMessages();
    else if (activeTab === 'content') fetchContent();
    else if (activeTab === 'settings') {
      fetchSettings();
      fetchSMTPSettings();
      fetch2FAStatus();
    }
  }, [activeTab, fetchSMTPSettings, fetch2FAStatus]);

  // Save SMTP settings
  const saveSMTPSettings = async () => {
    setSmtpLoading(true);
    try {
      const response = await fetch(`${API}/admin/2fa/smtp`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${getToken()}`
        },
        body: JSON.stringify(smtpSettings)
      });
      const data = await response.json();
      if (data.success) {
        toast({ title: "Success", description: "SMTP settings saved" });
        setSmtpConfigured(true);
        setSmtpTestStatus(null);
      } else {
        toast({ title: "Error", description: data.message || "Failed to save", variant: "destructive" });
      }
    } catch (error) {
      toast({ title: "Error", description: "Failed to save SMTP settings", variant: "destructive" });
    } finally {
      setSmtpLoading(false);
    }
  };

  // Test SMTP
  const testSMTP = async () => {
    if (!testEmail) {
      toast({ title: "Error", description: "Please enter a test email address", variant: "destructive" });
      return;
    }
    setSmtpLoading(true);
    try {
      const response = await fetch(`${API}/admin/2fa/smtp/test`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${getToken()}`
        },
        body: JSON.stringify({ test_email: testEmail })
      });
      const data = await response.json();
      if (data.success) {
        toast({ title: "Success", description: "Test email sent successfully!" });
        setSmtpTestStatus('success');
      } else {
        toast({ title: "Error", description: data.message, variant: "destructive" });
        setSmtpTestStatus('failed');
      }
    } catch (error) {
      toast({ title: "Error", description: "Failed to send test email", variant: "destructive" });
      setSmtpTestStatus('failed');
    } finally {
      setSmtpLoading(false);
    }
  };

  // Enable 2FA
  const enable2FA = async () => {
    setTwoFALoading(true);
    try {
      const response = await fetch(`${API}/admin/2fa/enable`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${getToken()}`
        }
      });
      const data = await response.json();
      if (data.success) {
        toast({ title: "Success", description: "Two-factor authentication enabled" });
        setTwoFAEnabled(true);
      } else {
        toast({ title: "Error", description: data.message || data.detail, variant: "destructive" });
      }
    } catch (error) {
      toast({ title: "Error", description: "Failed to enable 2FA", variant: "destructive" });
    } finally {
      setTwoFALoading(false);
    }
  };

  // Disable 2FA
  const disable2FA = async () => {
    if (!disablePassword) {
      toast({ title: "Error", description: "Please enter your password", variant: "destructive" });
      return;
    }
    setTwoFALoading(true);
    try {
      const response = await fetch(`${API}/admin/2fa/disable`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${getToken()}`
        },
        body: JSON.stringify({ password: disablePassword })
      });
      const data = await response.json();
      if (data.success) {
        toast({ title: "Success", description: "Two-factor authentication disabled" });
        setTwoFAEnabled(false);
        setDisablePassword('');
      } else {
        toast({ title: "Error", description: data.message, variant: "destructive" });
      }
    } catch (error) {
      toast({ title: "Error", description: "Failed to disable 2FA", variant: "destructive" });
    } finally {
      setTwoFALoading(false);
    }
  };

  // Save personal info
  const savePersonalInfo = async () => {
    try {
      const response = await fetch(`${API}/content/personal-info`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${getToken()}`
        },
        body: JSON.stringify(personalInfo)
      });
      const data = await response.json();
      if (data.success) toast({ title: "Success", description: "Personal info updated" });
    } catch (error) {
      toast({ title: "Error", description: "Failed to save", variant: "destructive" });
    }
  };

  // Save settings
  const saveSettings = async () => {
    try {
      const response = await fetch(`${API}/content/settings`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${getToken()}`
        },
        body: JSON.stringify(settings)
      });
      const data = await response.json();
      if (data.success) toast({ title: "Success", description: "Settings saved" });
    } catch (error) {
      toast({ title: "Error", description: "Failed to save settings", variant: "destructive" });
    }
  };

  // Handle logout
  const handleLogout = () => {
    localStorage.removeItem('admin_token');
    localStorage.removeItem('admin_username');
    toast({ title: "Logged out successfully" });
    navigate('/admin-login');
  };

  // Change password
  const handlePasswordChange = async (e) => {
    e.preventDefault();
    if (passwordData.newPassword !== passwordData.confirmPassword) {
      toast({ title: "Error", description: "New passwords don't match", variant: "destructive" });
      return;
    }
    try {
      const response = await fetch(`${API}/auth/change-password`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${getToken()}`
        },
        body: JSON.stringify({
          current_password: passwordData.currentPassword,
          new_password: passwordData.newPassword
        })
      });
      const data = await response.json();
      if (data.success) {
        toast({ title: "Success", description: "Password changed successfully" });
        setShowPasswordDialog(false);
        setPasswordData({ currentPassword: '', newPassword: '', confirmPassword: '' });
      } else {
        toast({ title: "Error", description: data.message, variant: "destructive" });
      }
    } catch (error) {
      toast({ title: "Error", description: "Failed to change password", variant: "destructive" });
    }
  };

  // Mark message read
  const markAsRead = async (contactId) => {
    try {
      await fetch(`${API}/contact/${contactId}/read`, { method: 'PATCH' });
      toast({ title: "Marked as read" });
      fetchContactMessages();
    } catch (error) {
      toast({ title: "Error", description: "Failed to mark as read", variant: "destructive" });
    }
  };

  // Delete handlers
  const deleteSkill = async (category) => {
    if (!window.confirm('Delete this skill?')) return;
    try {
      const response = await fetch(`${API}/content/skills/${encodeURIComponent(category)}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${getToken()}` }
      });
      const data = await response.json();
      if (data.success) {
        toast({ title: "Success", description: "Skill deleted" });
        fetchContent();
      }
    } catch (error) {
      toast({ title: "Error", description: "Failed to delete", variant: "destructive" });
    }
  };

  const deleteProject = async (projectId) => {
    if (!window.confirm('Delete this project?')) return;
    try {
      const response = await fetch(`${API}/content/projects/${projectId}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${getToken()}` }
      });
      const data = await response.json();
      if (data.success) {
        toast({ title: "Success", description: "Project deleted" });
        fetchContent();
      }
    } catch (error) {
      toast({ title: "Error", description: "Failed to delete", variant: "destructive" });
    }
  };

  const deleteCertification = async (certName) => {
    if (!window.confirm('Delete this certification?')) return;
    try {
      const response = await fetch(`${API}/content/certifications/${encodeURIComponent(certName)}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${getToken()}` }
      });
      const data = await response.json();
      if (data.success) {
        toast({ title: "Success", description: "Certification deleted" });
        fetchContent();
      }
    } catch (error) {
      toast({ title: "Error", description: "Failed to delete", variant: "destructive" });
    }
  };

  const deleteExperience = async (expId) => {
    if (!window.confirm('Delete this experience?')) return;
    try {
      const response = await fetch(`${API}/content/experience/${expId}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${getToken()}` }
      });
      const data = await response.json();
      if (data.success) {
        toast({ title: "Success", description: "Experience deleted" });
        fetchContent();
      }
    } catch (error) {
      toast({ title: "Error", description: "Failed to delete", variant: "destructive" });
    }
  };

  const deleteEducation = async (eduId) => {
    if (!window.confirm('Delete this education entry?')) return;
    try {
      const response = await fetch(`${API}/content/education/${eduId}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${getToken()}` }
      });
      const data = await response.json();
      if (data.success) {
        toast({ title: "Success", description: "Education deleted" });
        fetchContent();
      }
    } catch (error) {
      toast({ title: "Error", description: "Failed to delete", variant: "destructive" });
    }
  };

  // Save content handlers
  const saveSkill = async (skill, isNew = false) => {
    try {
      const method = isNew ? 'POST' : 'PUT';
      const url = isNew ? `${API}/content/skills` : `${API}/content/skills/${encodeURIComponent(skill.category)}`;
      const response = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${getToken()}`
        },
        body: JSON.stringify(skill)
      });
      const data = await response.json();
      if (data.success) {
        toast({ title: "Success", description: isNew ? "Skill added" : "Skill updated" });
        fetchContent();
        setEditModal({ open: false, type: '', data: null });
      }
    } catch (error) {
      toast({ title: "Error", description: "Failed to save skill", variant: "destructive" });
    }
  };

  const saveProject = async (project, isNew = false) => {
    try {
      const method = isNew ? 'POST' : 'PUT';
      const url = isNew ? `${API}/content/projects` : `${API}/content/projects/${project.id}`;
      const response = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${getToken()}`
        },
        body: JSON.stringify(project)
      });
      const data = await response.json();
      if (data.success) {
        toast({ title: "Success", description: isNew ? "Project added" : "Project updated" });
        fetchContent();
        setEditModal({ open: false, type: '', data: null });
      }
    } catch (error) {
      toast({ title: "Error", description: "Failed to save project", variant: "destructive" });
    }
  };

  const saveCertification = async (cert) => {
    try {
      const response = await fetch(`${API}/content/certifications`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${getToken()}`
        },
        body: JSON.stringify(cert)
      });
      const data = await response.json();
      if (data.success) {
        toast({ title: "Success", description: "Certification added" });
        fetchContent();
        setEditModal({ open: false, type: '', data: null });
      }
    } catch (error) {
      toast({ title: "Error", description: "Failed to save certification", variant: "destructive" });
    }
  };

  const saveExperience = async (exp, isNew = false) => {
    try {
      const method = isNew ? 'POST' : 'PUT';
      const url = isNew ? `${API}/content/experience` : `${API}/content/experience/${exp.id}`;
      const response = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${getToken()}`
        },
        body: JSON.stringify(exp)
      });
      const data = await response.json();
      if (data.success) {
        toast({ title: "Success", description: isNew ? "Experience added" : "Experience updated" });
        fetchContent();
        setEditModal({ open: false, type: '', data: null });
      }
    } catch (error) {
      toast({ title: "Error", description: "Failed to save experience", variant: "destructive" });
    }
  };

  const saveEducation = async (edu, isNew = false) => {
    try {
      const method = isNew ? 'POST' : 'PUT';
      const url = isNew ? `${API}/content/education` : `${API}/content/education/${edu.id}`;
      const response = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${getToken()}`
        },
        body: JSON.stringify(edu)
      });
      const data = await response.json();
      if (data.success) {
        toast({ title: "Success", description: isNew ? "Education added" : "Education updated" });
        fetchContent();
        setEditModal({ open: false, type: '', data: null });
      }
    } catch (error) {
      toast({ title: "Error", description: "Failed to save education", variant: "destructive" });
    }
  };

  const COLORS = ['#00d4ff', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6'];

  const getDeviceIcon = (device) => {
    const d = (device || '').toLowerCase();
    if (d.includes('mobile')) return <Smartphone size={14} className="text-[#00d4ff]" />;
    if (d.includes('tablet')) return <Tablet size={14} className="text-[#f59e0b]" />;
    return <Laptop size={14} className="text-[#10b981]" />;
  };

  // Edit Modal Component
  const EditModal = () => {
    const [formData, setFormData] = useState(editModal.data || {});
    
    if (!editModal.open) return null;

    const handleChange = (field, value) => {
      setFormData({ ...formData, [field]: value });
    };

    const handleArrayChange = (field, value) => {
      const arr = value.split('\n').filter(v => v.trim());
      setFormData({ ...formData, [field]: arr });
    };

    const handleSubmit = () => {
      const isNew = !formData.id;
      switch (editModal.type) {
        case 'project': saveProject(formData, isNew); break;
        case 'certification': saveCertification(formData); break;
        case 'experience': saveExperience(formData, isNew); break;
        case 'education': saveEducation(formData, isNew); break;
        case 'skill': saveSkill(formData, isNew); break;
        default: break;
      }
    };

    return (
      <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4" onClick={() => setEditModal({ open: false, type: '', data: null })}>
        <motion.div
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          onClick={(e) => e.stopPropagation()}
          className="bg-[#1a1f3a] border border-[#2a3150] rounded-lg p-6 max-w-2xl w-full max-h-[80vh] overflow-y-auto"
        >
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-2xl font-bold text-[#e5e7eb] capitalize">
              {formData.id ? 'Edit' : 'Add'} {editModal.type}
            </h2>
            <Button variant="ghost" size="sm" onClick={() => setEditModal({ open: false, type: '', data: null })}>
              <X size={20} />
            </Button>
          </div>
          
          <div className="space-y-4">
            {editModal.type === 'project' && (
              <>
                <div>
                  <label className="block text-sm font-medium text-[#9ca3af] mb-2">Title</label>
                  <Input value={formData.title || ''} onChange={(e) => handleChange('title', e.target.value)} className="bg-[#0a0e27] border-[#2a3150] text-[#e5e7eb]" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-[#9ca3af] mb-2">Description</label>
                  <textarea value={formData.description || ''} onChange={(e) => handleChange('description', e.target.value)} className="w-full bg-[#0a0e27] border border-[#2a3150] rounded-md p-3 text-[#e5e7eb] min-h-[100px]" />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-[#9ca3af] mb-2">Category</label>
                    <Input value={formData.category || ''} onChange={(e) => handleChange('category', e.target.value)} className="bg-[#0a0e27] border-[#2a3150] text-[#e5e7eb]" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-[#9ca3af] mb-2">Status</label>
                    <Input value={formData.status || ''} onChange={(e) => handleChange('status', e.target.value)} placeholder="Active / Completed" className="bg-[#0a0e27] border-[#2a3150] text-[#e5e7eb]" />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-[#9ca3af] mb-2">Duration</label>
                  <Input value={formData.duration || ''} onChange={(e) => handleChange('duration', e.target.value)} placeholder="e.g., Dec 2023 - May 2024" className="bg-[#0a0e27] border-[#2a3150] text-[#e5e7eb]" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-[#9ca3af] mb-2">Technologies (one per line)</label>
                  <textarea value={(formData.technologies || []).join('\n')} onChange={(e) => handleArrayChange('technologies', e.target.value)} className="w-full bg-[#0a0e27] border border-[#2a3150] rounded-md p-3 text-[#e5e7eb] min-h-[80px]" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-[#9ca3af] mb-2">Highlights (one per line)</label>
                  <textarea value={(formData.highlights || []).join('\n')} onChange={(e) => handleArrayChange('highlights', e.target.value)} className="w-full bg-[#0a0e27] border border-[#2a3150] rounded-md p-3 text-[#e5e7eb] min-h-[80px]" />
                </div>
              </>
            )}

            {editModal.type === 'skill' && (
              <>
                <div>
                  <label className="block text-sm font-medium text-[#9ca3af] mb-2">Category</label>
                  <Input value={formData.category || ''} onChange={(e) => handleChange('category', e.target.value)} className="bg-[#0a0e27] border-[#2a3150] text-[#e5e7eb]" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-[#9ca3af] mb-2">Level (0-100)</label>
                  <Input type="number" min="0" max="100" value={formData.level || 50} onChange={(e) => handleChange('level', parseInt(e.target.value))} className="bg-[#0a0e27] border-[#2a3150] text-[#e5e7eb]" />
                </div>
              </>
            )}

            {editModal.type === 'certification' && (
              <>
                <div>
                  <label className="block text-sm font-medium text-[#9ca3af] mb-2">Name</label>
                  <Input value={formData.name || ''} onChange={(e) => handleChange('name', e.target.value)} className="bg-[#0a0e27] border-[#2a3150] text-[#e5e7eb]" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-[#9ca3af] mb-2">Issuer</label>
                  <Input value={formData.issuer || ''} onChange={(e) => handleChange('issuer', e.target.value)} className="bg-[#0a0e27] border-[#2a3150] text-[#e5e7eb]" />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-[#9ca3af] mb-2">Year</label>
                    <Input type="number" value={formData.year || new Date().getFullYear()} onChange={(e) => handleChange('year', parseInt(e.target.value))} className="bg-[#0a0e27] border-[#2a3150] text-[#e5e7eb]" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-[#9ca3af] mb-2">Color</label>
                    <Input type="color" value={formData.color || '#00d4ff'} onChange={(e) => handleChange('color', e.target.value)} className="bg-[#0a0e27] border-[#2a3150] h-10" />
                  </div>
                </div>
              </>
            )}

            {editModal.type === 'experience' && (
              <>
                <div>
                  <label className="block text-sm font-medium text-[#9ca3af] mb-2">Title</label>
                  <Input value={formData.title || ''} onChange={(e) => handleChange('title', e.target.value)} className="bg-[#0a0e27] border-[#2a3150] text-[#e5e7eb]" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-[#9ca3af] mb-2">Company</label>
                  <Input value={formData.company || ''} onChange={(e) => handleChange('company', e.target.value)} className="bg-[#0a0e27] border-[#2a3150] text-[#e5e7eb]" />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-[#9ca3af] mb-2">Duration</label>
                    <Input value={formData.duration || ''} onChange={(e) => handleChange('duration', e.target.value)} className="bg-[#0a0e27] border-[#2a3150] text-[#e5e7eb]" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-[#9ca3af] mb-2">Location</label>
                    <Input value={formData.location || ''} onChange={(e) => handleChange('location', e.target.value)} className="bg-[#0a0e27] border-[#2a3150] text-[#e5e7eb]" />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-[#9ca3af] mb-2">Description</label>
                  <textarea value={formData.description || ''} onChange={(e) => handleChange('description', e.target.value)} className="w-full bg-[#0a0e27] border border-[#2a3150] rounded-md p-3 text-[#e5e7eb] min-h-[80px]" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-[#9ca3af] mb-2">Achievements (one per line)</label>
                  <textarea value={(formData.achievements || []).join('\n')} onChange={(e) => handleArrayChange('achievements', e.target.value)} className="w-full bg-[#0a0e27] border border-[#2a3150] rounded-md p-3 text-[#e5e7eb] min-h-[80px]" />
                </div>
              </>
            )}

            {editModal.type === 'education' && (
              <>
                <div>
                  <label className="block text-sm font-medium text-[#9ca3af] mb-2">Degree</label>
                  <Input value={formData.degree || ''} onChange={(e) => handleChange('degree', e.target.value)} className="bg-[#0a0e27] border-[#2a3150] text-[#e5e7eb]" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-[#9ca3af] mb-2">Institution</label>
                  <Input value={formData.institution || ''} onChange={(e) => handleChange('institution', e.target.value)} className="bg-[#0a0e27] border-[#2a3150] text-[#e5e7eb]" />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-[#9ca3af] mb-2">Location</label>
                    <Input value={formData.location || ''} onChange={(e) => handleChange('location', e.target.value)} className="bg-[#0a0e27] border-[#2a3150] text-[#e5e7eb]" />
                  </div>
                  <div className="flex items-center gap-2 pt-7">
                    <input type="checkbox" checked={formData.current || false} onChange={(e) => handleChange('current', e.target.checked)} className="w-5 h-5 rounded" />
                    <span className="text-[#e5e7eb]">Currently Enrolled</span>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-[#9ca3af] mb-2">Expected Completion</label>
                    <Input value={formData.expected || ''} onChange={(e) => handleChange('expected', e.target.value)} className="bg-[#0a0e27] border-[#2a3150] text-[#e5e7eb]" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-[#9ca3af] mb-2">Completed</label>
                    <Input value={formData.completed || ''} onChange={(e) => handleChange('completed', e.target.value)} className="bg-[#0a0e27] border-[#2a3150] text-[#e5e7eb]" />
                  </div>
                </div>
              </>
            )}
          </div>

          <div className="flex gap-3 pt-6">
            <Button onClick={handleSubmit} className="flex-1 bg-[#00d4ff] hover:bg-[#0ea5e9] text-[#0a0e27]">
              <Save size={16} className="mr-2" />Save
            </Button>
            <Button onClick={() => setEditModal({ open: false, type: '', data: null })} variant="ghost" className="flex-1 border border-[#2a3150]">
              Cancel
            </Button>
          </div>
        </motion.div>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-[#0a0e27] py-8 px-4" data-testid="admin-panel">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
          <div className="flex items-center justify-between flex-wrap gap-4">
            <div>
              <h1 className="text-4xl font-bold text-[#e5e7eb] mb-2 flex items-center gap-3">
                <Shield className="text-[#00d4ff]" size={36} />
                Admin Control Center
              </h1>
              <p className="text-[#9ca3af]">Manage your portfolio, analytics, and security settings</p>
            </div>
            <div className="flex items-center gap-3 flex-wrap">
              <Button onClick={() => setShowPasswordDialog(true)} variant="ghost" className="text-[#9ca3af] hover:text-[#00d4ff] border border-[#2a3150]" data-testid="change-password-btn">
                <Key size={20} className="mr-2" />Change Password
              </Button>
              <Button onClick={() => navigate('/')} variant="ghost" className="text-[#9ca3af] hover:text-[#00d4ff]" data-testid="back-to-site-btn">
                <ArrowLeft size={20} className="mr-2" />Back to Site
              </Button>
              <Button onClick={handleLogout} variant="ghost" className="text-[#ef4444] hover:bg-[#ef4444]/10" data-testid="logout-btn">
                <LogOut size={20} className="mr-2" />Logout
              </Button>
            </div>
          </div>
        </motion.div>

        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="grid w-full grid-cols-5 bg-[#1a1f3a]/50 border border-[#2a3150] mb-8 p-1">
            <TabsTrigger value="dashboard" className="data-[state=active]:bg-[#00d4ff]/20 data-[state=active]:text-[#00d4ff]" data-testid="dashboard-tab">
              <BarChart3 size={16} className="mr-2" />Dashboard
            </TabsTrigger>
            <TabsTrigger value="visitors" className="data-[state=active]:bg-[#00d4ff]/20 data-[state=active]:text-[#00d4ff]" data-testid="visitors-tab">
              <Users size={16} className="mr-2" />Visitors
            </TabsTrigger>
            <TabsTrigger value="messages" className="data-[state=active]:bg-[#00d4ff]/20 data-[state=active]:text-[#00d4ff]" data-testid="messages-tab">
              <Mail size={16} className="mr-2" />Messages
            </TabsTrigger>
            <TabsTrigger value="content" className="data-[state=active]:bg-[#00d4ff]/20 data-[state=active]:text-[#00d4ff]" data-testid="content-tab">
              <Edit size={16} className="mr-2" />Content
            </TabsTrigger>
            <TabsTrigger value="settings" className="data-[state=active]:bg-[#00d4ff]/20 data-[state=active]:text-[#00d4ff]" data-testid="settings-tab">
              <SettingsIcon size={16} className="mr-2" />Settings
            </TabsTrigger>
          </TabsList>

          {/* Dashboard Tab */}
          <TabsContent value="dashboard" data-testid="dashboard-content">
            {/* Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
              {[
                { icon: Eye, color: '#00d4ff', value: stats.visitorsToday, label: 'Visitors Today', change: '+12%' },
                { icon: Activity, color: '#10b981', value: stats.totalVisits, label: 'Total Visits', change: '+8%' },
                { icon: Users, color: '#f59e0b', value: stats.uniqueVisitors, label: 'Unique IPs', change: '+15%' },
                { icon: Globe, color: '#8b5cf6', value: stats.topCountry, label: 'Top Country', change: '' }
              ].map((stat, i) => (
                <motion.div key={i} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }}>
                  <Card className="bg-[#1a1f3a]/50 backdrop-blur-lg border-[#2a3150] p-6">
                    <div className="flex items-center justify-between mb-4">
                      <stat.icon style={{ color: stat.color }} size={32} />
                      {stat.change && <span className="text-[#10b981] text-sm font-semibold">{stat.change}</span>}
                    </div>
                    <div className="text-3xl font-bold text-[#e5e7eb] mb-1">
                      {typeof stat.value === 'number' ? <AnimatedCounter value={stat.value} /> : stat.value}
                    </div>
                    <div className="text-[#9ca3af] text-sm">{stat.label}</div>
                  </Card>
                </motion.div>
              ))}
            </div>

            {/* World Map */}
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }} className="mb-8">
              <Card className="bg-[#1a1f3a]/50 backdrop-blur-lg border-[#2a3150] p-6">
                <h3 className="text-xl font-bold text-[#e5e7eb] mb-4 flex items-center gap-2">
                  <Globe size={20} className="text-[#00d4ff]" />Real-time Visitor Map
                </h3>
                <div className="h-[400px] bg-[#0a0e27] rounded-lg overflow-hidden">
                  <ComposableMap projection="geoMercator" projectionConfig={{ scale: 120, center: [0, 20] }}>
                    <ZoomableGroup>
                      <Geographies geography={geoUrl}>
                        {({ geographies }) =>
                          geographies.map((geo) => (
                            <Geography
                              key={geo.rsmKey}
                              geography={geo}
                              fill="#1a1f3a"
                              stroke="#2a3150"
                              style={{ default: { outline: 'none' }, hover: { fill: '#2a3150', outline: 'none' }, pressed: { outline: 'none' } }}
                            />
                          ))
                        }
                      </Geographies>
                      {visitorLocations.map((loc, i) => (
                        <Marker key={i} coordinates={loc.coordinates}>
                          <circle r={6} fill="#00d4ff" fillOpacity={0.8} stroke="#00d4ff" strokeWidth={2} />
                          <circle r={10} fill="#00d4ff" fillOpacity={0.3}>
                            <animate attributeName="r" from="6" to="20" dur="1.5s" repeatCount="indefinite" />
                            <animate attributeName="fill-opacity" from="0.3" to="0" dur="1.5s" repeatCount="indefinite" />
                          </circle>
                        </Marker>
                      ))}
                    </ZoomableGroup>
                  </ComposableMap>
                </div>
              </Card>
            </motion.div>

            {/* Charts Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
              <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.5 }}>
                <Card className="bg-[#1a1f3a]/50 backdrop-blur-lg border-[#2a3150] p-6">
                  <h3 className="text-xl font-bold text-[#e5e7eb] mb-4 flex items-center gap-2">
                    <Calendar size={20} className="text-[#00d4ff]" />Visits (Last 30 Days)
                  </h3>
                  <ResponsiveContainer width="100%" height={300}>
                    <LineChart data={visitData}>
                      <defs>
                        <linearGradient id="colorVisits" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#00d4ff" stopOpacity={0.3} />
                          <stop offset="95%" stopColor="#00d4ff" stopOpacity={0} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" stroke="#2a3150" />
                      <XAxis dataKey="date" stroke="#9ca3af" />
                      <YAxis stroke="#9ca3af" />
                      <Tooltip contentStyle={{ backgroundColor: '#1a1f3a', border: '1px solid #2a3150', borderRadius: '8px', color: '#e5e7eb' }} />
                      <Line type="monotone" dataKey="visits" stroke="#00d4ff" strokeWidth={2} dot={{ fill: '#00d4ff' }} />
                    </LineChart>
                  </ResponsiveContainer>
                </Card>
              </motion.div>

              <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.6 }}>
                <Card className="bg-[#1a1f3a]/50 backdrop-blur-lg border-[#2a3150] p-6">
                  <h3 className="text-xl font-bold text-[#e5e7eb] mb-4 flex items-center gap-2">
                    <Monitor size={20} className="text-[#f59e0b]" />Device Breakdown
                  </h3>
                  <ResponsiveContainer width="100%" height={300}>
                    <PieChart>
                      <Pie data={deviceStats} cx="50%" cy="50%" innerRadius={60} outerRadius={100} fill="#8884d8" paddingAngle={5} dataKey="value" label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}>
                        {deviceStats.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip contentStyle={{ backgroundColor: '#1a1f3a', border: '1px solid #2a3150', borderRadius: '8px' }} />
                    </PieChart>
                  </ResponsiveContainer>
                </Card>
              </motion.div>
            </div>

            {/* Top Pages and Recent Visitors */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card className="bg-[#1a1f3a]/50 backdrop-blur-lg border-[#2a3150] p-6">
                <h3 className="text-xl font-bold text-[#e5e7eb] mb-4">Top Pages</h3>
                <ResponsiveContainer width="100%" height={250}>
                  <BarChart data={pageViews} layout="vertical">
                    <CartesianGrid strokeDasharray="3 3" stroke="#2a3150" />
                    <XAxis type="number" stroke="#9ca3af" />
                    <YAxis dataKey="page" type="category" stroke="#9ca3af" width={80} />
                    <Tooltip contentStyle={{ backgroundColor: '#1a1f3a', border: '1px solid #2a3150', borderRadius: '8px' }} />
                    <Bar dataKey="views" fill="#00d4ff" radius={[0, 4, 4, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </Card>

              <Card className="bg-[#1a1f3a]/50 backdrop-blur-lg border-[#2a3150] p-6">
                <h3 className="text-xl font-bold text-[#e5e7eb] mb-4">Recent Visitors</h3>
                <div className="space-y-3 max-h-[250px] overflow-y-auto">
                  {recentVisitors.slice(0, 5).map((visitor, index) => (
                    <div key={index} className="p-3 bg-[#0a0e27]/50 rounded-lg border border-[#2a3150] flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="w-2 h-2 bg-[#10b981] rounded-full animate-pulse" />
                        <div>
                          <div className="text-sm text-[#e5e7eb] font-mono">{visitor.ip}</div>
                          <div className="text-xs text-[#6b7280]">{visitor.timestamp}</div>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        {getDeviceIcon(visitor.device)}
                        <span className="text-xs text-[#9ca3af]">{visitor.page}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </Card>
            </div>
          </TabsContent>

          {/* Visitors Tab */}
          <TabsContent value="visitors" data-testid="visitors-content">
            <Card className="bg-[#1a1f3a]/50 backdrop-blur-lg border-[#2a3150] p-6">
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-xl font-bold text-[#e5e7eb]">All Visitors</h3>
                <Button variant="ghost" className="text-[#9ca3af] border border-[#2a3150]">
                  <Download size={16} className="mr-2" />Export CSV
                </Button>
              </div>
              
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-[#2a3150]">
                      <th className="text-left py-3 px-4 text-[#9ca3af] text-sm">IP Address</th>
                      <th className="text-left py-3 px-4 text-[#9ca3af] text-sm">Location</th>
                      <th className="text-left py-3 px-4 text-[#9ca3af] text-sm">Device</th>
                      <th className="text-left py-3 px-4 text-[#9ca3af] text-sm">Browser</th>
                      <th className="text-left py-3 px-4 text-[#9ca3af] text-sm">Page</th>
                      <th className="text-left py-3 px-4 text-[#9ca3af] text-sm">Time</th>
                    </tr>
                  </thead>
                  <tbody>
                    {allVisitors.map((visitor, index) => (
                      <tr key={index} className="border-b border-[#2a3150]/50 hover:bg-[#2a3150]/20 cursor-pointer" onClick={() => setSelectedVisitor(visitor)}>
                        <td className="py-3 px-4">
                          <span className="text-[#00d4ff] font-mono text-sm">{visitor.ip}</span>
                        </td>
                        <td className="py-3 px-4 text-sm text-[#e5e7eb]">{visitor.location || 'Unknown'}</td>
                        <td className="py-3 px-4">
                          <div className="flex items-center gap-2">
                            {getDeviceIcon(visitor.device)}
                            <span className="text-sm text-[#e5e7eb]">{visitor.device}</span>
                          </div>
                        </td>
                        <td className="py-3 px-4 text-sm text-[#9ca3af]">{visitor.browser || 'Unknown'}</td>
                        <td className="py-3 px-4 text-sm text-[#9ca3af] max-w-[200px] truncate">{visitor.page}</td>
                        <td className="py-3 px-4 text-sm text-[#6b7280]">{visitor.timestamp}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Card>
          </TabsContent>

          {/* Messages Tab */}
          <TabsContent value="messages" data-testid="messages-content">
            <div className="space-y-4">
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-2xl font-bold text-[#e5e7eb]">Contact Messages</h2>
                <Button onClick={fetchContactMessages} className="bg-[#1a1f3a] hover:bg-[#2a3150] border border-[#2a3150]">
                  <RefreshCw size={16} className="mr-2" />Refresh
                </Button>
              </div>
              
              {contactMessages.length === 0 ? (
                <Card className="bg-[#1a1f3a]/50 border-[#2a3150] p-12 text-center">
                  <Mail className="mx-auto text-[#6b7280] mb-4" size={48} />
                  <p className="text-[#9ca3af]">No messages yet</p>
                </Card>
              ) : (
                contactMessages.map((msg, index) => (
                  <motion.div key={msg.id || index} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: index * 0.05 }}>
                    <Card className={`bg-[#1a1f3a]/50 border-[#2a3150] p-6 ${msg.read ? 'opacity-60' : ''}`}>
                      <div className="flex justify-between items-start mb-4">
                        <div>
                          <h3 className="text-lg font-bold text-[#e5e7eb]">{msg.name}</h3>
                          <p className="text-sm text-[#00d4ff]">{msg.email}</p>
                          <p className="text-xs text-[#6b7280] mt-1">{new Date(msg.timestamp).toLocaleString()}</p>
                        </div>
                        {!msg.read && (
                          <Button size="sm" onClick={() => markAsRead(msg.id)} className="bg-[#10b981] hover:bg-[#059669]">
                            Mark as Read
                          </Button>
                        )}
                      </div>
                      <p className="text-[#9ca3af] whitespace-pre-wrap">{msg.message}</p>
                    </Card>
                  </motion.div>
                ))
              )}
            </div>
          </TabsContent>

          {/* Content Tab */}
          <TabsContent value="content" data-testid="content-content">
            {contentLoading ? (
              <div className="flex items-center justify-center py-20">
                <RefreshCw size={32} className="animate-spin text-[#00d4ff]" />
              </div>
            ) : (
              <div className="space-y-8">
                {/* Personal Info */}
                <Card className="bg-[#1a1f3a]/50 border-[#2a3150] p-6">
                  <div className="flex items-center gap-3 mb-6">
                    <User className="text-[#00d4ff]" size={24} />
                    <h2 className="text-2xl font-bold text-[#e5e7eb]">Personal Information</h2>
                  </div>
                  {personalInfo && (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div><label className="block text-sm font-medium text-[#9ca3af] mb-2">Name</label><Input value={personalInfo.name || ''} onChange={(e) => setPersonalInfo({...personalInfo, name: e.target.value})} className="bg-[#0a0e27] border-[#2a3150] text-[#e5e7eb]" /></div>
                      <div><label className="block text-sm font-medium text-[#9ca3af] mb-2">Title</label><Input value={personalInfo.title || ''} onChange={(e) => setPersonalInfo({...personalInfo, title: e.target.value})} className="bg-[#0a0e27] border-[#2a3150] text-[#e5e7eb]" /></div>
                      <div className="md:col-span-2"><label className="block text-sm font-medium text-[#9ca3af] mb-2">Subtitle</label><Input value={personalInfo.subtitle || ''} onChange={(e) => setPersonalInfo({...personalInfo, subtitle: e.target.value})} className="bg-[#0a0e27] border-[#2a3150] text-[#e5e7eb]" /></div>
                      <div><label className="block text-sm font-medium text-[#9ca3af] mb-2">Email</label><Input value={personalInfo.email || ''} onChange={(e) => setPersonalInfo({...personalInfo, email: e.target.value})} className="bg-[#0a0e27] border-[#2a3150] text-[#e5e7eb]" /></div>
                      <div><label className="block text-sm font-medium text-[#9ca3af] mb-2">Location</label><Input value={personalInfo.location || ''} onChange={(e) => setPersonalInfo({...personalInfo, location: e.target.value})} className="bg-[#0a0e27] border-[#2a3150] text-[#e5e7eb]" /></div>
                      <div><label className="block text-sm font-medium text-[#9ca3af] mb-2">GitHub</label><Input value={personalInfo.github || ''} onChange={(e) => setPersonalInfo({...personalInfo, github: e.target.value})} className="bg-[#0a0e27] border-[#2a3150] text-[#e5e7eb]" /></div>
                      <div><label className="block text-sm font-medium text-[#9ca3af] mb-2">LinkedIn</label><Input value={personalInfo.linkedin || ''} onChange={(e) => setPersonalInfo({...personalInfo, linkedin: e.target.value})} className="bg-[#0a0e27] border-[#2a3150] text-[#e5e7eb]" /></div>
                      <div className="md:col-span-2"><label className="block text-sm font-medium text-[#9ca3af] mb-2">Bio</label><textarea value={personalInfo.bio || ''} onChange={(e) => setPersonalInfo({...personalInfo, bio: e.target.value})} className="w-full bg-[#0a0e27] border border-[#2a3150] rounded-md p-3 text-[#e5e7eb] min-h-[100px]" /></div>
                      <div className="md:col-span-2"><Button onClick={savePersonalInfo} className="bg-[#00d4ff] hover:bg-[#0ea5e9] text-[#0a0e27]"><Save size={16} className="mr-2" />Save Personal Info</Button></div>
                    </div>
                  )}
                </Card>

                {/* Skills */}
                <Card className="bg-[#1a1f3a]/50 border-[#2a3150] p-6">
                  <div className="flex items-center justify-between mb-6">
                    <div className="flex items-center gap-3"><Code className="text-[#10b981]" size={24} /><h2 className="text-2xl font-bold text-[#e5e7eb]">Skills</h2></div>
                    <Button onClick={() => setEditModal({ open: true, type: 'skill', data: { category: '', level: 50 } })} className="bg-[#00d4ff] hover:bg-[#0ea5e9] text-[#0a0e27]"><Plus size={16} className="mr-2" />Add Skill</Button>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {skills.map((skill, index) => (
                      <div key={index} className="bg-[#0a0e27]/50 rounded-lg p-4 border border-[#2a3150]">
                        <div className="flex justify-between items-center mb-2">
                          <span className="text-[#e5e7eb] font-semibold text-sm">{skill.category}</span>
                          <div className="flex gap-2">
                            <Button size="sm" variant="ghost" className="text-[#00d4ff] hover:bg-[#00d4ff]/10 h-8 w-8 p-0" onClick={() => setEditModal({ open: true, type: 'skill', data: skill })}><Edit size={14} /></Button>
                            <Button size="sm" variant="ghost" className="text-[#ef4444] hover:bg-[#ef4444]/10 h-8 w-8 p-0" onClick={() => deleteSkill(skill.category)}><Trash2 size={14} /></Button>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <div className="flex-1 bg-[#2a3150] rounded-full h-2"><div className="bg-[#00d4ff] h-2 rounded-full transition-all" style={{ width: `${skill.level}%` }} /></div>
                          <span className="text-xs text-[#9ca3af]">{skill.level}%</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </Card>

                {/* Projects */}
                <Card className="bg-[#1a1f3a]/50 border-[#2a3150] p-6">
                  <div className="flex items-center justify-between mb-6">
                    <div className="flex items-center gap-3"><Briefcase className="text-[#f59e0b]" size={24} /><h2 className="text-2xl font-bold text-[#e5e7eb]">Projects</h2></div>
                    <Button onClick={() => setEditModal({ open: true, type: 'project', data: { title: '', description: '', category: '', duration: '', technologies: [], status: 'Active', highlights: [], metrics: {} } })} className="bg-[#00d4ff] hover:bg-[#0ea5e9] text-[#0a0e27]"><Plus size={16} className="mr-2" />Add Project</Button>
                  </div>
                  <div className="space-y-4">
                    {projects.map((project) => (
                      <div key={project.id} className="bg-[#0a0e27]/50 rounded-lg p-4 border border-[#2a3150]">
                        <div className="flex justify-between items-start">
                          <div className="flex-1">
                            <h3 className="text-lg font-bold text-[#e5e7eb] mb-1">{project.title}</h3>
                            <p className="text-sm text-[#9ca3af] mb-2">{project.description}</p>
                            <div className="flex items-center gap-2 text-xs text-[#6b7280] mb-2">
                              <span className="text-[#00d4ff]">{project.category}</span>•<span>{project.duration}</span>•<span className={project.status === 'Active' ? 'text-[#10b981]' : 'text-[#9ca3af]'}>{project.status}</span>
                            </div>
                            <div className="flex gap-2 flex-wrap">{project.technologies?.map((tech, i) => (<span key={i} className="text-xs bg-[#00d4ff]/10 text-[#00d4ff] px-2 py-1 rounded">{tech}</span>))}</div>
                          </div>
                          <div className="flex gap-2">
                            <Button size="sm" variant="ghost" className="text-[#00d4ff] hover:bg-[#00d4ff]/10" onClick={() => setEditModal({ open: true, type: 'project', data: project })}><Edit size={16} /></Button>
                            <Button size="sm" variant="ghost" className="text-[#ef4444] hover:bg-[#ef4444]/10" onClick={() => deleteProject(project.id)}><Trash2 size={16} /></Button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </Card>

                {/* Certifications */}
                <Card className="bg-[#1a1f3a]/50 border-[#2a3150] p-6">
                  <div className="flex items-center justify-between mb-6">
                    <div className="flex items-center gap-3"><Award className="text-[#8b5cf6]" size={24} /><h2 className="text-2xl font-bold text-[#e5e7eb]">Certifications</h2></div>
                    <Button onClick={() => setEditModal({ open: true, type: 'certification', data: { name: '', issuer: '', year: new Date().getFullYear(), verified: true, color: '#00d4ff' } })} className="bg-[#00d4ff] hover:bg-[#0ea5e9] text-[#0a0e27]"><Plus size={16} className="mr-2" />Add Certification</Button>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {certifications.map((cert, index) => (
                      <div key={index} className="bg-[#0a0e27]/50 rounded-lg p-4 border border-[#2a3150]" style={{ borderLeftColor: cert.color, borderLeftWidth: '3px' }}>
                        <div className="flex justify-between items-start">
                          <div><h3 className="text-[#e5e7eb] font-semibold mb-1">{cert.name}</h3><p className="text-xs text-[#9ca3af]">{cert.issuer} • {cert.year}</p></div>
                          <Button size="sm" variant="ghost" className="text-[#ef4444] hover:bg-[#ef4444]/10 h-8 w-8 p-0" onClick={() => deleteCertification(cert.name)}><Trash2 size={14} /></Button>
                        </div>
                      </div>
                    ))}
                  </div>
                </Card>

                {/* Experience */}
                <Card className="bg-[#1a1f3a]/50 border-[#2a3150] p-6">
                  <div className="flex items-center justify-between mb-6">
                    <div className="flex items-center gap-3"><Briefcase className="text-[#06b6d4]" size={24} /><h2 className="text-2xl font-bold text-[#e5e7eb]">Experience</h2></div>
                    <Button onClick={() => setEditModal({ open: true, type: 'experience', data: { title: '', company: '', duration: '', location: '', description: '', achievements: [] } })} className="bg-[#00d4ff] hover:bg-[#0ea5e9] text-[#0a0e27]"><Plus size={16} className="mr-2" />Add Experience</Button>
                  </div>
                  <div className="space-y-4">
                    {experience.map((exp) => (
                      <div key={exp.id} className="bg-[#0a0e27]/50 rounded-lg p-4 border border-[#2a3150]">
                        <div className="flex justify-between items-start">
                          <div className="flex-1">
                            <h3 className="text-lg font-bold text-[#e5e7eb] mb-1">{exp.title}</h3>
                            <p className="text-sm text-[#00d4ff] mb-1">{exp.company}</p>
                            <p className="text-xs text-[#6b7280] mb-2">{exp.duration} {exp.location && `• ${exp.location}`}</p>
                            <p className="text-sm text-[#9ca3af] mb-2">{exp.description}</p>
                          </div>
                          <div className="flex gap-2">
                            <Button size="sm" variant="ghost" className="text-[#00d4ff] hover:bg-[#00d4ff]/10" onClick={() => setEditModal({ open: true, type: 'experience', data: exp })}><Edit size={16} /></Button>
                            <Button size="sm" variant="ghost" className="text-[#ef4444] hover:bg-[#ef4444]/10" onClick={() => deleteExperience(exp.id)}><Trash2 size={16} /></Button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </Card>

                {/* Education */}
                <Card className="bg-[#1a1f3a]/50 border-[#2a3150] p-6">
                  <div className="flex items-center justify-between mb-6">
                    <div className="flex items-center gap-3"><GraduationCap className="text-[#ec4899]" size={24} /><h2 className="text-2xl font-bold text-[#e5e7eb]">Education</h2></div>
                    <Button onClick={() => setEditModal({ open: true, type: 'education', data: { degree: '', institution: '', location: '', expected: '', completed: '', current: false } })} className="bg-[#00d4ff] hover:bg-[#0ea5e9] text-[#0a0e27]"><Plus size={16} className="mr-2" />Add Education</Button>
                  </div>
                  <div className="space-y-4">
                    {education.map((edu) => (
                      <div key={edu.id} className="bg-[#0a0e27]/50 rounded-lg p-4 border border-[#2a3150]">
                        <div className="flex justify-between items-start">
                          <div className="flex-1">
                            <h3 className="text-lg font-bold text-[#e5e7eb] mb-1">{edu.degree}</h3>
                            <p className="text-sm text-[#00d4ff] mb-1">{edu.institution}</p>
                            <p className="text-xs text-[#6b7280]">{edu.location && `${edu.location} • `}{edu.current ? `Expected: ${edu.expected}` : `Completed: ${edu.completed}`}{edu.current && <span className="ml-2 text-[#10b981]">(Current)</span>}</p>
                          </div>
                          <div className="flex gap-2">
                            <Button size="sm" variant="ghost" className="text-[#00d4ff] hover:bg-[#00d4ff]/10" onClick={() => setEditModal({ open: true, type: 'education', data: edu })}><Edit size={16} /></Button>
                            <Button size="sm" variant="ghost" className="text-[#ef4444] hover:bg-[#ef4444]/10" onClick={() => deleteEducation(edu.id)}><Trash2 size={16} /></Button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </Card>
              </div>
            )}
          </TabsContent>

          {/* Settings Tab */}
          <TabsContent value="settings" data-testid="settings-content">
            <div className="grid grid-cols-4 gap-2 mb-6 bg-[#1a1f3a]/50 p-1 rounded-lg border border-[#2a3150]">
              {[
                { id: 'smtp', label: 'SMTP Settings', icon: Server },
                { id: '2fa', label: 'Two-Factor Auth', icon: Shield },
                { id: 'password', label: 'Change Password', icon: Key },
                { id: 'site', label: 'Site Settings', icon: SettingsIcon }
              ].map((tab) => (
                <button key={tab.id} onClick={() => setSettingsSubTab(tab.id)} className={`flex items-center justify-center gap-2 py-3 px-4 rounded-md transition-all text-sm ${settingsSubTab === tab.id ? 'bg-[#00d4ff]/20 text-[#00d4ff]' : 'text-[#9ca3af] hover:text-[#e5e7eb]'}`}>
                  <tab.icon size={16} />{tab.label}
                </button>
              ))}
            </div>

            {/* SMTP Settings */}
            {settingsSubTab === 'smtp' && (
              <Card className="bg-[#1a1f3a]/50 border-[#2a3150] p-6">
                <div className="flex items-center gap-3 mb-6">
                  <Server className="text-[#00d4ff]" size={24} />
                  <h2 className="text-2xl font-bold text-[#e5e7eb]">SMTP Configuration</h2>
                  {smtpConfigured && (
                    <span className={`ml-auto px-3 py-1 rounded-full text-xs ${smtpTestStatus === 'success' ? 'bg-[#10b981]/20 text-[#10b981]' : smtpTestStatus === 'failed' ? 'bg-[#ef4444]/20 text-[#ef4444]' : 'bg-[#f59e0b]/20 text-[#f59e0b]'}`}>
                      {smtpTestStatus === 'success' ? 'Configured & Tested' : smtpTestStatus === 'failed' ? 'Test Failed' : 'Configured'}
                    </span>
                  )}
                </div>
                
                <div className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div><label className="block text-sm font-medium text-[#9ca3af] mb-2">SMTP Host</label><Input value={smtpSettings.host} onChange={(e) => setSmtpSettings({...smtpSettings, host: e.target.value})} placeholder="smtp.gmail.com" className="bg-[#0a0e27] border-[#2a3150] text-[#e5e7eb]" /></div>
                    <div><label className="block text-sm font-medium text-[#9ca3af] mb-2">Port</label><Input type="number" value={smtpSettings.port} onChange={(e) => setSmtpSettings({...smtpSettings, port: parseInt(e.target.value)})} className="bg-[#0a0e27] border-[#2a3150] text-[#e5e7eb]" /></div>
                    <div><label className="block text-sm font-medium text-[#9ca3af] mb-2">Username</label><Input value={smtpSettings.username} onChange={(e) => setSmtpSettings({...smtpSettings, username: e.target.value})} placeholder="your@email.com" className="bg-[#0a0e27] border-[#2a3150] text-[#e5e7eb]" /></div>
                    <div>
                      <label className="block text-sm font-medium text-[#9ca3af] mb-2">Password</label>
                      <div className="relative">
                        <Input type={showPassword ? 'text' : 'password'} value={smtpSettings.password} onChange={(e) => setSmtpSettings({...smtpSettings, password: e.target.value})} placeholder={smtpConfigured ? '••••••••' : 'App password'} className="bg-[#0a0e27] border-[#2a3150] text-[#e5e7eb] pr-10" />
                        <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-1/2 -translate-y-1/2 text-[#6b7280] hover:text-[#e5e7eb]">
                          {showPassword ? <Eye size={16} /> : <Lock size={16} />}
                        </button>
                      </div>
                    </div>
                    <div><label className="block text-sm font-medium text-[#9ca3af] mb-2">From Email</label><Input value={smtpSettings.from_email} onChange={(e) => setSmtpSettings({...smtpSettings, from_email: e.target.value})} placeholder="noreply@yourdomain.com" className="bg-[#0a0e27] border-[#2a3150] text-[#e5e7eb]" /></div>
                    <div className="flex items-center gap-3 pt-7">
                      <Switch checked={smtpSettings.use_tls} onCheckedChange={(checked) => setSmtpSettings({...smtpSettings, use_tls: checked})} />
                      <span className="text-[#e5e7eb]">Use TLS</span>
                    </div>
                  </div>

                  <div className="flex gap-3 pt-4">
                    <Button onClick={saveSMTPSettings} disabled={smtpLoading} className="bg-[#00d4ff] hover:bg-[#0ea5e9] text-[#0a0e27]">
                      {smtpLoading ? <RefreshCw size={16} className="mr-2 animate-spin" /> : <Save size={16} className="mr-2" />}Save Settings
                    </Button>
                  </div>

                  <div className="border-t border-[#2a3150] pt-4 mt-4">
                    <h3 className="text-lg font-semibold text-[#e5e7eb] mb-4">Test SMTP Configuration</h3>
                    <div className="flex gap-3">
                      <Input value={testEmail} onChange={(e) => setTestEmail(e.target.value)} placeholder="test@email.com" className="bg-[#0a0e27] border-[#2a3150] text-[#e5e7eb] max-w-xs" />
                      <Button onClick={testSMTP} disabled={smtpLoading || !smtpConfigured} className="bg-[#10b981] hover:bg-[#059669]">
                        <Send size={16} className="mr-2" />Send Test Email
                      </Button>
                    </div>
                  </div>
                </div>
              </Card>
            )}

            {/* 2FA Settings */}
            {settingsSubTab === '2fa' && (
              <Card className="bg-[#1a1f3a]/50 border-[#2a3150] p-6">
                <div className="flex items-center gap-3 mb-6">
                  <Shield className="text-[#00d4ff]" size={24} />
                  <h2 className="text-2xl font-bold text-[#e5e7eb]">Two-Factor Authentication</h2>
                  <span className={`ml-auto px-3 py-1 rounded-full text-xs ${twoFAEnabled ? 'bg-[#10b981]/20 text-[#10b981]' : 'bg-[#6b7280]/20 text-[#6b7280]'}`}>
                    {twoFAEnabled ? 'Enabled' : 'Disabled'}
                  </span>
                </div>

                <div className="space-y-6">
                  <div className="p-4 bg-[#0a0e27]/50 rounded-lg border border-[#2a3150]">
                    <p className="text-[#9ca3af] mb-4">
                      Two-factor authentication adds an extra layer of security to your admin account. 
                      When enabled, you'll need to enter a 6-digit code sent to your email during login.
                    </p>
                    
                    {!smtpConfigured && (
                      <div className="flex items-center gap-2 text-[#f59e0b] mb-4">
                        <AlertTriangle size={16} />
                        <span className="text-sm">SMTP must be configured and tested before enabling 2FA</span>
                      </div>
                    )}
                  </div>

                  {!twoFAEnabled ? (
                    <Button onClick={enable2FA} disabled={twoFALoading || !smtpConfigured || smtpTestStatus !== 'success'} className="bg-[#10b981] hover:bg-[#059669]">
                      {twoFALoading ? <RefreshCw size={16} className="mr-2 animate-spin" /> : <Shield size={16} className="mr-2" />}Enable 2FA
                    </Button>
                  ) : (
                    <div className="space-y-4">
                      <div className="p-4 bg-[#ef4444]/10 border border-[#ef4444]/30 rounded-lg">
                        <p className="text-[#ef4444] text-sm mb-4">Enter your password to disable 2FA:</p>
                        <div className="flex gap-3">
                          <Input type="password" value={disablePassword} onChange={(e) => setDisablePassword(e.target.value)} placeholder="Your password" className="bg-[#0a0e27] border-[#2a3150] text-[#e5e7eb] max-w-xs" />
                          <Button onClick={disable2FA} disabled={twoFALoading} className="bg-[#ef4444] hover:bg-[#dc2626]">
                            {twoFALoading ? <RefreshCw size={16} className="mr-2 animate-spin" /> : <X size={16} className="mr-2" />}Disable 2FA
                          </Button>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </Card>
            )}

            {/* Change Password */}
            {settingsSubTab === 'password' && (
              <Card className="bg-[#1a1f3a]/50 border-[#2a3150] p-6">
                <div className="flex items-center gap-3 mb-6">
                  <Key className="text-[#00d4ff]" size={24} />
                  <h2 className="text-2xl font-bold text-[#e5e7eb]">Change Password</h2>
                </div>
                <form onSubmit={handlePasswordChange} className="space-y-4 max-w-md">
                  <div><label className="block text-sm font-medium text-[#9ca3af] mb-2">Current Password</label><Input type="password" value={passwordData.currentPassword} onChange={(e) => setPasswordData({...passwordData, currentPassword: e.target.value})} required className="bg-[#0a0e27] border-[#2a3150] text-[#e5e7eb]" /></div>
                  <div><label className="block text-sm font-medium text-[#9ca3af] mb-2">New Password</label><Input type="password" value={passwordData.newPassword} onChange={(e) => setPasswordData({...passwordData, newPassword: e.target.value})} required className="bg-[#0a0e27] border-[#2a3150] text-[#e5e7eb]" /></div>
                  <div><label className="block text-sm font-medium text-[#9ca3af] mb-2">Confirm New Password</label><Input type="password" value={passwordData.confirmPassword} onChange={(e) => setPasswordData({...passwordData, confirmPassword: e.target.value})} required className="bg-[#0a0e27] border-[#2a3150] text-[#e5e7eb]" /></div>
                  <Button type="submit" className="bg-[#00d4ff] hover:bg-[#0ea5e9] text-[#0a0e27]"><Save size={16} className="mr-2" />Update Password</Button>
                </form>
              </Card>
            )}

            {/* Site Settings */}
            {settingsSubTab === 'site' && (
              <Card className="bg-[#1a1f3a]/50 border-[#2a3150] p-6">
                <div className="flex items-center gap-3 mb-6">
                  <SettingsIcon className="text-[#00d4ff]" size={24} />
                  <h2 className="text-2xl font-bold text-[#e5e7eb]">Site Settings</h2>
                </div>
                <div className="space-y-6">
                  <div>
                    <label className="text-sm font-medium text-[#9ca3af] mb-2 block">Theme Color</label>
                    <Input type="color" value={settings.theme_color || '#00d4ff'} onChange={(e) => setSettings({...settings, theme_color: e.target.value})} className="w-32 h-12 bg-[#0a0e27] border-[#2a3150]" />
                  </div>
                  <div className="space-y-3">
                    <label className="flex items-center gap-3 cursor-pointer">
                      <Switch checked={settings.enable_analytics !== false} onCheckedChange={(checked) => setSettings({...settings, enable_analytics: checked})} />
                      <span className="text-[#e5e7eb]">Enable Analytics Tracking</span>
                    </label>
                    <label className="flex items-center gap-3 cursor-pointer">
                      <Switch checked={settings.enable_contact_form !== false} onCheckedChange={(checked) => setSettings({...settings, enable_contact_form: checked})} />
                      <span className="text-[#e5e7eb]">Enable Contact Form</span>
                    </label>
                    <label className="flex items-center gap-3 cursor-pointer">
                      <Switch checked={settings.enable_threat_map !== false} onCheckedChange={(checked) => setSettings({...settings, enable_threat_map: checked})} />
                      <span className="text-[#e5e7eb]">Enable Threat Map</span>
                    </label>
                  </div>
                  <Button onClick={saveSettings} className="bg-[#00d4ff] hover:bg-[#0ea5e9] text-[#0a0e27]"><Save size={16} className="mr-2" />Save Settings</Button>
                </div>
              </Card>
            )}
          </TabsContent>
        </Tabs>

        <EditModal />

        {/* Password Change Modal */}
        <AnimatePresence>
          {showPasswordDialog && (
            <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50" onClick={() => setShowPasswordDialog(false)}>
              <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.9, opacity: 0 }} onClick={(e) => e.stopPropagation()} className="bg-[#1a1f3a] border border-[#2a3150] rounded-lg p-6 max-w-md w-full mx-4">
                <h2 className="text-xl font-bold text-[#e5e7eb] mb-4 flex items-center gap-2"><Key size={20} className="text-[#00d4ff]" />Change Password</h2>
                <form onSubmit={handlePasswordChange} className="space-y-4">
                  <div><label className="block text-sm font-medium text-[#9ca3af] mb-2">Current Password</label><Input type="password" value={passwordData.currentPassword} onChange={(e) => setPasswordData({...passwordData, currentPassword: e.target.value})} required className="bg-[#0a0e27] border-[#2a3150] text-[#e5e7eb]" /></div>
                  <div><label className="block text-sm font-medium text-[#9ca3af] mb-2">New Password</label><Input type="password" value={passwordData.newPassword} onChange={(e) => setPasswordData({...passwordData, newPassword: e.target.value})} required className="bg-[#0a0e27] border-[#2a3150] text-[#e5e7eb]" /></div>
                  <div><label className="block text-sm font-medium text-[#9ca3af] mb-2">Confirm New Password</label><Input type="password" value={passwordData.confirmPassword} onChange={(e) => setPasswordData({...passwordData, confirmPassword: e.target.value})} required className="bg-[#0a0e27] border-[#2a3150] text-[#e5e7eb]" /></div>
                  <div className="flex gap-3 pt-2">
                    <Button type="submit" className="flex-1 bg-[#00d4ff] hover:bg-[#0ea5e9] text-[#0a0e27]"><Save size={16} className="mr-2" />Update</Button>
                    <Button type="button" onClick={() => setShowPasswordDialog(false)} variant="ghost" className="flex-1 border border-[#2a3150]">Cancel</Button>
                  </div>
                </form>
              </motion.div>
            </div>
          )}
        </AnimatePresence>

        {/* Visitor Profile Modal */}
        <AnimatePresence>
          {selectedVisitor && (
            <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50" onClick={() => setSelectedVisitor(null)}>
              <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.9, opacity: 0 }} onClick={(e) => e.stopPropagation()} className="bg-[#1a1f3a] border border-[#2a3150] rounded-lg p-6 max-w-lg w-full mx-4">
                <div className="flex justify-between items-center mb-4">
                  <h2 className="text-xl font-bold text-[#e5e7eb] flex items-center gap-2"><User size={20} className="text-[#00d4ff]" />Visitor Profile</h2>
                  <Button variant="ghost" size="sm" onClick={() => setSelectedVisitor(null)}><X size={20} /></Button>
                </div>
                <div className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="bg-[#0a0e27]/50 p-3 rounded-lg"><span className="text-xs text-[#6b7280] block mb-1">IP Address</span><span className="text-[#00d4ff] font-mono">{selectedVisitor.ip}</span></div>
                    <div className="bg-[#0a0e27]/50 p-3 rounded-lg"><span className="text-xs text-[#6b7280] block mb-1">Location</span><span className="text-[#e5e7eb]">{selectedVisitor.location || 'Unknown'}</span></div>
                    <div className="bg-[#0a0e27]/50 p-3 rounded-lg"><span className="text-xs text-[#6b7280] block mb-1">Device</span><span className="text-[#e5e7eb]">{selectedVisitor.device}</span></div>
                    <div className="bg-[#0a0e27]/50 p-3 rounded-lg"><span className="text-xs text-[#6b7280] block mb-1">Browser</span><span className="text-[#e5e7eb]">{selectedVisitor.browser || 'Unknown'}</span></div>
                    <div className="bg-[#0a0e27]/50 p-3 rounded-lg"><span className="text-xs text-[#6b7280] block mb-1">OS</span><span className="text-[#e5e7eb]">{selectedVisitor.os || 'Unknown'}</span></div>
                    <div className="bg-[#0a0e27]/50 p-3 rounded-lg"><span className="text-xs text-[#6b7280] block mb-1">Time</span><span className="text-[#e5e7eb]">{selectedVisitor.timestamp}</span></div>
                  </div>
                  <div className="bg-[#0a0e27]/50 p-3 rounded-lg"><span className="text-xs text-[#6b7280] block mb-1">Page Visited</span><span className="text-[#e5e7eb]">{selectedVisitor.page}</span></div>
                </div>
              </motion.div>
            </div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};

export default AdminPanel;
