import { useState, useEffect, useRef, useCallback } from 'react';
import { useAuth } from '../context/AuthContext';
import { useLocation, useNavigate } from 'react-router-dom';
import messageService from '../services/messageService';
import LoadingSpinner from '../components/common/LoadingSpinner';
import { MessageSquare, Send, User, ArrowLeft } from 'lucide-react';
import toast from 'react-hot-toast';

const Messages = () => {
  const { user } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const navigateState = location.state;
  
  const [conversations, setConversations] = useState([]);
  const [activeChat, setActiveChat] = useState(null);
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [loadingMessages, setLoadingMessages] = useState(false);
  
  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);
  const messagesContainerRef = useRef(null);
  const pollInterval = useRef(null);
  const shouldScrollRef = useRef(false);
  const prevMessagesLength = useRef(0);

  // Initial load
  useEffect(() => {
    loadConversations();
    return () => {
      if (pollInterval.current) clearInterval(pollInterval.current);
    };
  }, []);

  // Handle navigation from other pages
  useEffect(() => {
    if (navigateState?.startChatWith) {
      const startChat = async () => {
        // Wait for conversations to load
        if (conversations.length === 0) return;
        
        const conv = conversations.find(c => c.other_user_id === navigateState.startChatWith);
        if (conv) {
          await selectConversation(conv);
        } else {
          // Create a temporary conversation object
          const tempConv = {
            other_user_id: navigateState.startChatWith,
            other_user_name: 'User ' + navigateState.startChatWith,
            other_user_photo: null,
            last_message: '',
            unread_count: 0
          };
          await selectConversation(tempConv);
        }
        // Clear state
        navigate(location.pathname, { replace: true });
      };
      startChat();
    }
  }, [navigateState, conversations]);

  // Scroll only when needed
  useEffect(() => {
    if (shouldScrollRef.current && messages.length > prevMessagesLength.current) {
      scrollToBottom();
      shouldScrollRef.current = false;
    }
    prevMessagesLength.current = messages.length;
  }, [messages]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const loadConversations = async () => {
    try {
      setLoading(true);
      const res = await messageService.getConversations();
      const convs = res.data.data || [];
      setConversations(convs);
    } catch (err) {
      console.error('Failed to load conversations:', err);
      toast.error('Failed to load conversations');
    } finally {
      setLoading(false);
    }
  };

  const selectConversation = async (conv) => {
    setActiveChat(conv);
    setLoadingMessages(true);
    setMessages([]);
    shouldScrollRef.current = true;
    
    try {
      const res = await messageService.getConversation(conv.other_user_id);
      const msgs = res.data.data || [];
      setMessages(msgs);
      prevMessagesLength.current = msgs.length;
    } catch (err) {
      console.error('Failed to load messages:', err);
      toast.error('Failed to load messages');
    } finally {
      setLoadingMessages(false);
      // Focus input after loading
      setTimeout(() => inputRef.current?.focus(), 100);
    }
  };

  const refreshMessages = async () => {
    if (!activeChat) return;
    
    try {
      const res = await messageService.getConversation(activeChat.other_user_id);
      const newMessages = res.data.data || [];
      
      // Only update if there are new messages
      if (newMessages.length > messages.length) {
        setMessages(newMessages);
        // Only auto-scroll if user was already at bottom
        const container = messagesContainerRef.current;
        if (container) {
          const isNearBottom = container.scrollHeight - container.scrollTop - container.clientHeight < 100;
          if (isNearBottom) {
            shouldScrollRef.current = true;
          }
        }
      }
    } catch (err) {
      console.error('Refresh failed:', err);
    }
  };

  // Poll for new messages
  useEffect(() => {
    if (activeChat) {
      pollInterval.current = setInterval(refreshMessages, 5000); // Poll every 5 seconds
    }
    return () => {
      if (pollInterval.current) clearInterval(pollInterval.current);
    };
  }, [activeChat, messages.length]);

  const sendMessage = async (e) => {
    e.preventDefault();
    if (!newMessage.trim() || !activeChat || sending) return;

    const messageText = newMessage.trim();
    setNewMessage('');
    setSending(true);
    shouldScrollRef.current = true; // Will scroll after sending

    // Optimistically add message
    const optimisticMsg = {
      id: 'temp-' + Date.now(),
      sender_id: user.id,
      receiver_id: activeChat.other_user_id,
      message: messageText,
      created_at: new Date().toISOString(),
      sender_name: user.name,
      sender_photo: user.profile_photo,
    };
    setMessages(prev => [...prev, optimisticMsg]);

    try {
      await messageService.send({
        receiver_id: activeChat.other_user_id,
        message: messageText,
      });
      
      // Refresh to get real message
      await refreshMessages();
      loadConversations(); // Update conversation list
    } catch (err) {
      console.error('Send failed:', err);
      toast.error('Failed to send message');
      // Remove optimistic message on error
      setMessages(prev => prev.filter(m => m.id !== optimisticMsg.id));
    } finally {
      setSending(false);
      inputRef.current?.focus();
    }
  };

  const formatTime = (dateString) => {
    if (!dateString) return '';
    const date = new Date(dateString);
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  const formatDate = (dateString) => {
    if (!dateString) return '';
    const date = new Date(dateString);
    const today = new Date();
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);
    
    if (date.toDateString() === today.toDateString()) return 'Today';
    if (date.toDateString() === yesterday.toDateString()) return 'Yesterday';
    return date.toLocaleDateString();
  };

  // Group messages by date
  const groupedMessages = messages.reduce((groups, msg) => {
    const date = formatDate(msg.created_at);
    if (!groups[date]) groups[date] = [];
    groups[date].push(msg);
    return groups;
  }, {});

  if (loading) {
    return (
      <div className="max-w-5xl mx-auto px-4 py-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-6">Messages</h1>
        <LoadingSpinner />
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold text-gray-900 mb-6 flex items-center gap-3">
        <MessageSquare className="text-primary-600" />
        Messages
      </h1>

      <div className="card overflow-hidden" style={{ height: '600px' }}>
        <div className="grid grid-cols-1 md:grid-cols-3 h-full">
          
          {/* Conversations List */}
          <div className="border-r border-gray-200 bg-gray-50 flex flex-col h-full">
            <div className="p-4 border-b border-gray-200 bg-white">
              <h2 className="font-semibold text-gray-700">Conversations</h2>
            </div>

            <div className="flex-1 overflow-y-auto">
              {conversations.length === 0 ? (
                <div className="p-8 text-center text-gray-400">
                  <MessageSquare size={48} className="mx-auto mb-3 opacity-30" />
                  <p>No conversations yet</p>
                  <p className="text-sm mt-2">Browse listings and contact sellers</p>
                </div>
              ) : (
                <div className="divide-y divide-gray-100">
                  {conversations.map((conv) => (
                    <button
                      key={conv.other_user_id}
                      onClick={() => selectConversation(conv)}
                      className={`w-full p-4 text-left hover:bg-white transition flex items-center gap-3
                        ${activeChat?.other_user_id === conv.other_user_id 
                          ? 'bg-white border-l-4 border-primary-500 shadow-sm' 
                          : ''}`}
                    >
                      <div className="w-12 h-12 bg-primary-100 text-primary-700 rounded-full flex items-center justify-center font-bold text-lg shrink-0">
                        {conv.other_user_name?.charAt(0)?.toUpperCase()}
                      </div>
                      
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between">
                          <p className="font-medium text-sm text-gray-900 truncate">
                            {conv.other_user_name}
                          </p>
                          {conv.unread_count > 0 && (
                            <span className="bg-primary-600 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center shrink-0">
                              {conv.unread_count}
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-gray-500 truncate mt-0.5">
                          {conv.last_sender_id === user.id ? 'You: ' : ''}
                          {conv.last_message}
                        </p>
                        <p className="text-xs text-gray-400 mt-0.5">
                          {formatTime(conv.last_message_time)}
                        </p>
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Chat Window */}
          <div className="md:col-span-2 flex flex-col bg-white h-full">
            {!activeChat ? (
              <div className="flex-1 flex flex-col items-center justify-center text-gray-400 p-8">
                <MessageSquare size={64} className="mb-4 opacity-20" />
                <p className="text-lg font-medium">Select a conversation</p>
                <p className="text-sm">Choose a conversation to start chatting</p>
              </div>
            ) : (
              <>
                {/* Chat Header */}
                <div className="p-4 border-b border-gray-100 flex items-center gap-3 bg-white shrink-0">
                  <button 
                    onClick={() => setActiveChat(null)}
                    className="md:hidden p-2 -ml-2 text-gray-400 hover:text-gray-600"
                  >
                    <ArrowLeft size={20} />
                  </button>
                  
                  <div className="w-10 h-10 bg-primary-100 text-primary-700 rounded-full flex items-center justify-center font-bold">
                    {activeChat.other_user_name?.charAt(0)?.toUpperCase()}
                  </div>
                  
                  <div className="flex-1">
                    <p className="font-semibold text-gray-900">{activeChat.other_user_name}</p>
                    <p className="text-xs text-gray-500">
                      {activeChat.unread_count > 0 ? `${activeChat.unread_count} unread` : 'Active'}
                    </p>
                  </div>
                </div>

                {/* Messages - Fixed scrolling */}
                <div 
                  ref={messagesContainerRef}
                  className="flex-1 overflow-y-auto p-4 space-y-4 bg-gray-50"
                >
                  {loadingMessages ? (
                    <div className="flex items-center justify-center h-full">
                      <LoadingSpinner size="sm" />
                    </div>
                  ) : messages.length === 0 ? (
                    <div className="text-center text-gray-400 py-8">
                      <p>No messages yet</p>
                      <p className="text-sm">Start the conversation!</p>
                    </div>
                  ) : (
                    Object.entries(groupedMessages).map(([date, msgs]) => (
                      <div key={date}>
                        <div className="flex items-center justify-center my-4">
                          <span className="text-xs text-gray-400 bg-gray-200 px-3 py-1 rounded-full">
                            {date}
                          </span>
                        </div>
                        
                        {msgs.map((msg, idx) => {
                          const isMine = msg.sender_id === user.id;
                          
                          return (
                            <div
                              key={msg.id || idx}
                              className={`flex ${isMine ? 'justify-end' : 'justify-start'} mb-3`}
                            >
                              <div
                                className={`max-w-[75%] px-4 py-2.5 rounded-2xl text-sm shadow-sm
                                  ${isMine
                                    ? 'bg-primary-600 text-white rounded-br-sm'
                                    : 'bg-white text-gray-800 rounded-bl-sm border border-gray-200'
                                  }`}
                              >
                                <p>{msg.message}</p>
                                <p className={`text-xs mt-1 ${isMine ? 'text-primary-200' : 'text-gray-400'}`}>
                                  {formatTime(msg.created_at)}
                                </p>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    ))
                  )}
                  <div ref={messagesEndRef} />
                </div>

                {/* Input - Fixed at bottom */}
                <form onSubmit={sendMessage} className="p-4 border-t border-gray-100 bg-white shrink-0">
                  <div className="flex gap-2">
                    <input
                      ref={inputRef}
                      type="text"
                      placeholder="Type a message..."
                      value={newMessage}
                      onChange={(e) => setNewMessage(e.target.value)}
                      className="input-field flex-1"
                      disabled={sending}
                    />
                    <button
                      type="submit"
                      disabled={sending || !newMessage.trim()}
                      className="btn-primary !px-4 flex items-center gap-2 disabled:opacity-50"
                    >
                      {sending ? (
                        <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                      ) : (
                        <Send size={18} />
                      )}
                    </button>
                  </div>
                </form>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Messages;
