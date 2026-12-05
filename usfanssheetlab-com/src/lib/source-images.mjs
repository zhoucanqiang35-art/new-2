export const origin = 'https://findspreadsheet.com';
export function safeImage(input) {
  if (!input || input.startsWith('data:')) return null;
  try {
    const url = new URL(input, origin);
    return url.protocol === 'https:' && !url.username && !url.password ? url.href : null;
  } catch { return null; }
}
