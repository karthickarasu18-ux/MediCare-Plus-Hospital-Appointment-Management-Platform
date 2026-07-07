import { useState, useContext, useRef, useEffect } from 'react';
import axios from 'axios';
import { AuthContext } from '../context/AuthContext';
import { Bot, Send, User, Sparkles } from 'lucide-react';

export default function AiChat() {
  const { token } = useContext(AuthContext);
  const [messages, setMessages] = useState([
    { role: 'ai', content: "Hello! I am your MediCare Plus AI Assistant. I can help guide you based on your symptoms or answer questions about our hospital services. How can I help you today?" }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSend = async (e) => {
    e.preventDefault();
    if (!input.trim()) return;

    const userMessage = { role: 'user', content: input };
    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setLoading(true);

    try {
      const res = await axios.post('http://localhost:8000/final/ai/chat', { message: userMessage.content }, { headers: { Authorization: `Bearer ${token}` } });
      setMessages(prev => [...prev, { role: 'ai', content: res.data.reply }]);
    } catch (err) {
      console.error(err);
      setMessages(prev => [...prev, { role: 'ai', content: "I'm sorry, I'm having trouble connecting to the server right now." }]);
    }
    setLoading(false);
  };

  return (
    <div className="max-w-4xl mx-auto mt-6 h-[calc(100vh-120px)] flex flex-col">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h2 className="text-3xl font-bold text-gray-800 flex items-center gap-3">
            <Bot className="text-primary w-8 h-8" /> AI Health Assistant
          </h2>
          <p className="text-gray-500 mt-1">Get immediate guidance and recommendations.</p>
        </div>
      </div>

      <div className="flex-1 bg-white rounded-2xl shadow-md border border-gray-100 overflow-hidden flex flex-col relative">
        {/* Chat window */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6 bg-gray-50/50">
          {messages.map((msg, idx) => (
            <div key={idx} className={`flex gap-4 ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
              {msg.role === 'ai' && (
                <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center text-primary flex-shrink-0">
                  <Bot size={20} />
                </div>
              )}
              <div className={`max-w-[75%] rounded-2xl p-4 shadow-sm ${msg.role === 'user' ? 'bg-primary text-white rounded-br-sm' : 'bg-white border border-gray-100 text-gray-800 rounded-bl-sm'}`}>
                <p className="leading-relaxed">{msg.content}</p>
              </div>
              {msg.role === 'user' && (
                <div className="w-10 h-10 rounded-full bg-gray-200 flex items-center justify-center text-gray-500 flex-shrink-0">
                  <User size={20} />
                </div>
              )}
            </div>
          ))}
          {loading && (
            <div className="flex gap-4 justify-start">
              <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center text-primary flex-shrink-0">
                <Bot size={20} />
              </div>
              <div className="bg-white border border-gray-100 rounded-2xl rounded-bl-sm p-4 flex items-center gap-2">
                <div className="w-2 h-2 bg-primary/40 rounded-full animate-bounce"></div>
                <div className="w-2 h-2 bg-primary/60 rounded-full animate-bounce" style={{animationDelay: '0.2s'}}></div>
                <div className="w-2 h-2 bg-primary rounded-full animate-bounce" style={{animationDelay: '0.4s'}}></div>
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Input box */}
        <div className="p-4 bg-white border-t border-gray-100">
          <form onSubmit={handleSend} className="relative flex items-center">
            <input 
              type="text" 
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Describe your symptoms or ask a question..." 
              className="w-full bg-gray-50 border border-gray-200 rounded-full py-4 pl-6 pr-14 outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all text-gray-800"
            />
            <button 
              type="submit" 
              disabled={loading || !input.trim()}
              className="absolute right-2 bg-primary hover:bg-blue-600 disabled:bg-gray-300 disabled:cursor-not-allowed text-white w-10 h-10 rounded-full flex items-center justify-center transition-colors shadow-md"
            >
              <Send size={18} className="ml-1" />
            </button>
          </form>
          <div className="text-center mt-2 flex items-center justify-center gap-1 text-xs text-gray-400">
            <Sparkles size={12} /> AI suggestions are for informational purposes only. In an emergency, please use SOS.
          </div>
        </div>
      </div>
    </div>
  );
}
