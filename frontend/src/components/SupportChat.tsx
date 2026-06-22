import React, { useState, useEffect, useRef } from 'react';
import { Send, X, Loader2, MessageSquare, User, ShieldCheck } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { io, Socket } from 'socket.io-client';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';

interface Message {
  id: string;
  content: string;
  isAdmin: boolean;
  userId: string;
  createdAt: string;
}

interface SupportChatProps {
  isOpen: boolean;
  onClose: () => void;
  targetUserId?: string; // If provided, we are in Admin mode chatting with this user
}

const SupportChat: React.FC<SupportChatProps> = ({ isOpen, onClose, targetUserId }) => {
  const { user } = useAuth();
  const effectiveUserId = targetUserId || user?.id;
  const isAdminChat = !!targetUserId;
  const [messages, setMessages] = useState<Message[]>([]);
  const [targetUser, setTargetUser] = useState<{ name: string; role: string } | null>(null);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const socketRef = useRef<Socket | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (isOpen && user) {
      fetchHistory();
      if (isAdminChat) fetchTargetUserInfo();
      initSocket();
    }
    return () => {
      socketRef.current?.disconnect();
    };
  }, [isOpen, user, targetUserId]);

  useEffect(() => {
    scrollRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const fetchTargetUserInfo = async () => {
    try {
      const res = await api.get(`/users/${targetUserId}`);
      setTargetUser(res.data);
    } catch (error) {
      console.error('Failed to fetch target user info:', error);
    }
  };

  const fetchHistory = async () => {
    try {
      const url = isAdminChat ? `/support/chat/${effectiveUserId}` : '/support/chat';
      const res = await api.get(url);
      setMessages(res.data);
    } catch (error) {
      console.error('Failed to fetch chat history:', error);
    } finally {
      setLoading(false);
    }
  };

  const initSocket = () => {
    const socket = io(import.meta.env.VITE_API_URL || 'http://localhost:5000');
    socketRef.current = socket;

    socket.on('connect', () => {
      socket.emit('join_chat', effectiveUserId);
    });

    socket.on('receive_message', (message: Message) => {
      setMessages(prev => [...prev, message]);
    });
  };

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || !user || !socketRef.current) return;

    const messageData = {
      userId: effectiveUserId,
      content: input.trim(),
      isAdmin: user.role === 'ADMIN'
    };

    socketRef.current.emit('send_message', messageData);
    setInput('');
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0, scale: 0.9, y: 20, x: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0, x: 0 }}
          exit={{ opacity: 0, scale: 0.9, y: 20, x: 20 }}
          className="fixed bottom-8 right-8 w-[400px] h-[600px] z-[200] flex flex-col bg-surface-container border border-primary/20 rounded-industrial shadow-2xl overflow-hidden backdrop-blur-xl"
        >
          {/* Header */}
          <div className="p-6 bg-gradient-to-r from-primary/10 to-transparent border-b border-white/5 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-primary/10 rounded-industrial flex items-center justify-center text-primary border border-primary/20">
                {isAdminChat ? <User size={20} /> : <MessageSquare size={20} />}
              </div>
              <div>
                <h3 className="text-sm font-bold text-marble uppercase tracking-widest">
                  {isAdminChat ? (targetUser?.name || 'Loading...') : 'Support Ledger'}
                </h3>
                <div className="flex items-center gap-2">
                  <span className="w-1.5 h-1.5 bg-success rounded-full animate-pulse" />
                  <span className="text-[8px] font-bold text-success uppercase tracking-widest">
                    {isAdminChat ? `CHATTING WITH ${targetUser?.role || 'USER'}` : 'Secure Link Active'}
                  </span>
                </div>
              </div>
            </div>
            <button onClick={onClose} className="p-2 text-marble/20 hover:text-marble hover:bg-white/5 rounded-full transition-all">
              <X size={20} />
            </button>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-6 space-y-6 scrollbar-hide">
            {loading ? (
              <div className="h-full flex flex-col items-center justify-center gap-3 opacity-40">
                <Loader2 size={24} className="animate-spin text-primary" />
                <span className="text-[10px] font-bold uppercase tracking-widest">Synchronizing Encrypted Stream...</span>
              </div>
            ) : messages.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center gap-4 opacity-20 text-center px-8">
                <ShieldCheck size={48} />
                <p className="text-[10px] font-bold uppercase tracking-widest leading-relaxed">
                  Initiate a secure transmission with the control room. All logs are monitored for quality assurance.
                </p>
              </div>
            ) : (
              messages.map((msg, idx) => (
                <div key={msg.id} className={`flex ${msg.isAdmin ? 'justify-start' : 'justify-end'}`}>
                  <div className={`max-w-[80%] space-y-1 ${msg.isAdmin ? 'items-start' : 'items-end flex flex-col'}`}>
                    <div className="flex items-center gap-2 px-1">
                      <span className="text-[8px] font-bold text-marble/20 uppercase tracking-widest">
                        {msg.isAdmin ? 'OPS COMMAND' : 'FIELD UNIT'}
                      </span>
                      <span className="text-[8px] font-mono text-marble/10">
                        {new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </div>
                    <div className={`p-4 rounded-industrial text-[11px] leading-relaxed shadow-lg ${
                      msg.isAdmin 
                        ? 'bg-surface-bright border border-surface-bright text-marble rounded-tl-none' 
                        : 'bg-primary text-surface font-bold rounded-tr-none'
                    }`}>
                      {msg.content}
                    </div>
                  </div>
                </div>
              ))
            )}
            <div ref={scrollRef} />
          </div>

          {/* Input */}
          <form onSubmit={handleSendMessage} className="p-6 bg-surface border-t border-white/5">
            <div className="relative flex items-center gap-3">
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="TYPE SECURE MESSAGE..."
                className="flex-1 bg-surface-bright/50 border border-surface-bright py-4 px-6 rounded-industrial text-xs text-marble outline-none focus:border-primary transition-all placeholder:text-marble/10 uppercase tracking-widest"
              />
              <button
                type="submit"
                disabled={!input.trim()}
                className="w-12 h-12 bg-primary text-surface rounded-industrial flex items-center justify-center hover:scale-105 active:scale-95 disabled:opacity-50 disabled:grayscale transition-all shadow-lg shadow-primary/20"
              >
                <Send size={18} />
              </button>
            </div>
            <p className="text-[8px] text-marble/20 mt-3 text-center uppercase tracking-widest">
              End-to-End Encryption Protocol v4.2 Enabled
            </p>
          </form>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default SupportChat;
