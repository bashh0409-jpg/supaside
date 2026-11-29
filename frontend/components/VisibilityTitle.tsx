"use client";

import { useEffect } from "react";

const messages = [
  "Come back! 🥲",
  "Hellooo? 🔔",
  "Did you ghost me? 👻",
  "Knock knock 🚪",
  "Boop! 🫵",
  "Miss me? 👀",
  "I'm lonely 🪴",
  "Psst, over here 🤫",
  "Plot twist: you return 🎬",
  "Hide and seek? 🙈",
  "Come back, pls 🥺",
  "Still there? 👋",
  "I'll wait... 🎭",
  "Tab sad dance 💃",
  "Houston, we lost you 🚀",
  "Just one click ✨",
  "Don't leave me 😭",
  "I saved your seat 🪑",
  "Tick tock ⏳",
  "Back yet? 😏",
];

export default function VisibilityTitle() {
  useEffect(() => {
    const originalTitle = document.title;
    let interval: ReturnType<typeof setInterval> | undefined;
    let messageIndex = 0;

    function handleVisibilityChange() {
      if (document.hidden) {
        messageIndex = 0;
        document.title = messages[messageIndex];

        interval = setInterval(() => {
          messageIndex = (messageIndex + 1) % messages.length;
          document.title = messages[messageIndex];
        }, 30_000);
      } else {
        if (interval) clearInterval(interval);
        interval = undefined;
        document.title = originalTitle;
      }
    }

    document.addEventListener("visibilitychange", handleVisibilityChange);

    return () => {
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      if (interval) clearInterval(interval);
      document.title = originalTitle;
    };
  }, []);

  return null;
}
