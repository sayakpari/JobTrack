/**
 * Escapes characters that have a special meaning in regular expressions, so
 * user search text like "C++ (remote)" is matched literally and cannot be used
 * to build a slow/malicious regex.
 */
function escapeRegex(text) {
  return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

module.exports = escapeRegex;
