export type ChatMessage = {
  id: string;
  role: "bot" | "user";
  text: string;
  time: string;
};

// TODO: replace with the child's real chat history once the chatbot backend
// stores conversations. Mirrors the sample shown on the child's Chatbot tab.
export const KID_CHAT_SAMPLE: ChatMessage[] = [
  {
    id: "1",
    role: "bot",
    text: "Hi! I'm so happy to see you. How are you feeling today?",
    time: "10:02",
  },
  {
    id: "2",
    role: "user",
    text: "I feel a bit worried about school",
    time: "10:03",
  },
  {
    id: "3",
    role: "bot",
    text: "Thanks for telling me. It's okay to feel worried. What is making you feel that way?",
    time: "10:03",
  },
  { id: "4", role: "user", text: "We have a test tomorrow", time: "10:04" },
  {
    id: "5",
    role: "bot",
    text: "That makes sense. Let's try something together: take a slow breath in, and a slow breath out. Ready?",
    time: "10:04",
  },
  { id: "6", role: "user", text: "Okay", time: "10:05" },
  {
    id: "7",
    role: "bot",
    text: "Great job! How does your body feel now?",
    time: "10:05",
  },
];

export const PARENT_CHAT_WELCOME: ChatMessage = {
  id: "welcome",
  role: "bot",
  text: "Hi! I can help you understand your child's learning, suggest activities, or answer parenting questions. What would you like to know?",
  time: "",
};

export const PARENT_CHAT_SUGGESTIONS = [
  "How is my child doing?",
  "Ideas to practise at home",
  "Healthy screen time tips",
];

export const chatTime = (d = new Date()) =>
  `${d.getHours().toString().padStart(2, "0")}:${d
    .getMinutes()
    .toString()
    .padStart(2, "0")}`;
