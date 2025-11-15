import './globals.css'

export const metadata = {
    title: "Myntra Chatbot Demo",
    description: "LLM-based Myntra product assistant using Gemini",
};

export default function RootLayout({ children }) {
    return (
        <html lang="en">
        <body style={{ margin: 0, padding: 0 }}>{children}</body>
        </html>
    );
}
