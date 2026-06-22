import React, { useState, useEffect, useRef } from 'react';
import { MessageSquare, User, Clock, Loader2, ChevronRight, Search } from 'lucide-react';
import { motion } from 'framer-motion';
import { io, Socket } from 'socket.io-client';
import api from '../services/api';
import SupportChat from './SupportChat';

interface ChatUser {
  id: string;
  name: string;
  email: string;
  role: string;
  chatMessages: {
    content: string;
    createdAt: string;
  }[];
}

const AdminChatManager = () => {
  const [users, setUsers] = useState<ChatUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedUserId, setSelectedUserId] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const socketRef = useRef<Socket | null>(null);

  useEffect(() => {
    fetchUsers();
    initSocket();
    return () => {
      socketRef.current?.disconnect();
    };
  }, []);

  const initSocket = () => {
    const socket = io(import.meta.env.VITE_API_URL || 'http://localhost:5000');
    socketRef.current = socket;

    socket.on('connect', () => {
      socket.emit('join_admins');
    });

    socket.on('new_message_alert', (data: { userId: string, message: string, timestamp: string }) => {
      setUsers(prev => {
        const userExists = prev.find(u => u.id === data.userId);
        if (userExists) {
          return prev.map(u => u.id === data.userId 
            ? { ...u, chatMessages: [{ content: data.message, createdAt: data.timestamp }] }
            : u
          ).sort((a, b) => {
            const dateA = new Date(a.chatMessages[0]?.createdAt || 0).getTime();
            const dateB = new Date(b.chatMessages[0]?.createdAt || 0).getTime();
            return dateB - dateA;
          });
        } else {
          // If user doesn't exist in list, fetch full list to get user details
          fetchUsers();
          return prev;
        }
      });
    });
  };

  const fetchUsers = async () => {
    try {
      const res = await api.get('/support/chat/users');
      setUsers(res.data);
    } catch (error) {
      console.error('Failed to fetch chat users:', error);
    } finally {
      setLoading(false);
    }
  };

  const filteredUsers = users.filter(u => 
    u.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    u.email.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h4 className="text-xs font-bold text-primary uppercase tracking-widest flex items-center gap-2">
          <MessageSquare size={16} /> Active Chat Streams
        </h4>
        <div className="relative">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-marble/20" />
          <input 
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="FILTER BY IDENTITY..."
            className="bg-surface border border-surface-bright pl-9 pr-4 py-2 rounded-industrial text-[10px] text-marble outline-none focus:border-primary transition-all w-48 uppercase tracking-widest placeholder:text-marble/20"
          />
        </div>
      </div>

      {loading ? (
        <div className="flex items-center gap-2 py-8">
          <Loader2 size={16} className="animate-spin text-primary" />
          <span className="text-[10px] text-marble/40 uppercase tracking-widest">Scanning Communication Channels...</span>
        </div>
      ) : filteredUsers.length === 0 ? (
        <div className="card border-surface-bright text-center py-12">
          <MessageSquare size={32} className="text-marble/10 mx-auto mb-3" />
          <p className="text-marble/40 text-[10px] uppercase tracking-widest">No active chat sessions detected.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredUsers.map((u, i) => (
            <motion.div
              key={u.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
              onClick={() => setSelectedUserId(u.id)}
              className="card border-surface-bright bg-surface-container/20 p-6 hover:border-primary/40 transition-all cursor-pointer group"
            >
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-surface-bright rounded-industrial flex items-center justify-center text-marble/40 group-hover:text-primary transition-colors">
                    <User size={20} />
                  </div>
                  <div>
                    <p className="text-xs font-bold text-marble uppercase">{u.name}</p>
                    <p className="text-[8px] text-marble/40 uppercase tracking-widest">{u.role} • {u.email}</p>
                  </div>
                </div>
                <ChevronRight size={18} className="text-marble/10 group-hover:text-primary group-hover:translate-x-1 transition-all" />
              </div>

              {u.chatMessages[0] && (
                <div className="mt-4 pt-4 border-t border-white/5">
                  <p className="text-[9px] text-marble/60 line-clamp-2 italic leading-relaxed">
                    "{u.chatMessages[0].content}"
                  </p>
                  <div className="flex items-center gap-2 mt-2 opacity-30">
                    <Clock size={10} />
                    <span className="text-[8px] font-bold uppercase tracking-widest">
                      Last Transmission: {new Date(u.chatMessages[0].createdAt).toLocaleTimeString()}
                    </span>
                  </div>
                </div>
              )}
            </motion.div>
          ))}
        </div>
      )}

      {/* Admin Chat Modal */}
      <SupportChat 
        isOpen={!!selectedUserId} 
        onClose={() => setSelectedUserId(null)} 
        targetUserId={selectedUserId || undefined}
      />
    </div>
  );
};

export default AdminChatManager;
