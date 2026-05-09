import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api.js';
import { useToast } from '../context/ToastContext.jsx';
import { Plus, Users, MessageCircle, X, BookOpen } from 'lucide-react';

const Groups = () => {
  const [groups, setGroups] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [newGroup, setNewGroup] = useState({ name: '', subject: '', description: '' });
  const navigate = useNavigate();
  const { addToast } = useToast();

  const icons = ['⚡', '📐', '🌲', '🔬', '💻', '📊', '🔧', '🧮'];
  const colors = ['#e3f2fd', '#fff3e0', '#e8f8f5', '#fce4ec', '#f3e5f5', '#e0f2f1', '#fff8e1', '#e8eaf6'];

  useEffect(() => {
    fetchGroups();
  }, []);

  const fetchGroups = async () => {
    try {
      const res = await api.get('/groups');
      setGroups(res.data);
    } catch (err) {
      addToast('Failed to load groups', 'error');
    } finally {
      setLoading(false);
    }
  };

  const createGroup = async (e) => {
    e.preventDefault();
    try {
      const randomIcon = icons[Math.floor(Math.random() * icons.length)];
      const randomColor = colors[Math.floor(Math.random() * colors.length)];
      const res = await api.post('/groups', {
        ...newGroup,
        icon: randomIcon,
        color: randomColor
      });
      setGroups([res.data, ...groups]);
      setShowModal(false);
      setNewGroup({ name: '', subject: '', description: '' });
      addToast('Group created successfully!', 'success');
    } catch (err) {
      addToast(err.response?.data?.message || 'Failed to create group', 'error');
    }
  };

  const joinGroup = async (groupId) => {
    try {
      await api.post(`/groups/${groupId}/join`);
      fetchGroups();
      addToast('Joined group successfully!', 'success');
    } catch (err) {
      addToast('Failed to join group', 'error');
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-primary" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-dark">Study Groups</h2>
          <p className="text-gray-500 mt-1">Join subject-based groups and learn together</p>
        </div>
        <button onClick={() => setShowModal(true)} className="btn-primary flex items-center gap-2">
          <Plus size={18} />
          Create Group
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {groups.map((group) => (
          <div key={group._id} className="card group hover:shadow-lg transition-all cursor-pointer">
            <div className="flex items-start justify-between mb-4">
              <div 
                className="w-14 h-14 rounded-2xl flex items-center justify-center text-2xl"
                style={{ backgroundColor: group.color || '#e3f2fd' }}
              >
                {group.icon || '📚'}
              </div>
              <span className="text-xs font-medium px-3 py-1 bg-gray-100 rounded-full text-gray-600">
                {group.subject}
              </span>
            </div>
            
            <h3 className="font-bold text-dark text-lg mb-1">{group.name}</h3>
            <p className="text-sm text-gray-500 mb-4 line-clamp-2">{group.description}</p>
            
            <div className="flex items-center gap-4 text-sm text-gray-400 mb-4">
              <span className="flex items-center gap-1">
                <Users size={14} />
                {group.members?.length || 0} members
              </span>
              <span className="flex items-center gap-1">
                <MessageCircle size={14} />
                {group.messages?.length || 0} messages
              </span>
            </div>

            <div className="flex gap-2">
              <button 
                onClick={() => navigate(`/groups/${group._id}`)}
                className="flex-1 btn-primary text-sm py-2.5"
              >
                Open Chat
              </button>
              <button 
                onClick={(e) => { e.stopPropagation(); joinGroup(group._id); }}
                className="btn-secondary text-sm py-2.5"
              >
                Join
              </button>
            </div>
          </div>
        ))}
      </div>

      {groups.length === 0 && (
        <div className="text-center py-16">
          <BookOpen size={48} className="text-gray-300 mx-auto mb-4" />
          <p className="text-gray-500 font-medium">No groups yet</p>
          <p className="text-sm text-gray-400 mt-1">Create the first study group!</p>
        </div>
      )}

      {/* Create Group Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4 backdrop-blur-sm">
          <div className="bg-white rounded-2xl w-full max-w-md p-6 shadow-2xl animate-in zoom-in-95">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-bold text-dark">Create Study Group</h3>
              <button onClick={() => setShowModal(false)} className="p-2 hover:bg-gray-100 rounded-lg transition-colors">
                <X size={20} />
              </button>
            </div>
            
            <form onSubmit={createGroup} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Group Name</label>
                <input
                  type="text"
                  value={newGroup.name}
                  onChange={(e) => setNewGroup({...newGroup, name: e.target.value})}
                  className="input-field"
                  placeholder="e.g., Digital Electronics"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Subject</label>
                <input
                  type="text"
                  value={newGroup.subject}
                  onChange={(e) => setNewGroup({...newGroup, subject: e.target.value})}
                  className="input-field"
                  placeholder="e.g., Electronics"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Description</label>
                <textarea
                  value={newGroup.description}
                  onChange={(e) => setNewGroup({...newGroup, description: e.target.value})}
                  className="input-field min-h-[80px] resize-none"
                  placeholder="What will you discuss in this group?"
                />
              </div>
              <div className="flex gap-3 pt-2">
                <button type="button" onClick={() => setShowModal(false)} className="flex-1 btn-secondary">
                  Cancel
                </button>
                <button type="submit" className="flex-1 btn-primary">
                  Create Group
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Groups;
