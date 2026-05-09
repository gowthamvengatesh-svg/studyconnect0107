import { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { io } from 'socket.io-client';
import api from '../services/api.js';
import { ArrowLeft, Send, Users, MoreVertical, Paperclip, X, FileText, Image as ImageIcon, PenTool } from 'lucide-react';

const GroupChat = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [group, setGroup] = useState(null);
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [selectedFile, setSelectedFile] = useState(null);
  const [socket, setSocket] = useState(null);
  const [loading, setLoading] = useState(true);
  
  const messagesEndRef = useRef(null);
  const fileInputRef = useRef(null);

  useEffect(() => {
    const newSocket = io('http://localhost:5000');
    setSocket(newSocket);
    
    newSocket.emit('join-group', id);
    
    newSocket.on('new-message', (message) => {
      setMessages((prev) => [...prev, message]);
    });

    return () => {
      newSocket.emit('leave-group', id);
      newSocket.close();
    };
  }, [id]);

  useEffect(() => {
    fetchGroupAndMessages();
  }, [id]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const fetchGroupAndMessages = async () => {
    try {
      const [groupRes, messagesRes] = await Promise.all([
        api.get('/groups'),
        api.get(`/groups/${id}/messages`)
      ]);
      const foundGroup = groupRes.data.find(g => g._id === id);
      setGroup(foundGroup);
      setMessages(messagesRes.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleFileSelect = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    if (file.size > 10 * 1024 * 1024) {
      alert('File size must be under 10MB');
      return;
    }

    const reader = new FileReader();
    reader.onloadend = () => {
      setSelectedFile({
        name: file.name,
        type: file.type,
        base64: reader.result
      });
    };
    reader.readAsDataURL(file);
    
    // Reset input
    e.target.value = '';
  };

  const sendMessage = async (e) => {
    e.preventDefault();
    if ((!newMessage.trim() && !selectedFile) || !socket) return;

    try {
      const payload = {
        content: newMessage,
        groupId: id,
        file: selectedFile?.base64,
        fileName: selectedFile?.name
      };

      const res = await api.post('/messages', payload);
      
      socket.emit('send-message', {
        groupId: id,
        message: res.data
      });
      
      setNewMessage('');
      setSelectedFile(null);
    } catch (err) {
      console.error(err);
    }
  };

  const formatTime = (date) => {
    return new Date(date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-primary" />
      </div>
    );
  }

  return (
    <div className="h-[calc(100vh-140px)] bg-white rounded-2xl border border-gray-200 flex flex-col overflow-hidden">
      {/* Chat Header */}
      <div className="px-6 py-4 border-b border-gray-100 flex items-center gap-4 bg-gray-50/50">
        <button 
          onClick={() => navigate('/groups')}
          className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
        >
          <ArrowLeft size={20} className="text-gray-600" />
        </button>
        
        <div 
          className="w-10 h-10 rounded-xl flex items-center justify-center text-xl"
          style={{ backgroundColor: group?.color || '#e3f2fd' }}
        >
          {group?.icon || '📚'}
        </div>
        
        <div className="flex-1">
          <h3 className="font-bold text-dark">{group?.name}</h3>
          <div className="flex items-center gap-1 text-xs text-gray-400">
            <Users size={12} />
            <span>{group?.members?.length || 0} members</span>
          </div>
        </div>
        
        <button className="p-2 hover:bg-gray-100 rounded-lg" onClick={() => navigate(`/whiteboard/${id}`)}>
          <PenTool size={20} className="text-gray-400" />
        </button>
        <button className="p-2 hover:bg-gray-100 rounded-lg">
          <MoreVertical size={20} className="text-gray-400" />
        </button>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-6 space-y-4">
        {messages.length === 0 && (
          <div className="text-center py-12">
            <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <span className="text-2xl">💬</span>
            </div>
            <p className="text-gray-500 font-medium">No messages yet</p>
            <p className="text-sm text-gray-400 mt-1">Be the first to start the conversation!</p>
          </div>
        )}
        
        {messages.map((msg, idx) => {
          const isOwn = msg.sender?._id === JSON.parse(localStorage.getItem('user') || '{}')?._id;
          const showSender = idx === 0 || messages[idx - 1]?.sender?._id !== msg.sender?._id;
          
          return (
            <div key={msg._id || idx} className={`flex ${isOwn ? 'justify-end' : 'justify-start'}`}>
              <div className={`max-w-[70%] ${isOwn ? 'order-2' : 'order-1'}`}>
                {showSender && !isOwn && (
                  <p className="text-xs font-semibold text-gray-500 mb-1 ml-1">
                    {msg.sender?.name || 'Unknown'}
                  </p>
                )}
                
                <div 
                  className={`px-4 py-3 rounded-2xl text-sm leading-relaxed flex flex-col gap-2 ${
                    isOwn 
                      ? 'bg-primary text-white rounded-br-md' 
                      : 'bg-gray-100 text-gray-800 rounded-bl-md'
                  }`}
                >
                  {/* Render File Attachment if present */}
                  {msg.file && (
                    <div className="mb-1 rounded-lg overflow-hidden">
                      {msg.file.startsWith('data:image') ? (
                        <img src={msg.file} alt={msg.fileName} className="max-w-full max-h-64 object-contain rounded-lg" />
                      ) : (
                        <a 
                          href={msg.file} 
                          download={msg.fileName}
                          className={`flex items-center gap-2 p-3 rounded-lg border ${isOwn ? 'bg-white/10 border-white/20 text-white hover:bg-white/20' : 'bg-white border-gray-200 text-dark hover:bg-gray-50'} transition-colors`}
                        >
                          <FileText size={24} className={isOwn ? 'text-white' : 'text-primary'} />
                          <div className="flex-1 truncate">
                            <p className="font-semibold text-sm truncate">{msg.fileName}</p>
                            <p className="text-xs opacity-70">Click to download</p>
                          </div>
                        </a>
                      )}
                    </div>
                  )}
                  
                  {/* Render Text Content */}
                  {msg.content && <span>{msg.content}</span>}
                </div>
                
                <p className={`text-xs text-gray-400 mt-1 ${isOwn ? 'text-right' : 'text-left'}`}>
                  {formatTime(msg.createdAt)}
                </p>
              </div>
            </div>
          );
        })}
        <div ref={messagesEndRef} />
      </div>

      {/* Input Area */}
      <div className="px-6 py-4 border-t border-gray-100 bg-white">
        {/* File Preview */}
        {selectedFile && (
          <div className="mb-3 p-3 bg-gray-50 border border-gray-200 rounded-xl flex items-center justify-between">
            <div className="flex items-center gap-3 overflow-hidden">
              {selectedFile.type.startsWith('image/') ? (
                <img src={selectedFile.base64} alt="Preview" className="w-10 h-10 object-cover rounded-lg" />
              ) : (
                <div className="w-10 h-10 bg-primary/10 rounded-lg flex items-center justify-center text-primary">
                  <FileText size={20} />
                </div>
              )}
              <div className="truncate">
                <p className="text-sm font-semibold text-dark truncate">{selectedFile.name}</p>
                <p className="text-xs text-gray-500">Ready to send</p>
              </div>
            </div>
            <button 
              onClick={() => setSelectedFile(null)}
              className="p-1.5 hover:bg-gray-200 rounded-lg text-gray-500 transition-colors"
            >
              <X size={16} />
            </button>
          </div>
        )}

        <form onSubmit={sendMessage} className="flex items-end gap-3">
          <input 
            type="file" 
            ref={fileInputRef} 
            onChange={handleFileSelect} 
            className="hidden" 
          />
          
          <button 
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="p-3 bg-gray-100 hover:bg-gray-200 text-gray-600 rounded-xl transition-colors shrink-0"
            title="Attach file"
          >
            <Paperclip size={20} />
          </button>
          
          <input
            type="text"
            value={newMessage}
            onChange={(e) => setNewMessage(e.target.value)}
            placeholder="Type your message..."
            className="flex-1 input-field py-3"
          />
          
          <button 
            type="submit"
            disabled={(!newMessage.trim() && !selectedFile)}
            className="p-3 bg-primary hover:bg-primary-dark text-white rounded-xl transition-colors disabled:opacity-50 disabled:cursor-not-allowed shrink-0"
          >
            <Send size={20} />
          </button>
        </form>
      </div>
    </div>
  );
};

export default GroupChat;
