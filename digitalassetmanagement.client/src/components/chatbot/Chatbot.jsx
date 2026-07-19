import React, { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { FaComments, FaTimes, FaPaperPlane, FaRobot } from "react-icons/fa";
import { useAuth } from "../../context/AuthContext";
import { sendChatMessage } from "../../api/chatbotApi";
import { toast } from "react-toastify";
import "./Chatbot.css";

const SUGGESTIONS = [
    { text: "How to upload an asset?", label: "Upload Guide" },
    { text: "How can I share it?", label: "Share Guide" },
    { text: "Open Dashboard", label: "Go to Dashboard" },
    { text: "Open Assets", label: "Go to Assets" },
    { text: "How do I logout?", label: "Logout Guide" }
];

const Chatbot = () => {
    const { user } = useAuth();
    const navigate = useNavigate();

    const [isOpen, setIsOpen] = useState(false);
    const [messages, setMessages] = useState([
        {
            sender: "bot",
            text: "Hi! I am your DAMS AI Assistant. How can I help you manage your assets today?",
            time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        }
    ]);
    const [input, setInput] = useState("");
    const [loading, setLoading] = useState(false);

    const messagesEndRef = useRef(null);

    // Auto-scroll to latest message
    useEffect(() => {
        if (isOpen) {
            messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
        }
    }, [messages, isOpen]);

    // Do not render chatbot widget if user is not authenticated
    if (!user) {
        return null;
    }

    const formatMessageTime = () => {
        return new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    };

    const handleSendMessage = async (textToSend) => {
        const messageText = textToSend.trim();
        if (!messageText) return;

        // Append user message
        const userMsg = {
            sender: "user",
            text: messageText,
            time: formatMessageTime()
        };
        setMessages((prev) => [...prev, userMsg]);
        setInput("");
        setLoading(true);

        try {
            const data = await sendChatMessage(messageText);
            
            // Append bot message
            const botMsg = {
                sender: "bot",
                text: data.response,
                time: formatMessageTime()
            };
            setMessages((prev) => [...prev, botMsg]);

            // Programmatic navigation triggered by the AI
            if (data.navigateUrl) {
                setTimeout(() => {
                    navigate(data.navigateUrl);
                    toast.info(`Navigating to ${data.navigateUrl}`);
                }, 800);
            }
        } catch (error) {
            console.error("Chatbot API failed:", error);
            const fallbackMsg = {
                sender: "bot",
                text: "Sorry, I am having trouble connecting to the chatbot service. Please try again later.",
                time: formatMessageTime()
            };
            setMessages((prev) => [...prev, fallbackMsg]);
        } finally {
            setLoading(false);
        }
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        handleSendMessage(input);
    };

    return (
        <>
            {/* Floating button */}
            {!isOpen && (
                <button 
                    className="chatbot-float-btn" 
                    onClick={() => setIsOpen(true)}
                    title="Ask AI Assistant"
                >
                    <FaComments />
                </button>
            )}

            {/* Chatbot expanded panel */}
            {isOpen && (
                <div className="chatbot-panel">
                    {/* Header */}
                    <div className="chatbot-header">
                        <div className="chatbot-header-info">
                            <div className="chatbot-avatar">
                                <FaRobot />
                            </div>
                            <div className="chatbot-title">
                                <h4>DAMS Assistant</h4>
                                <span className="chatbot-status">Online · AI Agent</span>
                            </div>
                        </div>
                        <button 
                            className="chatbot-close-btn" 
                            onClick={() => setIsOpen(false)}
                            title="Close Chat"
                        >
                            <FaTimes />
                        </button>
                    </div>

                    {/* Chat Messages */}
                    <div className="chatbot-body">
                        {messages.map((msg, index) => (
                            <div key={index} className={`chat-msg ${msg.sender}`}>
                                <div className="msg-bubble">
                                    {msg.text}
                                </div>
                                <span className="msg-time">{msg.time}</span>
                            </div>
                        ))}

                        {/* Loading/Typing animation */}
                        {loading && (
                            <div className="chat-msg bot">
                                <div className="typing-bubble">
                                    <div className="typing-dot"></div>
                                    <div className="typing-dot"></div>
                                    <div className="typing-dot"></div>
                                </div>
                            </div>
                        )}

                        {/* Suggestion Quick Chips */}
                        {!loading && (
                            <div className="chatbot-suggestions">
                                {SUGGESTIONS.map((s, i) => (
                                    <button 
                                        key={i} 
                                        className="suggestion-btn"
                                        onClick={() => handleSendMessage(s.text)}
                                    >
                                        {s.label}
                                    </button>
                                ))}
                            </div>
                        )}
                        <div ref={messagesEndRef} />
                    </div>

                    {/* Footer Input form */}
                    <form className="chatbot-footer" onSubmit={handleSubmit}>
                        <input
                            type="text"
                            placeholder="Type a message..."
                            className="chatbot-input"
                            value={input}
                            onChange={(e) => setInput(e.target.value)}
                            disabled={loading}
                        />
                        <button 
                            type="submit" 
                            className="chatbot-send-btn"
                            disabled={loading || !input.trim()}
                        >
                            <FaPaperPlane />
                        </button>
                    </form>
                </div>
            )}
        </>
    );
};

export default Chatbot;
