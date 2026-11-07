/**
 * Sanitize Markdown and technical formatting for natural, crystal-clear speech synthesis.
 * Preserves all meaningful words, numbers, and punctuation while removing syntax artifacts.
 */
export const sanitizeForSpeech = (markdown = '') => {
  if (!markdown || typeof markdown !== 'string') return '';

  return (
    markdown
      // 1. Code blocks: announce snippet instead of reading raw code
      .replace(/```[\w]*\r?\n([\s\S]*?)```/g, '. A code snippet is shown in the chat. ')
      // 2. Inline code: remove backticks, keep code text
      .replace(/`([^`]+)`/g, '$1')
      // 3. Markdown links: [Title](url) -> Title
      .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
      // 4. Raw URLs: remove raw web addresses
      .replace(/https?:\/\/[^\s)]+/g, '')
      // 5. LaTeX math expressions: $E=mc^2$ or $$...$$
      .replace(/\\\$([^\$]+)\\\$/g, '$1')
      .replace(/\$\$([^\$]+)\$\$/g, '$1')
      .replace(/\$([^\$]+)\$/g, '$1')
      // 6. Markdown headers: ### Header -> Header
      .replace(/^#{1,6}\s+/gm, '')
      // 7. Bold and italic markers: **text**, *text*, __text__
      .replace(/[*_]{1,3}([^*_]+)[*_]{1,3}/g, '$1')
      // 8. Blockquotes: > quote
      .replace(/^>\s+/gm, '')
      // 9. Horizontal rules: --- or ***
      .replace(/^[-*_]{3,}\s*$/gm, '')
      // 10. Numbered lists: convert "1. Text" to "Item 1: Text" for smooth spoken flow
      .replace(/^[\s]*(\d+)\.\s+/gm, 'Item $1: ')
      // 11. Bullet lists: remove leading bullets, keep content
      .replace(/^[\s]*[-*+]\s+/gm, '')
      // 12. Tables: remove table pipe formatting
      .replace(/\|/g, ', ')
      // 13. Strip emojis that confuse browser speech synthesizers
      .replace(
        /[\u{1F600}-\u{1F64F}\u{1F300}-\u{1F5FF}\u{1F680}-\u{1F6FF}\u{1F1E0}-\u{1F1FF}\u{2600}-\u{26FF}\u{2700}-\u{27BF}]/gu,
        ''
      )
      // 14. Convert multiple newlines into sentence-ending periods with space
      .replace(/\r?\n+/g, '. ')
      // 15. Normalize multiple periods, colons and spaces
      .replace(/\.{2,}/g, '.')
      .replace(/\s+/g, ' ')
      .trim()
  );
};

/**
 * Divide text into manageable sentence-level chunks (140-180 chars max)
 * while preserving sentence boundaries and punctuation.
 */
export const splitIntoSentences = (text, maxChars = 180) => {
  if (!text || typeof text !== 'string') return [];

  // Protect common abbreviations and decimals from being treated as sentence boundaries
  const protectedText = text
    .replace(/\b(e\.g|i\.e|vs|etc|dr|mr|mrs|ms|prof)\./gi, '$1__DOT__')
    .replace(/(\d+)\.(\d+)/g, '$1__DECIMAL__$2');

  // Match sentences ending with ., !, ?, or end of string
  const rawSentences = protectedText.match(/[^.!?]+[.!?]+(?:\s+|$)|[^.!?]+$/g) || [protectedText];
  const chunks = [];
  let currentChunk = '';

  for (const raw of rawSentences) {
    // Restore protected dots
    const sentence = raw
      .replace(/__DOT__/g, '.')
      .replace(/__DECIMAL__/g, '.')
      .trim();

    if (!sentence) continue;

    // Handle individual sentence longer than maxChars
    if (sentence.length > maxChars) {
      if (currentChunk) {
        chunks.push(currentChunk);
        currentChunk = '';
      }

      // Break on clause punctuation (comma, colon, semicolon) or spaces
      const clauses = sentence.match(new RegExp(`.{1,${maxChars}}(?:[,;:\\s]|$)|.{1,${maxChars}}`, 'g')) || [sentence];
      for (const clause of clauses) {
        const c = clause.trim();
        if (c) chunks.push(c);
      }
      continue;
    }

    if (!currentChunk) {
      currentChunk = sentence;
    } else if ((currentChunk + ' ' + sentence).length <= maxChars) {
      currentChunk += ' ' + sentence;
    } else {
      chunks.push(currentChunk);
      currentChunk = sentence;
    }
  }

  if (currentChunk) {
    chunks.push(currentChunk);
  }

  return chunks;
};
