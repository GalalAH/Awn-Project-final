import React, { useState, useRef, useEffect } from "react";
import { MessageCircle, X, Send, Sparkles } from "lucide-react";

const AWN_KNOWLEDGE_PROMPT = `
You are Awn's smart assistant for the "Awn (عَوْنْ)" food-rescue and community sharing platform.
Answer clearly, warmly, and concisely in the same language the user asks in (Arabic or English).

Platform Knowledge:
- Name: Awn (عَوْنْ) — connects food donors, charities, beneficiaries, and volunteers to reduce food waste and deliver meals cleanly.
- Visual Identity: Warm cream background (#FDF8F3), warm orange (#E06D2B), deep warm brown (#2C1B18), and deep petrol footer (#16323D).
- Roles:
  1. Donor: Posts available meals/boxes with quantities, donor contact, and pickup address. Tracks remaining meals.
  2. Charity / Beneficiary (Recipient): Browses available meals & boxes, saves a drop-off address, adds items to Basket/Cart or requests directly, receives a pickup code (like AWN-1234), cancels before pickup if needed, and clicks "Mark as Done" once the volunteer has picked up ("picked_up") and delivered.
  3. Volunteer: Views pickup & delivery queue, sees Pickup From (donor name, phone, pickup address) and Deliver To (recipient name, role, drop-off address), clicks "Accept Delivery" (status -> assigned), then "Mark Picked Up" (status -> picked_up).
  4. Admin: Views analytics charts (users by role & platform metrics), manages user roles and verification status, reviews surplus batches and pickup requests, and resolves contact messages.
- Navigation & Workspace: Logged-in users have a right-edge slide trigger and a Menu drawer with Workspace, Meals & Boxes, Basket, Settings & Photo, and Log Out.
`;

async function askGemini(history, apiKey) {
  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent?key=${encodeURIComponent(
    apiKey,
  )}`;

  const contents = history.map((msg) => ({
    role: msg.sender === "user" ? "user" : "model",
    parts: [{ text: msg.text }],
  }));

  const response = await fetch(endpoint, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      systemInstruction: {
        parts: [{ text: AWN_KNOWLEDGE_PROMPT }],
      },
      contents,
    }),
  });

  const data = await response.json();
  if (!response.ok) {
    throw new Error(data?.error?.message || "Gemini API request failed");
  }

  return (
    data?.candidates?.[0]?.content?.parts?.[0]?.text ||
    "لم أتمكن من صياغة رد الآن، حاول مرة أخرى."
  );
}

function AwnChatBot() {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const [messages, setMessages] = useState([
    {
      sender: "bot",
      text: "أهلاً بك في عَوْنْ! اسألني عن طريقة التبرع، طلب الوجبات وكود الاستلام، دور المتطوع، أو إدارة الأدمن.",
    },
  ]);

  const listEndRef = useRef(null);
  const apiKey = process.env.REACT_APP_GEMINI_API_KEY;

  useEffect(() => {
    listEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, open]);

  const handleSend = async (e) => {
    e.preventDefault();
    const trimmed = input.trim();
    if (!trimmed || sending) return;

    const nextMessages = [...messages, { sender: "user", text: trimmed }];
    setMessages(nextMessages);
    setInput("");

    if (!apiKey) {
      setMessages([
        ...nextMessages,
        {
          sender: "bot",
          text: "أضف REACT_APP_GEMINI_API_KEY في ملف .env ثم أعد تشغيل السيرفر لتفعيل ربط Gemini.",
        },
      ]);
      return;
    }

    setSending(true);
    try {
      const reply = await askGemini(nextMessages, apiKey);
      setMessages([...nextMessages, { sender: "bot", text: reply }]);
    } catch (err) {
      setMessages([
        ...nextMessages,
        {
          sender: "bot",
          text: `حدث خطأ أثناء الاتصال بـ Gemini: ${err.message}`,
        },
      ]);
    } finally {
      setSending(false);
    }
  };

  return (
    <>
      {open && (
        <div
          className="awn-sculpt-card shadow-lg d-flex flex-column"
          style={{
            position: "fixed",
            bottom: 88,
            right: 22,
            width: "min(370px, calc(100vw - 32px))",
            height: 450,
            zIndex: 1060,
            background: "#ffffff",
          }}
        >
          <div
            className="d-flex align-items-center justify-content-between px-3 py-3 text-white"
            style={{
              background: "linear-gradient(135deg, #2c1b18, #e06d2b)",
            }}
          >
            <div className="d-flex align-items-center gap-2">
              <Sparkles size={18} />
              <div>
                <div className="fw-bold small lh-1">
                  مساعد <span className="awn-tashkeel text-white">عَوْنْ</span>
                </div>
                <div style={{ fontSize: "0.72rem", opacity: 0.85 }}>
                  Powered by Gemini
                </div>
              </div>
            </div>
            <button
              type="button"
              className="btn btn-sm text-white p-1"
              onClick={() => setOpen(false)}
              aria-label="Close chat"
            >
              <X size={18} />
            </button>
          </div>

          <div
            className="flex-fill p-3 d-flex flex-column gap-2 overflow-auto"
            style={{ backgroundColor: "#fdf8f3" }}
          >
            {messages.map((m, idx) => {
              const isUser = m.sender === "user";
              return (
                <div
                  key={idx}
                  className={`p-3 small ${
                    isUser ? "align-self-end text-white" : "align-self-start"
                  }`}
                  style={{
                    maxWidth: "84%",
                    borderRadius: isUser
                      ? "18px 18px 4px 18px"
                      : "18px 18px 18px 4px",
                    backgroundColor: isUser ? "#e06d2b" : "#ffffff",
                    color: isUser ? "#ffffff" : "#2c1b18",
                    border: isUser ? "none" : "1px solid rgba(44,27,24,0.08)",
                    whiteSpace: "pre-line",
                  }}
                >
                  {m.text}
                </div>
              );
            })}
            {sending && (
              <div className="small text-muted align-self-start px-2">
                يكتب الرد...
              </div>
            )}
            <div ref={listEndRef} />
          </div>

          <form
            onSubmit={handleSend}
            className="p-2 border-top bg-white d-flex gap-2 align-items-center"
          >
            <input
              type="text"
              className="form-control awn-input py-2"
              placeholder="اكتب سؤالك عن عَوْنْ..."
              value={input}
              onChange={(e) => setInput(e.target.value)}
            />
            <button
              type="submit"
              className="btn btn-awn-orange awn-wave-btn px-3 py-2 d-inline-flex align-items-center justify-content-center"
              disabled={sending}
            >
              <Send size={16} />
            </button>
          </form>
        </div>
      )}

      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        className="btn btn-awn-orange awn-wave-btn shadow-lg d-inline-flex align-items-center gap-2 px-4 py-3"
        style={{
          position: "fixed",
          bottom: 22,
          right: 22,
          zIndex: 1060,
        }}
        title="Chat with Awn Assistant"
      >
        {open ? <X size={20} /> : <MessageCircle size={20} />}
        <span>{open ? "إغلاق" : "اسأل عَوْنْ"}</span>
      </button>
    </>
  );
}

export default AwnChatBot;
