import React, { useState, useEffect, useRef } from "react";
import { Send, Mic, Bot, User } from "lucide-react";

export default function ChartBot() {
  const [messages, setMessages] = useState<{ sender: string; text: string }[]>([
    { sender: "bot", text: "Hello! 👋 I’m Kisan AI. How can I help you today?" },
  ]);
  const [input, setInput] = useState("");
  const messagesEndRef = useRef<HTMLDivElement | null>(null);

  const handleSend = () => {
    if (!input.trim()) return;
    const newMsg = { sender: "user", text: input };
    setMessages((prev) => [...prev, newMsg]);

    // Simulated bot reply (connect to FastAPI backend here)
    setTimeout(() => {
      setMessages((prev) => [
        ...prev,
        { sender: "bot", text: "Thanks for your message! I'll get back soon 🌾" },
      ]);
    }, 1000);

    setInput("");
  };

  // Auto-scroll to bottom when new messages appear
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  return (
    <div className="flex flex-col h-[100vh] bg-primary-50">
      {/* Header */}
      <header className="bg-primary-600 text-white py-3 px-4 flex items-center justify-center shadow-md">
        <h1 className="text-lg font-bold">Kisan AI Chatbot</h1>
      </header>

      {/* Chat Area */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4 mb-[5rem]">
        {messages.map((msg, index) => (
          <div
            key={index}
            className={`flex ${
              msg.sender === "user" ? "justify-end" : "justify-start"
            }`}
          >
            <div
              className={`max-w-xs md:max-w-md px-4 py-2 rounded-2xl shadow ${
                msg.sender === "user"
                  ? "bg-primary-500 text-white rounded-br-none"
                  : "bg-white text-gray-800 rounded-bl-none"
              }`}
            >
              <div className="flex items-start space-x-2">
                {msg.sender === "bot" && <Bot size={18} className="mt-1" />}
                <p>{msg.text}</p>
                {msg.sender === "user" && <User size={18} className="mt-1" />}
              </div>
            </div>
          </div>
        ))}
        <div ref={messagesEndRef} />
      </div>

      {/* Input Section (raised above bottom nav) */}
      <div className="p-3 border-t bg-white flex items-center space-x-3 fixed bottom-16 left-0 w-full z-20">
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Type your message..."
          className="flex-1 border rounded-full px-4 py-2 focus:outline-none focus:ring-2 focus:ring-primary-500"
          onKeyDown={(e) => e.key === "Enter" && handleSend()}
        />
        <button
          onClick={() => alert("Voice input feature coming soon! 🎙️")}
          className="p-2 bg-gray-100 rounded-full hover:bg-gray-200"
        >
          <Mic size={22} className="text-primary-600" />
        </button>
        <button
          onClick={handleSend}
          className="p-2 bg-primary-600 text-white rounded-full hover:bg-primary-700"
        >
          <Send size={22} />
        </button>
      </div>
    </div>
  );
}
