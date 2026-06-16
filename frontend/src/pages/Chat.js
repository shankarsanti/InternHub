import React, { useState, useEffect, useRef, useCallback } from 'react';
import axios from 'axios';
import { io } from 'socket.io-client';
import { useAuth } from '../context/AuthContext';
import '../styles/chat.css';

const API = 'http://localhost:5001/api/chat';
const SOCKET_URL = 'http://localhost:5001';

const MOCK_CONVS = [
  { id: 1, otherUserId: 101, otherUserName: 'Tech Corp', otherUserRole: 'company', lastMessage: 'Welcome to the internship program!', lastMessageTime: new Date().toISOString(), lastMessageType: 'text', unreadCount: 1 },
  { id: 2, otherUserId: 2, otherUserName: 'Bob Smith', otherUserRole: 'student', lastMessage: 'Hey, how\'s the project going?', lastMessageTime: new Date(Date.now() - 3600000).toISOString(), lastMessageType: 'text', unreadCount: 0 }
];
const MOCK_MSGS = {
  1: [
    { id: 1, conversationId: 1, senderId: 101, content: 'Welcome to the internship program! We\'re excited to have you.', messageType: 'text', createdAt: new Date(Date.now() - 86400000).toISOString() },
    { id: 2, conversationId: 1, senderId: 1, content: 'Thank you! I\'m looking forward to starting.', messageType: 'text', createdAt: new Date(Date.now() - 82800000).toISOString() },
    { id: 3, conversationId: 1, senderId: 101, content: 'Your first task is ready on the Tasks page. Let me know if you have questions!', messageType: 'text', createdAt: new Date(Date.now() - 3600000).toISOString() }
  ],
  2: [
    { id: 4, conversationId: 2, senderId: 2, content: 'Hey, how\'s the project going?', messageType: 'text', createdAt: new Date(Date.now() - 7200000).toISOString() },
    { id: 5, conversationId: 2, senderId: 1, content: 'Going great! Almost done with the API integration.', messageType: 'text', createdAt: new Date(Date.now() - 3600000).toISOString() }
  ]
};
let useMock = false;

const Chat = () => {
  const { user } = useAuth();
  const [socket, setSocket] = useState(null);
  const [conversations, setConversations] = useState([]);
  const [activeConv, setActiveConv] = useState(null);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [typing, setTyping] = useState(null);
  const [onlineUsers, setOnlineUsers] = useState([]);
  const [showNewChat, setShowNewChat] = useState(false);
  const [partners, setPartners] = useState([]);
  const [partnerSearch, setPartnerSearch] = useState('');
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef(null);
  const fileInputRef = useRef(null);
  const typingTimeoutRef = useRef(null);
  const inputRef = useRef(null);

  // Initialize Socket.io connection
  useEffect(() => {
    if (!user) return;

    const token = localStorage.getItem('token');
    try {
      const newSocket = io(SOCKET_URL, { auth: { token }, timeout: 3000, reconnectionAttempts: 2 });

      newSocket.on('connect', () => {
        console.log('[Chat] Socket connected');
        newSocket.emit('get_online_users');
      });

      newSocket.on('online_users', (users) => setOnlineUsers(users));
      newSocket.on('user_online', ({ userId }) => {
        setOnlineUsers(prev => [...new Set([...prev, userId])]);
      });
      newSocket.on('user_offline', ({ userId }) => {
        setOnlineUsers(prev => prev.filter(id => id !== userId));
      });

      newSocket.on('connect_error', () => {
        console.warn('[Chat] Socket unavailable, using demo mode');
        useMock = true;
        newSocket.disconnect();
      });

      setSocket(newSocket);

      return () => { newSocket.disconnect(); };
    } catch {
      useMock = true;
    }
  }, [user]);

  // Listen for new messages
  useEffect(() => {
    if (!socket) return;

    const handleNewMessage = (message) => {
      setMessages(prev => {
        if (prev.some(m => m.id === message.id)) return prev;
        return [...prev, message];
      });
      // Update conversation list
      loadConversations();
    };

    const handleTyping = ({ userId: typingUserId }) => {
      if (typingUserId !== user?.id) {
        setTyping(typingUserId);
      }
    };

    const handleStopTyping = () => {
      setTyping(null);
    };

    const handleNotification = (data) => {
      loadConversations();
    };

    socket.on('new_message', handleNewMessage);
    socket.on('user_typing', handleTyping);
    socket.on('user_stop_typing', handleStopTyping);
    socket.on('message_notification', handleNotification);

    return () => {
      socket.off('new_message', handleNewMessage);
      socket.off('user_typing', handleTyping);
      socket.off('user_stop_typing', handleStopTyping);
      socket.off('message_notification', handleNotification);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [socket, user]);

  // Load conversations
  const loadConversations = useCallback(async () => {
    try {
      const res = await axios.get(`${API}/conversations`);
      setConversations(res.data.data || []);
    } catch {
      useMock = true;
      setConversations(MOCK_CONVS);
    }
  }, []);

  useEffect(() => {
    if (user) loadConversations();
  }, [user, loadConversations]);

  // Load messages when active conversation changes
  useEffect(() => {
    if (!activeConv) return;

    const loadMessages = async () => {
      setLoading(true);
      try {
        if (useMock) throw new Error('mock');
        const res = await axios.get(`${API}/messages/${activeConv.id}`);
        setMessages(res.data.data || []);
      } catch {
        setMessages(MOCK_MSGS[activeConv.id] || []);
      } finally {
        setLoading(false);
      }
    };

    loadMessages();

    if (socket && socket.connected) {
      socket.emit('join_conversation', activeConv.id);
      socket.emit('mark_read', { conversationId: activeConv.id });
    }

    return () => {
      if (socket && socket.connected) socket.emit('leave_conversation', activeConv.id);
    };
  }, [activeConv, socket]);

  // Auto-scroll to bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // Send message
  const sendMessage = () => {
    if (!input.trim() || !activeConv) return;

    if (socket && socket.connected) {
      socket.emit('send_message', { conversationId: activeConv.id, content: input.trim(), messageType: 'text' });
      socket.emit('stop_typing', { conversationId: activeConv.id });
    } else {
      // Mock send
      const newMsg = { id: Date.now(), conversationId: activeConv.id, senderId: user.id, content: input.trim(), messageType: 'text', createdAt: new Date().toISOString() };
      setMessages(prev => [...prev, newMsg]);
      if (MOCK_MSGS[activeConv.id]) MOCK_MSGS[activeConv.id].push(newMsg);
    }

    setInput('');
    inputRef.current?.focus();
  };

  // Handle typing indicator
  const handleInputChange = (e) => {
    setInput(e.target.value);

    if (socket && activeConv) {
      socket.emit('typing', { conversationId: activeConv.id });
      clearTimeout(typingTimeoutRef.current);
      typingTimeoutRef.current = setTimeout(() => {
        socket.emit('stop_typing', { conversationId: activeConv.id });
      }, 1500);
    }
  };

  // Handle Enter key
  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  // Send file
  const handleFileUpload = async (e) => {
    const file = e.target.files[0];
    if (!file || !activeConv) return;

    const formData = new FormData();
    formData.append('chatFile', file);
    formData.append('conversationId', activeConv.id);

    try {
      await axios.post(`${API}/messages/file`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });

      // Reload messages to show the file (already saved by REST endpoint)
      const res = await axios.get(`${API}/messages/${activeConv.id}`);
      setMessages(res.data.data || []);
      loadConversations();
    } catch (err) {
      console.error('File upload failed:', err);
    }

    e.target.value = '';
  };

  // Start new conversation
  const startNewConversation = async (partnerId) => {
    try {
      const res = await axios.post(`${API}/conversations`, { otherUserId: partnerId });
      const conv = res.data.data;
      setShowNewChat(false);
      loadConversations();
      const partnerInfo = partners.find(p => p.id === partnerId);
      setActiveConv({ ...conv, otherUserId: partnerId, otherUserName: partnerInfo?.fullName || 'User', otherUserRole: partnerInfo?.role || 'student' });
    } catch {
      // Mock new conversation
      const partnerInfo = partners.find(p => p.id === partnerId);
      const newConv = { id: Date.now(), otherUserId: partnerId, otherUserName: partnerInfo?.fullName || 'User', otherUserRole: partnerInfo?.role || 'student', lastMessage: '', lastMessageTime: new Date().toISOString(), unreadCount: 0 };
      MOCK_CONVS.push(newConv);
      MOCK_MSGS[newConv.id] = [];
      setShowNewChat(false);
      setConversations([...MOCK_CONVS]);
      setActiveConv(newConv);
    }
  };

  const loadPartners = async () => {
    try {
      const res = await axios.get(`${API}/partners`);
      setPartners(res.data.data || []);
    } catch {
      setPartners([
        { id: 101, fullName: 'Tech Corp', role: 'company', email: 'company@example.com' },
        { id: 2, fullName: 'Bob Smith', role: 'student', email: 'bob@example.com' },
        { id: 3, fullName: 'Carol White', role: 'student', email: 'carol@example.com' }
      ]);
    }
  };

  const openNewChat = () => {
    loadPartners();
    setShowNewChat(true);
    setPartnerSearch('');
  };

  // Helpers
  const formatTime = (dateStr) => {
    if (!dateStr) return '';
    const d = new Date(dateStr);
    return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  const formatDate = (dateStr) => {
    if (!dateStr) return '';
    const d = new Date(dateStr);
    const today = new Date();
    if (d.toDateString() === today.toDateString()) return 'Today';
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);
    if (d.toDateString() === yesterday.toDateString()) return 'Yesterday';
    return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  };

  const formatFileSize = (bytes) => {
    if (!bytes) return '';
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1048576) return (bytes / 1024).toFixed(1) + ' KB';
    return (bytes / 1048576).toFixed(1) + ' MB';
  };

  const getFileIcon = (fileName) => {
    if (!fileName) return '📎';
    const ext = fileName.split('.').pop().toLowerCase();
    if (['jpg','jpeg','png','gif','webp'].includes(ext)) return '🖼️';
    if (['pdf'].includes(ext)) return '📄';
    if (['doc','docx'].includes(ext)) return '📝';
    if (['xls','xlsx'].includes(ext)) return '📊';
    if (['zip','rar','7z'].includes(ext)) return '📦';
    return '📎';
  };

  const getAvatarClass = (role) => {
    return `chat-conv-avatar ${role || 'student'}`;
  };

  const getInitial = (name) => {
    return name?.charAt(0)?.toUpperCase() || '?';
  };

  // Group messages by date
  const groupedMessages = messages.reduce((groups, msg) => {
    const date = formatDate(msg.createdAt);
    if (!groups[date]) groups[date] = [];
    groups[date].push(msg);
    return groups;
  }, {});

  const filteredPartners = partners.filter(p =>
    p.fullName?.toLowerCase().includes(partnerSearch.toLowerCase())
  );

  return (
    <div className="chat-page">
      {/* Sidebar */}
      <div className={`chat-sidebar ${activeConv ? 'hidden' : ''}`}>
        <div className="chat-sidebar-header">
          <h2>💬 Messages</h2>
          <button className="chat-new-btn" onClick={openNewChat}>
            ✨ New Conversation
          </button>
        </div>

        <div className="chat-conv-list">
          {conversations.length === 0 ? (
            <div className="chat-no-partners">
              No conversations yet. Start a new one!
            </div>
          ) : (
            conversations.map(conv => (
              <div
                key={conv.id}
                className={`chat-conv-item ${activeConv?.id === conv.id ? 'active' : ''}`}
                onClick={() => setActiveConv(conv)}
              >
                <div className={getAvatarClass(conv.otherUserRole)}>
                  {getInitial(conv.otherUserName)}
                  {onlineUsers.includes(conv.otherUserId) && (
                    <span className="chat-online-dot"></span>
                  )}
                </div>
                <div className="chat-conv-info">
                  <div className="chat-conv-name">{conv.otherUserName}</div>
                  <div className="chat-conv-last">
                    {conv.lastMessageType === 'file' ? '📎 File' : (conv.lastMessage || 'No messages yet')}
                  </div>
                </div>
                <div className="chat-conv-meta">
                  <span className="chat-conv-time">{formatTime(conv.lastMessageTime)}</span>
                  {conv.unreadCount > 0 && (
                    <span className="chat-unread-badge">{conv.unreadCount}</span>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Main Chat Area */}
      <div className="chat-main">
        {!activeConv ? (
          <div className="chat-empty">
            <div className="chat-empty-icon">💬</div>
            <h3>Select a Conversation</h3>
            <p>Choose from your conversations or start a new one</p>
          </div>
        ) : (
          <>
            {/* Header */}
            <div className="chat-main-header">
              <button
                className="chat-icon-btn chat-back-btn"
                onClick={() => setActiveConv(null)}
              >
                ←
              </button>
              <div className={getAvatarClass(activeConv.otherUserRole)}>
                {getInitial(activeConv.otherUserName)}
                {onlineUsers.includes(activeConv.otherUserId) && (
                  <span className="chat-online-dot"></span>
                )}
              </div>
              <div className="chat-main-header-info">
                <h3>{activeConv.otherUserName}</h3>
                <p className={onlineUsers.includes(activeConv.otherUserId) ? 'chat-status-online' : ''}>
                  {onlineUsers.includes(activeConv.otherUserId) ? '● Online' : 'Offline'}
                </p>
              </div>
            </div>

            {/* Messages */}
            <div className="chat-messages">
              {loading ? (
                <div className="chat-empty">
                  <p>Loading messages...</p>
                </div>
              ) : messages.length === 0 ? (
                <div className="chat-empty">
                  <div className="chat-empty-icon">👋</div>
                  <h3>Start the conversation</h3>
                  <p>Say hello to {activeConv.otherUserName}!</p>
                </div>
              ) : (
                Object.entries(groupedMessages).map(([date, msgs]) => (
                  <React.Fragment key={date}>
                    <div className="chat-date-divider">
                      <span>{date}</span>
                    </div>
                    {msgs.map(msg => (
                      <div
                        key={msg.id}
                        className={`chat-msg ${msg.senderId === user.id ? 'sent' : 'received'}`}
                      >
                        <div className="chat-msg-bubble">
                          {msg.messageType === 'file' ? (
                            <div className="chat-file-msg">
                              <span className="chat-file-icon">{getFileIcon(msg.fileName)}</span>
                              <div className="chat-file-info">
                                <div className="chat-file-name">{msg.fileName}</div>
                                <div className="chat-file-size">{formatFileSize(msg.fileSize)}</div>
                              </div>
                              <a
                                href={`http://localhost:5001${msg.content}`}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="chat-file-download"
                              >
                                Download
                              </a>
                            </div>
                          ) : (
                            msg.content
                          )}
                          <div className="chat-msg-time">{formatTime(msg.createdAt)}</div>
                        </div>
                      </div>
                    ))}
                  </React.Fragment>
                ))
              )}

              {typing && (
                <div className="chat-typing">
                  {activeConv.otherUserName} is typing...
                </div>
              )}

              <div ref={messagesEndRef} />
            </div>

            {/* Input */}
            <div className="chat-input-area">
              <input
                type="file"
                ref={fileInputRef}
                className="chat-file-input"
                onChange={handleFileUpload}
              />
              <button
                className="chat-icon-btn"
                onClick={() => fileInputRef.current?.click()}
                title="Attach file"
              >
                📎
              </button>
              <textarea
                ref={inputRef}
                className="chat-input-box"
                placeholder="Type a message..."
                value={input}
                onChange={handleInputChange}
                onKeyDown={handleKeyDown}
                rows={1}
              />
              <button
                className="chat-send-btn"
                onClick={sendMessage}
                disabled={!input.trim()}
                title="Send message"
              >
                ➤
              </button>
            </div>
          </>
        )}
      </div>

      {/* New Conversation Modal */}
      {showNewChat && (
        <div className="chat-modal-overlay" onClick={() => setShowNewChat(false)}>
          <div className="chat-modal" onClick={e => e.stopPropagation()}>
            <h3>✨ New Conversation</h3>
            <input
              className="chat-modal-search"
              type="text"
              placeholder="Search by name..."
              value={partnerSearch}
              onChange={e => setPartnerSearch(e.target.value)}
              autoFocus
            />
            <div className="chat-partner-list">
              {filteredPartners.length === 0 ? (
                <div className="chat-no-partners">
                  {partners.length === 0
                    ? 'No available chat partners found.'
                    : 'No matches found.'}
                </div>
              ) : (
                filteredPartners.map(p => (
                  <div
                    key={p.id}
                    className="chat-partner-item"
                    onClick={() => startNewConversation(p.id)}
                  >
                    <div className={`chat-partner-avatar ${p.role || 'student'}`}>
                      {getInitial(p.fullName)}
                    </div>
                    <div className="chat-partner-info">
                      <h4>{p.fullName}</h4>
                      <p>{p.role} • {p.email}</p>
                    </div>
                  </div>
                ))
              )}
            </div>
            <button className="chat-modal-close" onClick={() => setShowNewChat(false)}>
              Cancel
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default Chat;
