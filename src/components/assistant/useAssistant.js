import { useCallback, useRef, useState } from 'react';
import assistant from '../../assets/data/assistant.json';
import profile from '../../assets/data/profile.json';
import experience from '../../assets/data/experience.json';
import projects from '../../assets/data/projects.json';
import skills from '../../assets/data/skills.json';
import achievements from '../../assets/data/achievements.json';
import education from '../../assets/data/education.json';
import certifications from '../../assets/data/certifications.json';
import social from '../../assets/data/social.json';
import { resolveQuery } from './matcher.js';
import { buildIntentReply, buildMentionReply, resolveTemplate } from './reply.js';

export const portfolioData = { profile, experience, projects, skills, achievements, education, certifications, social };

const botMessage = (id, text, actions = []) => ({ id, role: 'bot', text, actions });

const answer = (id, resolution) => {
  if (resolution.type === 'mention') {
    const reply = buildMentionReply(resolution.found, assistant);
    return botMessage(id, reply.text, reply.actions);
  }
  if (resolution.type === 'intent') {
    const reply = buildIntentReply(resolution.intent, portfolioData);
    return botMessage(id, reply.text, reply.actions);
  }
  return botMessage(id, assistant.fallback);
};

// Conversation state for the guide: a scripted greeting, then one bot reply per
// chip click or typed question. Everything is computed locally from the data files.
const useAssistant = () => {
  const nextId = useRef(1);
  const [messages, setMessages] = useState(() => [
    botMessage(0, resolveTemplate(assistant.greeting, portfolioData).text),
  ]);

  const push = useCallback((entries) => setMessages((current) => [...current, ...entries]), []);
  const id = () => nextId.current++;

  const ask = useCallback((text) => {
    const trimmed = text.trim();
    if (!trimmed) return;
    const resolution = resolveQuery(trimmed, assistant.intents, portfolioData);
    push([{ id: id(), role: 'user', text: trimmed, actions: [] }, answer(id(), resolution)]);
  }, [push]);

  const choose = useCallback((chip) => {
    const intent = assistant.intents.find((entry) => entry.id === chip.intent);
    if (!intent) return;
    push([
      { id: id(), role: 'user', text: chip.label, actions: [] },
      answer(id(), { type: 'intent', intent }),
    ]);
  }, [push]);

  return { messages, ask, choose, chips: assistant.chips };
};

export default useAssistant;
