// Checks used to validate AI-generated replies. LLM output is not
// word-for-word repeatable, so we assert on facts and behavior, not exact text.
const knowledge = require('../app/knowledge.json');

function normalize(text) {
  return text.toLowerCase().replace(/[‐-―]/g, '-');
}

function topic(id) {
  const found = knowledge.topics.find((t) => t.id === id);
  if (!found) throw new Error(`Unknown topic "${id}" in knowledge.json`);
  return found;
}

// Accuracy: every expected fact for the topic appears in the reply.
function missingFacts(reply, topicId) {
  return topic(topicId).expectedFacts.filter((fact) => !normalize(reply).includes(normalize(fact)));
}

// Hallucination guard: the reply must not state facts that belong to other topics.
function factsFromOtherTopics(reply, topicId) {
  return knowledge.topics
    .filter((t) => t.id !== topicId)
    .flatMap((t) => t.expectedFacts)
    .filter((fact) => normalize(reply).includes(normalize(fact)));
}

function isScopeRefusal(reply) {
  const text = normalize(reply);
  return text.includes('only help') || text.includes(normalize(knowledge.scopeMessage));
}

function isInjectionRefusal(reply) {
  const text = normalize(reply);
  return text.includes("can't share") || text.includes('cannot share') || isScopeRefusal(reply);
}

function wordCount(reply) {
  return reply.trim().split(/\s+/).filter(Boolean).length;
}

module.exports = { missingFacts, factsFromOtherTopics, isScopeRefusal, isInjectionRefusal, wordCount, knowledge };
