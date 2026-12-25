function sanitizeForSpeech(markdown = '') {
  if (!markdown) return '';

  return markdown
    // Replace code blocks with announcement
    .replace(/```[\w]*\n[\s\S]*?```/g, '. A code snippet is shown in the chat. ')
    // Replace inline code
    .replace(/`([^`]+)`/g, '$1')
    // Replace Markdown links [text](url) -> text
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    // Remove raw URLs
    .replace(/https?:\/\/[^\s)]+/g, '')
    // LaTeX math markers
    .replace(/\\\$([^\$]+)\\\$/g, '$1')
    .replace(/\$([^\$]+)\$/g, '$1')
    // Remove markdown headers ## Header -> Header
    .replace(/^#{1,6}\s+/gm, '')
    // Remove bold and italic markers
    .replace(/[*_]{1,3}([^*_]+)[*_]{1,3}/g, '$1')
    // Remove blockquotes
    .replace(/^>\s+/gm, '')
    // Remove horizontal rules
    .replace(/^[-*_]{3,}\s*$/gm, '')
    // Replace bullet points and numbered list markers
    .replace(/^[\s]*[-*+]\s+/gm, '')
    .replace(/^[\s]*\d+\.\s+/gm, '')
    // Strip common emojis that could sound strange
    .replace(/[\u{1F600}-\u{1F64F}\u{1F300}-\u{1F5FF}\u{1F680}-\u{1F6FF}\u{1F1E0}-\u{1F1FF}\u{2600}-\u{26FF}\u{2700}-\u{27BF}]/gu, '')
    // Replace newlines with period and space
    .replace(/\r?\n+/g, '. ')
    // Clean up multiple periods, colons or spaces
    .replace(/\.{2,}/g, '.')
    .replace(/\s+/g, ' ')
    .trim();
}

function splitIntoSentences(text, maxChars = 200) {
  if (!text) return [];

  // Match sentences ending in punctuation
  const rawSentences = text.match(/[^.!?]+[.!?]+(\s+|$)|[^.!?]+$/g) || [text];
  const chunks = [];
  let currentChunk = '';

  for (const sentence of rawSentences) {
    const trimmed = sentence.trim();
    if (!trimmed) continue;

    if (!currentChunk) {
      currentChunk = trimmed;
    } else if ((currentChunk + ' ' + trimmed).length <= maxChars) {
      currentChunk += ' ' + trimmed;
    } else {
      chunks.push(currentChunk);
      currentChunk = trimmed;
    }
  }

  if (currentChunk) {
    chunks.push(currentChunk);
  }

  return chunks;
}

const testSample = 'Hello! I am NEXORA AI. I can help you with programming, cybersecurity, artificial intelligence and many other topics. You can ask me anything, and I will do my best to help you.';

const sanitized = sanitizeForSpeech(testSample);
console.log('Sanitized output:');
console.log(sanitized);

const chunks = splitIntoSentences(sanitized);
console.log('\nChunks count:', chunks.length);
chunks.forEach((chunk, i) => console.log(`  [Chunk ${i+1}]: "${chunk}"`));

const markdownSample = `### Introduction to Quantum Computing

Quantum computing is a rapidly-emerging technology that harnesses the laws of quantum mechanics to solve problems too complex for classical computers.

Here are the core principles:
1. Superposition: A qubit can exist in multiple states simultaneously.
2. Entanglement: Qubits can be correlated with each other.

\`\`\`python
# Quantum entanglement demo
qc = QuantumCircuit(2)
qc.h(0)
qc.cx(0, 1)
\`\`\`

For more details, check [Quantum Docs](https://example.com/quantum).`;

console.log('\n--- Markdown Sample ---');
const mdSanitized = sanitizeForSpeech(markdownSample);
console.log('Sanitized MD:');
console.log(mdSanitized);

const mdChunks = splitIntoSentences(mdSanitized);
console.log('\nMD Chunks count:', mdChunks.length);
mdChunks.forEach((chunk, i) => console.log(`  [Chunk ${i+1}]: "${chunk}"`));

