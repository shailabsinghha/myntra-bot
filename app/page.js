"use client";
import { useState, useEffect, useRef } from "react";

// Helper function to format bot messages, turning links into clickable elements
const formatMessageText = (text) => {
    // 1. Handle Multiple Links (Delimiter: |||)
    if (text.includes("|||")) {
        const colonIndex = text.indexOf(":");
        let rawLinkData = text;

        if (colonIndex > -1) {
            rawLinkData = text.substring(colonIndex + 1).trim();
        }

        const actualLinks = rawLinkData.split("|||")
            .map(l => l.trim())
            .filter(l =>
                l.startsWith('http') &&
                l.includes('myntra.com') && // Keep Myntra check for link formatting
                l.length > 20
            );

        if (actualLinks.length > 0) {
            return (
                <div className="link-list-container">
                    <p className="link-list-header">Here are the top matches I found:</p>
                    <div className="link-list">
                        {actualLinks.map((url, index) => (
                            <a
                                key={index}
                                href={url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="link-item"
                            >
                                <span className="link-label">Result {index + 1}:</span>
                                <span className="link-text">{url.replace('https://www.myntra.com/', '').split('?')[0].replace(/-/g, ' ').replace(/\//g, ' > ')}</span>
                            </a>
                        ))}
                    </div>
                </div>
            );
        }
    }

    // 2. Handle Single Link
    if (text.startsWith('http') && text.includes('myntra.com')) {
        return (
            <a
                href={text}
                target="_blank"
                rel="noopener noreferrer"
                className="single-link"
            >
                {`Go to: ${text.replace('https://www.myntra.com/', '').split('?')[0].replace(/-/g, ' ')}`}
            </a>
        );
    }

    // 3. Default: return plain text
    return text;
};

export default function Home() {
    const [messages, setMessages] = useState([
        { sender: "bot", text: "👋 Welcome! I am your AI assistant. Ask me anything, like 'Show me a pair of black Nike shoes'." },
    ]);
    const [input, setInput] = useState("");
    const [isThinking, setIsThinking] = useState(false);
    const chatAreaRef = useRef(null);

    // Scroll to the bottom of the chat when messages update
    useEffect(() => {
        if (chatAreaRef.current) {
            chatAreaRef.current.scrollTop = chatAreaRef.current.scrollHeight;
        }
    }, [messages, isThinking]);

    // Function to check if the input is a simple greeting
    const isGreeting = (text) => {
        const lowerText = text.toLowerCase().trim();
        return ['hi', 'hello', 'hey', 'namaste', 'yo'].includes(lowerText);
    };

    const handleSend = async () => {
        if (!input.trim() || isThinking) return;

        const userMsg = { sender: "user", text: input };
        setMessages((m) => [...m, userMsg]);
        setInput("");
        setIsThinking(true);

        const isUserGreeting = isGreeting(userMsg.text);

        // --- Client-Side Greeting Logic ---
        if (isUserGreeting) {
            const friendlyReply = "Hello there! How can I help you shop today? Try searching for something specific like 'Black Nike shoes' or 'Summer dress'.";
            const botMsg = { sender: "bot", text: friendlyReply };
            setMessages((m) => [...m, botMsg]);
            setIsThinking(false);
            return; // Exit the function to skip the API call
        }
        // --- End Client-Side Greeting Logic ---

        // Proceed with API call for non-greeting inputs
        try {
            // Note: Since this is a demo, we use a placeholder API endpoint `/api/chat`
            const res = await fetch("/api/chat", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ message: userMsg.text }),
            });
            const data = await res.json();

            const botMsg = { sender: "bot", text: data.reply || "Error: Failed to get response. Please try again." };
            setMessages((m) => [...m, botMsg]);
        } catch (error) {
            console.error("API call failed:", error);
            setMessages((m) => [...m, { sender: "bot", text: "Sorry, a network error occurred." }]);
        } finally {
            setIsThinking(false);
        }
    };

    // List of quick actions for the grid
    const quickActions = [
        { label: "Find shoes for me", icon: (
                <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect width="18" height="18" x="3" y="3" rx="2" ry="2"/><circle cx="9" cy="9" r="2"/><path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21"/></svg>
            )},
        { label: "Need a lipstick", icon: (
                <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 2v2"/><path d="M12 18v4"/><path d="M4.93 4.93l1.41 1.41"/><path d="M17.66 17.66l1.41 1.41"/><path d="M2 12h4"/><path d="M18 12h4"/><path d="M4.93 19.07l1.41-1.41"/><path d="M17.66 6.34l1.41-1.41"/><circle cx="12" cy="12" r="7"/></svg>
            )},
        { label: "Some tshirts ?", icon: (
                <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 12V3H5l-1 5-2 1h16l-2-1-1-5H12z"/><path d="M2 14v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6H2z"/></svg>
            )},
        { label: "Calvin Klien Watch", icon: (
                <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M2 3h10v7H2z"/><path d="M22 13h-4l-4-4v10H2"/><path d="M22 7l-4-4-4 4"/></svg>
            )},
    ];


    return (
        <main className="app-main">
            <style>
                {`
                /* Font import for Inter (Optional but good practice) */
                @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap');

                :root {
                    --color-primary-dark: #6D28D9; /* Violet 700 */
                    --color-primary-light: #A855F7; /* Violet 500 */
                    --color-secondary: #C4B5FD; /* Light violet */
                    --color-text-dark: #1F2937; /* Dark gray */
                    --color-text-light: #4F46E5; /* Indigo */
                    --color-bg-light: #E0F2FE; /* Light blue background */
                    --color-bg-frame: #F0F0FF; /* Pale lavender frame */
                    font-family: 'Inter', sans-serif;
                }

                .app-main {
                    height: 100vh;
                    display: flex;
                    justify-content: center;
                    align-items: center;
                    background: linear-gradient(135deg, var(--color-bg-light), #E2E8F0);
                    padding: 0;
                    margin: 0;
                }

                .mobile-frame {
                    width: 100%;
                    max-width: 390px;
                    height: 100%;
                    max-height: 800px;
                    background: linear-gradient(to bottom, var(--color-bg-frame) 0%, #E8F0FF 100%);
                    border-radius: 40px;
                    box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.25), 0 0 0 10px rgba(255, 255, 255, 0.6);
                    display: flex;
                    flex-direction: column;
                    overflow: hidden;
                    position: relative;
                }

                /* Status Bar/Notch */
                .notch {
                    position: absolute; top: 10px; left: 50%; transform: translateX(-50%); width: 120px; height: 30px; background-color: #f1f1f1; border-radius: 15px; z-index: 50;
                }
                .time-indicator {
                    position: absolute; top: 20px; left: 25px; font-size: 1rem; font-weight: 600; color: var(--color-text-dark); z-index: 51;
                }
                .status-icons {
                    position: absolute; top: 20px; right: 25px; font-size: 1rem; color: var(--color-text-dark); z-index: 51;
                }

                /* Header */
                .header-nav {
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                    padding: 60px 25px 10px;
                    position: sticky;
                    top: 0;
                    z-index: 10;
                    background: linear-gradient(to bottom, var(--color-bg-frame) 0%, #E8F0FF 100%);
                }

                .nav-button {
                    padding: 10px;
                    border-radius: 50%;
                    background-color: rgba(255, 255, 255, 0.7);
                    border: 1px solid rgba(255, 255, 255, 0.9);
                    box-shadow: 0 2px 5px rgba(0, 0, 0, 0.05);
                    cursor: pointer;
                    transition: all 0.2s;
                    color: var(--color-text-light);
                    border: none;
                }

                .nav-button:hover {
                    background-color: rgba(255, 255, 255, 1);
                    transform: scale(1.05);
                }

                /* Chat Area (Scrollable Content) */
                .chat-area {
                    flex-grow: 1;
                    overflow-y: auto;
                    padding: 0 25px;
                    padding-bottom: 90px; /* Space for fixed input */
                    display: flex;
                    flex-direction: column;
                    gap: 0.75rem;
                }


                /* AI Orb and Suggestions (Moved inside chat area for flexibility) */
                .initial-suggestions-area {
                    padding-top: 30px;
                    padding-bottom: 20px;
                    display: flex;
                    flex-direction: column;
                    align-items: center;
                    text-align: center;
                    gap: 0.5rem;
                }

                .ai-orb {
                    width: 150px;
                    height: 150px;
                    background: radial-gradient(circle at 70% 30%, var(--color-primary-light), var(--color-primary-dark));
                    border-radius: 50%;
                    position: relative;
                    box-shadow: 0 0 30px rgba(109, 40, 217, 0.5), 0 0 60px rgba(168, 85, 247, 0.3);
                    overflow: hidden;
                }

                .orb-glow {
                    position: absolute; top: 0; left: 0; width: 100%; height: 100%; background: radial-gradient(circle at 30% 70%, rgba(255, 255, 255, 0.3), transparent 70%); animation: subtle-pulse 5s infinite alternate;
                }
                .orb-eyes {
                    position: absolute; top: 50%; left: 50%; transform: translate(-50%, -50%); display: flex; gap: 15px; z-index: 1;
                }
                .orb-eyes span {
                    width: 15px; height: 30px; background-color: white; border-radius: 50%; box-shadow: 0 0 8px rgba(255, 255, 255, 0.8);
                }

                @keyframes subtle-pulse {
                    0% { transform: scale(1); opacity: 0.8; }
                    100% { transform: scale(1.05); opacity: 1; }
                }

                .suggestions-text-h1 {
                    font-size: 1.5rem;
                    font-weight: 600;
                    color: var(--color-text-dark);
                    margin-top: 15px;
                }
                .suggestions-text-h2 {
                    font-size: 1rem;
                    font-weight: 500;
                    color: var(--color-text-dark);
                    opacity: 0.8;
                    margin-bottom: 10px;
                }

                .action-grid {
                    display: grid;
                    grid-template-columns: repeat(2, 1fr);
                    gap: 10px;
                    width: 100%;
                    max-width: 320px;
                    margin-top: 10px;
                    padding: 0 10px;
                }

                .action-button {
                    display: flex;
                    align-items: center;
                    justify-content: flex-start;
                    gap: 8px;
                    padding: 12px;
                    background-color: rgba(255, 255, 255, 0.85);
                    border: 1px solid rgba(255, 255, 255, 0.95);
                    border-radius: 12px;
                    box-shadow: 0 2px 5px rgba(0, 0, 0, 0.05);
                    font-size: 0.8rem;
                    font-weight: 500;
                    color: var(--color-text-dark);
                    transition: all 0.2s;
                    cursor: pointer;
                    text-align: left;
                }
                .action-button:hover {
                    background-color: rgba(255, 255, 255, 1);
                    transform: translateY(-1px);
                }
                .action-button svg {
                    color: var(--color-text-light);
                }

                /* Message Bubbles */
                .message-row { display: flex; }
                .user-message-row { justify-content: flex-end; }
                .bot-message-row { justify-content: flex-start; }

                .message-bubble {
                    max-width: 85%;
                    padding: 0.75rem;
                    border-radius: 1rem;
                    font-size: 0.95rem;
                    line-height: 1.4;
                    box-shadow: 0 1px 2px 0 rgba(0, 0, 0, 0.05);
                    word-wrap: break-word;
                    overflow-wrap: break-word;
                }

                .user-message {
                    background-color: var(--color-primary-dark);
                    color: white;
                    border-bottom-right-radius: 0.25rem;
                }

                .bot-message {
                    background-color: #EDE9FE; /* Purple 100 */
                    color: var(--color-primary-dark);
                    border-bottom-left-radius: 0.25rem;
                    font-weight: 500;
                }

                /* Thinking Indicator */
                .thinking-indicator {
                    display: flex; justify-content: flex-start;
                }
                .thinking-dots-container {
                    max-width: 80%; padding: 0.75rem; border-radius: 1rem; background-color: #EDE9FE; color: var(--color-primary-dark); border-bottom-left-radius: 0.25rem; box-shadow: 0 1px 2px 0 rgba(0, 0, 0, 0.05);
                }
                .dot {
                    width: 0.5rem; height: 0.5rem; background-color: var(--color-primary-dark); border-radius: 9999px; animation: bounce 1s infinite; margin: 0 2px;
                }
                .dot:nth-child(2) { animation-delay: 0.15s; }
                .dot:nth-child(3) { animation-delay: 0.3s; }

                @keyframes bounce {
                    0%, 100% { transform: translateY(-25%); animation-timing-function: cubic-bezier(0.8, 0, 1, 1); }
                    50% { transform: translateY(0); animation-timing-function: cubic-bezier(0, 0, 0.2, 1); }
                }

                /* Link Formatting (Reusing Myntra link styles for consistency) */
                .link-list-container {
                    margin-top: 0.5rem;
                    display: flex;
                    flex-direction: column;
                    gap: 0.5rem;
                    padding-top: 0.5rem;
                }
                .link-list-header {
                    font-weight: 600;
                    color: #4B5563;
                    margin-bottom: 0.5rem;
                }
                .link-list {
                    display: flex;
                    flex-direction: column;
                    gap: 0.5rem;
                }
                .link-item {
                    display: block;
                    width: 100%;
                    font-size: 0.85rem;
                    color: #4F46E5;
                    font-weight: 500;
                    word-break: break-all;
                    padding: 0.6rem;
                    background-color: #F5F3FF;
                    border-radius: 0.6rem;
                    box-shadow: 0 2px 5px rgba(0, 0, 0, 0.05);
                    transition: background-color 150ms;
                    border: 1px solid #DDAEFF;
                    text-decoration: none;
                }
                .link-item:hover { background-color: #EDE9FE; }
                .link-label { display: block; font-size: 0.7rem; color: #6B7280; margin-bottom: 0.125rem;}
                .link-text { display: block;}
                .single-link { color: #4F46E5; text-decoration: underline; font-weight: 500; word-break: break-all; }


                /* Input Area */
                .input-area {
                    position: absolute;
                    bottom: 0;
                    left: 0;
                    right: 0;
                    padding: 15px 25px 40px;
                    background: linear-gradient(to top, var(--color-bg-frame) 0%, rgba(255,255,255,0.8) 100%);
                    z-index: 20;
                }

                .input-field-container {
                    display: flex;
                    align-items: center;
                    background-color: rgba(255, 255, 255, 0.85);
                    border-radius: 30px;
                    border: 1px solid rgba(255, 255, 255, 0.95);
                    box-shadow: 0 4px 10px rgba(0, 0, 0, 0.05);
                    padding: 5px;
                }

                .add-button {
                    width: 40px; height: 40px; background-color: var(--color-secondary); color: white; border-radius: 50%; display: flex; justify-content: center; align-items: center; font-size: 1.5rem; font-weight: 300; margin-right: 10px; transition: background-color 0.2s; cursor: pointer; border: none;
                }
                .add-button:hover { background-color: var(--color-text-light); }

                .input-field {
                    flex-grow: 1; border: none; background: transparent; padding: 10px 0; font-size: 1rem; outline: none; color: var(--color-text-dark);
                }
                .input-field::placeholder { color: var(--color-text-dark); opacity: 0.6; }

                .send-button {
                    width: 40px; height: 40px; color: white; border-radius: 50%; display: flex; justify-content: center; align-items: center; transition: background-color 0.2s; border: none;
                }
                .send-button.active {
                    background-color: var(--color-primary-light);
                    cursor: pointer;
                }
                .send-button.inactive {
                    background-color: #D1D5DB;
                    cursor: not-allowed;
                }
                .send-button:hover.active { background-color: var(--color-primary-dark); }
                .send-button svg { width: 20px; height: 20px; }

                @media (max-width: 420px) {
                    .mobile-frame {
                        max-width: 100%;
                        max-height: 100vh;
                        border-radius: 0;
                        box-shadow: none;
                    }
                    .input-area {
                        padding: 15px 20px 20px;
                    }
                }
                `}
            </style>

            <div className="mobile-frame">
                {/* Simulated Notch/Status Bar */}
                <div className="time-indicator">9:41</div>
                <div className="notch"></div>
                <div className="status-icons">📶 🔋</div>

                {/* Header Navigation */}
                <div className="header-nav">
                    <button className="nav-button" title="Menu">
                        <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="3" x2="21" y1="12" y2="12"/><line x1="3" x2="21" y1="6" y2="6"/><line x1="3" x2="21" y1="18" y2="18"/></svg>
                    </button>
                    <button className="nav-button" title="Settings">
                        <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51v.34a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.34a1.65 1.65 0 0 0-1-1.51 1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3.66a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.34a1.65 1.65 0 0 0 1.51-1 1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33 1.65 1.65 0 0 0 1-1.51v-.34a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.34a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82 1.65 1.65 0 0 0 1.51 1h.34a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.34a1.65 1.65 0 0 0-1.51 1z"/></svg>
                    </button>
                </div>

                {/* Main Content Area (Scrollable) */}
                <div className="chat-area" ref={chatAreaRef}>

                    {/* Initial AI Orb and Suggestions (Only shown if no chat history exists beyond the initial bot message) */}
                    {messages.length === 1 && messages[0].sender === 'bot' && (
                        <div className="initial-suggestions-area">
                            <div className="ai-orb">
                                <div className="orb-glow"></div>
                                <div className="orb-eyes">
                                    <span></span>
                                    <span></span>
                                </div>
                            </div>
                            <h1 className="suggestions-text-h1">Hello, Marry!</h1>
                            <h2 className="suggestions-text-h2">How can I help you today?</h2>

                            {/* Quick Action Buttons */}
                            <div className="action-grid">
                                {quickActions.map((action, index) => (
                                    <button
                                        key={index}
                                        className="action-button"
                                        onClick={() => setInput(action.label)}
                                    >
                                        {action.icon}
                                        {action.label.replace('Find a ', '').replace('Translate this', 'Translate Text')}
                                    </button>
                                ))}
                            </div>
                        </div>
                    )}


                    {/* Message History (Visible after the user sends the first message) */}
                    {messages.map((msg, i) => (
                        <div
                            key={i}
                            className={`message-row ${
                                msg.sender === "user" ? "user-message-row" : "bot-message-row"
                            }`}
                        >
                            <div
                                className={`message-bubble ${
                                    msg.sender === "user" ? "user-message" : "bot-message"
                                }`}
                            >
                                {msg.sender === "bot"
                                    ? formatMessageText(msg.text)
                                    : msg.text}
                            </div>
                        </div>
                    ))}

                    {isThinking && (
                        <div className="thinking-indicator">
                            <div className="thinking-dots-container">
                                <span className="flex items-center">
                                    <span className="dot" style={{ animationDelay: '0.15s' }}></span>
                                    <span className="dot" style={{ animationDelay: '0.3s' }}></span>
                                    <span className="dot" style={{ animationDelay: '0.45s' }}></span>
                                </span>
                            </div>
                        </div>
                    )}

                </div>

                {/* Input Area (Fixed to the bottom) */}
                <div className="input-area">
                    <div className="input-field-container">
                        <button className="add-button" title="More Options" onClick={() => setInput('Attach file...')}>+</button>

                        <input
                            value={input}
                            onChange={(e) => setInput(e.target.value)}
                            onKeyDown={(e) => e.key === "Enter" && handleSend()}
                            disabled={isThinking}
                            placeholder="Ask me anything..."
                            className="input-field"
                        />

                        <button
                            onClick={handleSend}
                            disabled={!input.trim() || isThinking}
                            className={`send-button ${input.trim() ? 'active' : 'inactive'}`}
                            title="Send Message"
                        >
                            {/* Send Arrow Icon (or Microphone if input is empty) */}
                            {input.trim() ? (
                                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="w-5 h-5 -ml-0.5">
                                    <path d="M3.105 2.545a.5.5 0 0 0-.811.192L.26 17.514a.5.5 0 0 0 .546.634l7.675-2.185c.665-.189 1.341-.189 2.006 0l7.675 2.185a.5.5 0 0 0 .546-.634L17.706 2.737a.5.5 0 0 0-.811-.192L9.5 13.5l-6.395-10.955Z" />
                                </svg>

                            ) : (
                                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-6 h-6">
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M12 18.75a6 6 0 0 0 6-6v-1.5m-6 7.5v3m0 0h3.75a2.25 2.25 0 0 0 2.25-2.25V9.75a2.25 2.25 0 0 0-2.25-2.25H12V3.75a.75.75 0 0 0-1.5 0v3.75H7.5a2.25 2.25 0 0 0-2.25 2.25V12a6 6 0 0 0 6 6Z" />
                                </svg>
                            )}
                        </button>

                    </div>
                </div>

            </div>
        </main>
    );
}
