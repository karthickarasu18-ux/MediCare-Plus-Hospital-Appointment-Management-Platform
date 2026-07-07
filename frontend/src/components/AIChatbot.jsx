import { useState, useContext, useRef, useEffect } from 'react';
import axios from 'axios';
import { AuthContext } from '../context/AuthContext';
import { MessageCircle, X, Send } from 'lucide-react';

export default function AIChatbot() {
  const { token } = useContext(AuthContext);
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([
    { text: "Hello! I am your AI Medical Assistant. How can I help you today?", isBot: true }
  ]);
  const [input, setInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isOpen]);

  const handleSend = async (e) => {
    e.preventDefault();
    if (!input.trim()) return;
    
    const userMsg = input.trim();
    setMessages(prev => [...prev, { text: userMsg, isBot: false }]);
    setInput("");
    setIsTyping(true);

    try {
      const res = await axios.post('http://localhost:8000/ai/chat', { message: userMsg }, {
        headers: token ? { Authorization: `Bearer ${token}` } : {}
      });
      setMessages(prev => [...prev, { text: res.data.reply, isBot: true }]);
    } catch (err) {
      setMessages(prev => [...prev, { text: "Sorry, I am having trouble connecting right now.", isBot: true }]);
    } finally {
      setIsTyping(false);
    }
  };

  if (!token) return null;

  return (
    <div className="fixed bottom-6 right-6 z-50">
      {isOpen ? (
        <div className="bg-white rounded-xl shadow-2xl border border-gray-200 w-80 h-[450px] flex flex-col overflow-hidden animate-in slide-in-from-bottom-5">
          <div className="bg-primary text-white p-4 flex justify-between items-center shadow-sm">
            <div className="flex items-center gap-2">
              <MessageCircle size={20} />
              <h3 className="font-bold">AI Assistant</h3>
            </div>
            <button onClick={() => setIsOpen(false)} className="hover:bg-blue-600 p-1 rounded-md transition-colors">
              <X size={18} />
            </button>
          </div>
          
          <div className="flex-1 p-4 overflow-y-auto bg-gray-50 flex flex-col gap-3">
            {messages.map((msg, idx) => (
              <div key={idx} className={`max-w-[85%] p-3 rounded-lg text-sm shadow-sm ${msg.isBot ? 'bg-white border border-gray-100 text-gray-800 self-start rounded-tl-none' : 'bg-primary text-white self-end rounded-tr-none'}`}>
                {msg.text}
              </div>
            ))}
            {isTyping && (
              <div className="bg-white border border-gray-100 p-3 rounded-lg text-sm text-gray-400 self-start rounded-tl-none flex gap-1">
                <span className="animate-bounce">.</span><span className="animate-bounce delay-100">.</span><span className="animate-bounce delay-200">.</span>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>
          
          <form onSubmit={handleSend} className="p-3 bg-white border-t border-gray-100 flex gap-2">
            <input 
              type="text" 
              value={input} 
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask a medical question..." 
              className="flex-1 bg-gray-100 rounded-full px-4 py-2 text-sm outline-none focus:ring-1 focus:ring-primary"
            />
            <button type="submit" disabled={!input.trim() || isTyping} className="bg-primary text-white p-2 rounded-full hover:bg-blue-600 disabled:opacity-50 transition-colors">
              <Send size={16} />
            </button>
          </form>
        </div>
      ) : (
        <button 
          onClick={() => setIsOpen(true)}
          className="bg-primary hover:bg-blue-600 text-white p-4 rounded-full shadow-xl transition-transform hover:scale-110 flex items-center gap-2"
        >
          <MessageCircle size={24} />
        </button>
      )}
    </div>
  );
}
