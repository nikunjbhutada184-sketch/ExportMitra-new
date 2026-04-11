'use client';

import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Search, Bell, Sparkles, X, Send, LogOut, Settings as SettingsIcon, User as UserIcon } from 'lucide-react';
import { useRouter } from 'next/navigation';

interface Notification {
  id: string;
  title: string;
  message: string;
  type: string;
  read: boolean;
  link: string | null;
  createdAt: string;
}

interface TopNavbarProps {
  collapsed: boolean;
  user: { name: string; role: string } | null;
}

function timeAgo(dateStr: string): string {
  const now = new Date();
  const d = new Date(dateStr);
  const diffMs = now.getTime() - d.getTime();
  const diffMin = Math.floor(diffMs / 60000);
  if (diffMin < 1) return 'just now';
  if (diffMin < 60) return `${diffMin} min ago`;
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) return `${diffHr} hour${diffHr > 1 ? 's' : ''} ago`;
  const diffDay = Math.floor(diffHr / 24);
  if (diffDay < 7) return `${diffDay} day${diffDay > 1 ? 's' : ''} ago`;
  return d.toLocaleDateString();
}

export default function TopNavbar({ collapsed, user }: TopNavbarProps) {
  const [showNotifications, setShowNotifications] = useState(false);
  const [showCopilot, setShowCopilot] = useState(false);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loadingNotifs, setLoadingNotifs] = useState(false);
  const [copilotMessages, setCopilotMessages] = useState([
    { role: 'assistant', content: 'Hello! I\'m your ExportMitra AI Copilot. How can I help you with your export compliance today?' },
  ]);
  const [copilotInput, setCopilotInput] = useState('');
  const notifRef = useRef<HTMLDivElement>(null);

  const unreadCount = notifications.filter((n) => !n.read).length;
  const initials = user?.name?.split(' ').map((n) => n[0]).join('').toUpperCase() || 'U';
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const profileRef = useRef<HTMLDivElement>(null);
  const router = useRouter();

  // Fetch real notifications from API
  const fetchNotifications = useCallback(async () => {
    setLoadingNotifs(true);
    try {
      const res = await fetch('/api/notifications');
      if (res.ok) {
        const data = await res.json();
        setNotifications(data.notifications || []);
      }
    } catch { /* ignore */ }
    setLoadingNotifs(false);
  }, []);

  // Load on mount
  useEffect(() => {
    fetchNotifications();
  }, [fetchNotifications]);

  // Refresh when bell is clicked
  const handleBellClick = () => {
    if (!showNotifications) {
      fetchNotifications();
    }
    setShowNotifications(!showNotifications);
  };

  const handleMarkAllRead = async () => {
    try {
      await fetch('/api/notifications', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ markAllRead: true }),
      });
      setNotifications(prev => prev.map(n => ({ ...n, read: true })));
    } catch { /* ignore */ }
  };

  const handleNotificationClick = async (notif: Notification) => {
    // Mark as read
    if (!notif.read) {
      try {
        await fetch('/api/notifications', {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ id: notif.id }),
        });
        setNotifications(prev => prev.map(n => n.id === notif.id ? { ...n, read: true } : n));
      } catch { /* ignore */ }
    }
    // Navigate if link exists
    if (notif.link) {
      setShowNotifications(false);
      router.push(notif.link);
    }
  };

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) {
        setShowNotifications(false);
      }
      if (profileRef.current && !profileRef.current.contains(e.target as Node)) {
        setShowProfileMenu(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleCopilotSend = async () => {
    if (!copilotInput.trim()) return;

    const userMsg = { role: 'user', content: copilotInput };
    const tempMessages = [...copilotMessages, userMsg];
    
    setCopilotMessages(tempMessages);
    setCopilotInput('');

    try {
      setCopilotMessages((prev) => [
        ...prev,
        { role: 'assistant', content: '...' }
      ]);
      
      const res = await fetch('/api/copilot', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: tempMessages }),
      });

      if (!res.ok) {
        const errData = await res.json().catch(() => null);
        const errMsg = errData?.error || 'API Error';
        throw new Error(errMsg);
      }

      const data = await res.json();
      setCopilotMessages((prev) => {
        const newMessages = [...prev];
        newMessages[newMessages.length - 1] = { role: 'assistant', content: data.reply };
        return newMessages;
      });
    } catch (error) {
      console.error('Copilot Error:', error);
      const message = error instanceof Error ? error.message : 'Sorry, I encountered an error.';
      setCopilotMessages((prev) => {
        const newMessages = [...prev];
        newMessages[newMessages.length - 1] = { role: 'assistant', content: `⚠️ ${message}` };
        return newMessages;
      });
    }
  };

  const renderMessageContent = (content: string) => {
    return content.split('\n').map((line, i, arr) => {
      const parts = line.split(/(\*\*.*?\*\*)/g);
      return (
        <span key={i}>
          {parts.map((part, j) => {
            if (part.startsWith('**') && part.endsWith('**')) {
              return <strong key={j}>{part.slice(2, -2)}</strong>;
            }
            return <span key={j}>{part}</span>;
          })}
          {i < arr.length - 1 && <br />}
        </span>
      );
    });
  };

  const notifTypeIcon = (type: string) => {
    switch (type) {
      case 'success': return '✅';
      case 'warning': return '⚠️';
      case 'action': return '📋';
      case 'info': return '📌';
      default: return '🔔';
    }
  };

  return (
    <>
      <header className={`top-navbar ${collapsed ? 'collapsed' : ''}`}>
        <div className="navbar-search" style={{ position: 'relative' }}>
          <Search size={16} className="search-icon" />
          <input 
            type="text" 
            placeholder="Search compliance, documents, regulations..." 
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                const term = e.currentTarget.value.toLowerCase();
                if (term.includes('doc')) router.push('/documents');
                else if (term.includes('compl') || term.includes('regula')) router.push('/compliance');
                else if (term.includes('bi ') || term.includes('tool') || term.includes('insight')) router.push('/bi-tools');
                else if (term.includes('prof') || term.includes('user')) router.push('/profile');
                else if (term.includes('update') || term.includes('news')) router.push('/updates');
                else if (term.includes('set')) router.push('/settings');
                else router.push('/dashboard');
                e.currentTarget.value = '';
              }
            }}
          />
        </div>

        <div className="navbar-actions">
          <button
            className="ai-copilot-btn"
            onClick={() => setShowCopilot(!showCopilot)}
            id="ai-copilot-trigger"
          >
            <Sparkles size={16} />
            AI Copilot
          </button>

          <div ref={notifRef} style={{ position: 'relative' }}>
            <button
              className="navbar-btn"
              onClick={handleBellClick}
              id="notification-bell"
            >
              <Bell size={18} />
              {unreadCount > 0 && <span className="badge">{unreadCount}</span>}
            </button>

            {showNotifications && (
              <div className="notification-dropdown">
                <div className="notification-header">
                  <h4>Notifications</h4>
                  {unreadCount > 0 && (
                    <button
                      className="btn btn-ghost btn-sm"
                      onClick={handleMarkAllRead}
                    >
                      Mark all read
                    </button>
                  )}
                </div>
                <div className="notification-list">
                  {loadingNotifs ? (
                    <div style={{ padding: 20, textAlign: 'center', color: 'var(--text-secondary)', fontSize: 13 }}>
                      Loading...
                    </div>
                  ) : notifications.length === 0 ? (
                    <div style={{ padding: 20, textAlign: 'center', color: 'var(--text-secondary)', fontSize: 13 }}>
                      No notifications yet
                    </div>
                  ) : (
                    notifications.map((notif) => (
                      <div
                        key={notif.id}
                        className={`notification-item ${!notif.read ? 'unread' : ''}`}
                        onClick={() => handleNotificationClick(notif)}
                        style={{ cursor: notif.link ? 'pointer' : 'default' }}
                      >
                        <div style={{ display: 'flex', gap: 8, alignItems: 'flex-start' }}>
                          <span style={{ fontSize: 14, flexShrink: 0, marginTop: 2 }}>{notifTypeIcon(notif.type)}</span>
                          <div style={{ flex: 1 }}>
                            <h5>{notif.title}</h5>
                            <p>{notif.message.length > 100 ? notif.message.substring(0, 100) + '...' : notif.message}</p>
                            <span className="notif-time">{timeAgo(notif.createdAt)}</span>
                          </div>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}
          </div>

          <div ref={profileRef} style={{ position: 'relative' }}>
            <div 
              className="navbar-avatar" 
              title={user?.name || 'User'} 
              id="user-avatar"
              onClick={() => setShowProfileMenu(!showProfileMenu)}
              style={{ cursor: 'pointer' }}
            >
              {initials}
            </div>

            {showProfileMenu && (
              <div className="notification-dropdown animate-in" style={{ 
                right: 0, 
                left: 'auto', 
                width: 220,
                marginTop: 8,
                padding: 0,
                overflow: 'hidden'
              }}>
                <div style={{ padding: '16px', borderBottom: '1px solid var(--border-primary)', background: 'var(--bg-tertiary)' }}>
                  <div style={{ fontWeight: 600, fontSize: 14, color: 'var(--text-primary)' }}>{user?.name || 'User'}</div>
                  <div style={{ color: 'var(--text-secondary)', fontSize: 12, textTransform: 'capitalize', marginTop: 2 }}>{user?.role || 'user'}</div>
                </div>
                
                <div style={{ padding: '8px' }}>
                  {user?.role === 'business' && (
                    <button 
                      onClick={() => { setShowProfileMenu(false); router.push('/profile'); }}
                      className="btn btn-ghost"
                      style={{ width: '100%', justifyContent: 'flex-start', padding: '8px 12px', marginBottom: 4 }}
                    >
                      <UserIcon size={16} style={{ marginRight: 8 }} />
                      My Profile
                    </button>
                  )}
                  
                  <button 
                    onClick={() => { setShowProfileMenu(false); router.push('/settings'); }}
                    className="btn btn-ghost"
                    style={{ width: '100%', justifyContent: 'flex-start', padding: '8px 12px', marginBottom: 4 }}
                  >
                    <SettingsIcon size={16} style={{ marginRight: 8 }} />
                    Settings
                  </button>
                  
                  <div style={{ height: 1, background: 'var(--border-primary)', margin: '4px 0' }} />
                  
                  <button 
                    onClick={async () => { 
                      setShowProfileMenu(false); 
                      await fetch('/api/auth/logout', { method: 'POST' }); 
                      window.location.href = '/login'; 
                    }}
                    className="btn btn-ghost"
                    style={{ width: '100%', justifyContent: 'flex-start', padding: '8px 12px', color: 'var(--status-error)' }}
                  >
                    <LogOut size={16} style={{ marginRight: 8 }} />
                    Log out
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </header>

      {showCopilot && (
        <div className="copilot-panel">
          <div className="copilot-header">
            <h3><Sparkles size={16} /> AI Copilot</h3>
            <button className="modal-close" onClick={() => setShowCopilot(false)}>
              <X size={16} />
            </button>
          </div>
          <div className="copilot-body">
            {copilotMessages.map((msg, i) => (
              <div key={i} className={`copilot-message ${msg.role}`}>
                {renderMessageContent(msg.content)}
              </div>
            ))}
          </div>
          <div className="copilot-input">
            <input
              type="text"
              placeholder="Ask about export compliance..."
              value={copilotInput}
              onChange={(e) => setCopilotInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleCopilotSend()}
            />
            <button onClick={handleCopilotSend}>
              <Send size={14} />
            </button>
          </div>
        </div>
      )}
    </>
  );
}
