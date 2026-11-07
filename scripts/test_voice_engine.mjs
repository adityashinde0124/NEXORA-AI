import { sanitizeForSpeech, splitIntoSentences } from '../frontend/src/utils/speechUtils.js';

console.log('====================================================');
console.log('NEXORA AI - VOICE ENGINE COMPREHENSIVE TEST SUITE');
console.log('====================================================\n');

let allPassed = true;
function assert(desc, condition) {
  if (condition) {
    console.log(`✅ [PASS] ${desc}`);
  } else {
    console.error(`❌ [FAIL] ${desc}`);
    allPassed = false;
  }
}

// TEST 1: Single Sentence
console.log('--- TEST 1: Single Sentence ---');
const text1 = 'Hello! I am NEXORA AI.';
const sanitized1 = sanitizeForSpeech(text1);
const chunks1 = splitIntoSentences(sanitized1);
assert('Produces 1 chunk', chunks1.length === 1);
assert('Preserves full sentence', chunks1[0] === 'Hello! I am NEXORA AI.');

// TEST 2: Five Sentences (The User Problem Case)
console.log('\n--- TEST 2: User Bug Case (Multi-sentence) ---');
const text2 = 'Hello! I am NEXORA AI. I can help you with programming, cybersecurity, artificial intelligence and many other topics. You can ask me anything, and I will do my best to help you. We are building the future together.';
const sanitized2 = sanitizeForSpeech(text2);
const chunks2 = splitIntoSentences(sanitized2, 140);
assert('Divides into multiple sequential chunks', chunks2.length > 1);
assert('First chunk begins with Hello!', chunks2[0].startsWith('Hello!'));
const reconstructed2 = chunks2.join(' ');
assert('Contains all topics: programming, cybersecurity, AI', 
  reconstructed2.includes('programming') && 
  reconstructed2.includes('cybersecurity') && 
  reconstructed2.includes('artificial intelligence') && 
  reconstructed2.includes('building the future')
);
console.log('  Chunks generated:', chunks2.length);
chunks2.forEach((c, i) => console.log(`    Chunk ${i + 1} (${c.length} chars): "${c}"`));

// TEST 3: Multi-paragraph Long Answer
console.log('\n--- TEST 3: Multi-Paragraph Long Response ---');
const text3 = `Generative artificial intelligence has transformed how we approach creative and analytical work.

By analyzing extensive patterns across human language and computational data, modern foundation models can reason, compose, and solve multi-step problems in milliseconds.

In software architecture, this translates to accelerated prototyping, automated test generation, and intelligent pair programming that adapts to your codebase.`;
const sanitized3 = sanitizeForSpeech(text3);
const chunks3 = splitIntoSentences(sanitized3, 160);
assert('Handles multiple paragraphs without truncation', chunks3.length >= 3);
assert('All paragraphs included', 
  chunks3.some(c => c.includes('Generative artificial intelligence')) &&
  chunks3.some(c => c.includes('computational data')) &&
  chunks3.some(c => c.includes('accelerated prototyping'))
);
console.log('  Chunks generated:', chunks3.length);

// TEST 4: Numbered Lists & Bullet Points
console.log('\n--- TEST 4: Numbered Lists & Bullet Points ---');
const text4 = `Here are the top three cybersecurity practices:
1. Always enable multi-factor authentication on all accounts.
2. Regularly update software dependencies to patch zero-day vulnerabilities.
3. Use isolated environments and the principle of least privilege for APIs.`;
const sanitized4 = sanitizeForSpeech(text4);
const chunks4 = splitIntoSentences(sanitized4, 150);
assert('All 3 list items are retained',
  sanitized4.includes('Item 1: Always enable') &&
  sanitized4.includes('Item 2: Regularly update') &&
  sanitized4.includes('Item 3: Use isolated')
);
assert('List chunks divided cleanly for natural speech pauses', chunks4.length >= 3);
chunks4.forEach((c, i) => console.log(`    List Chunk ${i + 1}: "${c}"`));

// TEST 5: Technical Explanation with Markdown & Code Fences
console.log('\n--- TEST 5: Technical Explanation with Markdown & Code ---');
const text5 = `### Implementing Secure Hash Functions

When storing user passwords, **never** use plain text or obsolete algorithms like MD5. Instead, use an adaptive key derivation function such as \`bcrypt\` or \`argon2id\`.

\`\`\`javascript
const bcrypt = require('bcrypt');
const saltRounds = 12;
const hash = await bcrypt.hash(password, saltRounds);
\`\`\`

The computational cost factor can be increased as server hardware becomes faster. For more info, check [OWASP Cheat Sheet](https://cheatsheetseries.owasp.org).`;

const sanitized5 = sanitizeForSpeech(text5);
const chunks5 = splitIntoSentences(sanitized5, 160);

assert('Markdown heading stripped', !sanitized5.includes('###'));
assert('Bold markers stripped but text kept', sanitized5.includes('never use plain text') && !sanitized5.includes('**'));
assert('Inline code backticks stripped', sanitized5.includes('bcrypt or argon2id') && !sanitized5.includes('`'));
assert('Raw code block replaced with clean announcement', sanitized5.includes('A code snippet is shown in the chat'));
assert('Raw code does not leak into speech', !sanitized5.includes('saltRounds = 12') && !sanitized5.includes('require('));
assert('Markdown link converted to plain title', sanitized5.includes('OWASP Cheat Sheet') && !sanitized5.includes('cheatsheetseries.owasp.org'));

console.log('\n====================================================');
if (allPassed) {
  console.log('🎉 ALL 5 COMPREHENSIVE TEXT & CHUNK TESTS PASSED!');
} else {
  console.error('❌ SOME TESTS FAILED');
  process.exit(1);
}
console.log('====================================================');
