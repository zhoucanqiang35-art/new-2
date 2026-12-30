let selection;
const subscribers = new Set();
export function publishLocale(language, dictionary) {
  selection = {language, dictionary};
  for (const callback of subscribers) callback(selection);
}
export function subscribeLocale(callback) {
  subscribers.add(callback);
  if (selection) callback(selection);
}
