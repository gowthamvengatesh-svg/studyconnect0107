import { useState, useRef, useEffect } from 'react';
import api from '../services/api.js';
import { Send, Bot, User, Sparkles, Lightbulb } from 'lucide-react';

const AITutor = () => {
  const [messages, setMessages] = useState([
    {
      _id: 'welcome',
      sender: { name: 'StudyConnect AI' },
      content: "Hey there! 👋 I'm your AI tutor. Feel free to ask me **anything** — no question is too basic or silly. I'm here to help you understand, not judge!\n\nTry asking about:\n• Ohm's Law, KVL, KCL\n• Derivatives and Integrals\n• Capacitors, Resistors\n• Or any topic you're stuck on",
      isAI: true,
      createdAt: new Date().toISOString()
    }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const sendMessage = async (e) => {
    e.preventDefault();
    if (!input.trim() || loading) return;

    const userMsg = {
      _id: Date.now().toString(),
      sender: { name: 'You' },
      content: input,
      isAI: false,
      createdAt: new Date().toISOString()
    };

    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setLoading(true);

    try {
      const res = await api.post('/ai/chat', { message: input });
      
      const aiMsg = {
        _id: (Date.now() + 1).toString(),
        sender: { name: 'StudyConnect AI' },
        content: res.data.response,
        isAI: true,
        createdAt: new Date().toISOString()
      };
      
      setMessages(prev => [...prev, aiMsg]);
    } catch (err) {
      const errorMsg = {
        _id: (Date.now() + 1).toString(),
        sender: { name: 'StudyConnect AI' },
        content: "Oops! I'm having trouble connecting right now. Please try again in a moment! 🙏",
        isAI: true,
        createdAt: new Date().toISOString()
      };
      setMessages(prev => [...prev, errorMsg]);
    } finally {
      setLoading(false);
    }
  };

  const quickQuestions = [
    "Explain Ohm's Law simply",
    "What is KVL?",
    "How does a capacitor work?",
    "Derivative of sin(x)?",
    "Explain Thevenin's Theorem"
  ];

  const formatTime = (date) => {
    return new Date(date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  return (
    <div className="h-[calc(100vh-140px)] flex flex-col">
      {/* Header */}
      <div className="bg-white rounded-2xl border border-gray-200 p-4 mb-4 flex items-center gap-4">
        <div className="w-12 h-12 bg-orange-100 rounded-xl flex items-center justify-center">
          <Bot className="text-orange-600" size={24} />
        </div>
        <div>
          <h2 className="font-bold text-dark flex items-center gap-2">
            AI Tutor
            <span className="bg-orange-500 text-white text-xs px-2 py-0.5 rounded-full font-bold">AI</span>
          </h2>
          <p className="text-sm text-gray-500">Your private, judgement-free study buddy</p>
        </div>
        <div className="ml-auto flex items-center gap-2 text-xs text-green-600 bg-green-50 px-3 py-1.5 rounded-full">
          <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
          Online
        </div>
      </div>

      {/* Chat Container */}
      <div className="flex-1 bg-white rounded-2xl border border-gray-200 flex flex-col overflow-hidden">
        {/* Messages */}
        <div className="flex-1 overflow-y-auto p-6 space-y-5">
          {messages.map((msg) => (
            <div key={msg._id} className={`flex ${msg.isAI ? 'justify-start' : 'justify-end'}`}>
              <div className={`max-w-[75%] ${msg.isAI ? 'order-1' : 'order-2'}`}>
                <div className="flex items-center gap-2 mb-1">
                  {msg.isAI ? (
                    <div className="w-6 h-6 bg-orange-100 rounded-full flex items-center justify-center">
                      <Bot size={14} className="text-orange-600" />
                    </div>
                  ) : (
                    <div className="w-6 h-6 bg-primary/10 rounded-full flex items-center justify-center">
                      <User size={14} className="text-primary" />
                    </div>
                  )}
                  <span className="text-xs font-semibold text-gray-500">
                    {msg.sender.name}
                  </span>
                </div>
                <div 
                  className={`px-5 py-3.5 rounded-2xl text-sm leading-relaxed whitespace-pre-wrap ${
                    msg.isAI 
                      ? 'bg-orange-50 text-gray-800 border border-orange-100 rounded-tl-md' 
                      : 'bg-primary text-white rounded-tr-md'
                  }`}
                >
                  {msg.content}
                </div>
                <p className={`text-xs text-gray-400 mt-1 ${msg.isAI ? 'text-left' : 'text-right'}`}>
                  {formatTime(msg.createdAt)}
                </p>
              </div>
            </div>
          ))}
          
          {loading && (
            <div className="flex justify-start">
              <div className="bg-orange-50 border border-orange-100 rounded-2xl rounded-tl-md px-5 py-3.5">
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 bg-orange-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                  <div className="w-2 h-2 bg-orange-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                  <div className="w-2 h-2 bg-orange-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                </div>
              </div>
            </div>
          )}
          
          <div ref={messagesEndRef} />
        </div>

        {/* Quick Questions */}
        <div className="px-6 py-3 border-t border-gray-100 bg-gray-50/50">
          <div className="flex items-center gap-2 mb-2">
            <Lightbulb size={14} className="text-primary" />
            <span className="text-xs font-medium text-gray-500">Quick Questions</span>
          </div>
          <div className="flex gap-2 overflow-x-auto pb-1">
            {quickQuestions.map((q, i) => (
              <button
                key={i}
                onClick={() => {
                  setInput(q);
                  document.querySelector('input[type="text"]').focus();
                }}
                className="text-xs bg-white border border-gray-200 hover:border-primary hover:text-primary px-3 py-1.5 rounded-full whitespace-nowrap transition-colors"
              >
                {q}
              </button>
            ))}
          </div>
        </div>

        {/* Input */}
        <form onSubmit={sendMessage} className="px-6 py-4 border-t border-gray-100 flex gap-3">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask me anything... (e.g., 'Explain Ohm\'s Law')"
            className="flex-1 input-field"
          />
          <button 
            type="submit"
            disabled={!input.trim() || loading}
            className="w-11 h-11 bg-primary hover:bg-primary-dark text-white rounded-xl flex items-center justify-center transition-colors disabled:opacity-50"
          >
            <Send size={18} />
          </button>
        </form>
      </div>
    </div>
  );
};

export default AITutor;
