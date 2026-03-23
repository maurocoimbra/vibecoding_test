"use client";

import { useEffect, useState } from "react";

type Message = {
  id: number;
  message: string;
  created_at: string;
};

export default function MessagesList() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function loadMessages() {
      try {
        const response = await fetch("/api/messages", { cache: "no-store" });
        if (!response.ok) {
          throw new Error("Could not load messages.");
        }

        const data = (await response.json()) as Message[];
        setMessages(data);
      } catch {
        setError("Failed to load messages.");
      } finally {
        setIsLoading(false);
      }
    }

    void loadMessages();
  }, []);

  if (isLoading) return <p>Loading messages...</p>;
  if (error) return <p>{error}</p>;
  if (messages.length === 0) return <p>No messages found.</p>;

  return (
    <ul>
      {messages.map((item) => (
        <li key={item.id}>
          <strong>{item.message}</strong>
          <div>{new Date(item.created_at).toLocaleString()}</div>
        </li>
      ))}
    </ul>
  );
}
