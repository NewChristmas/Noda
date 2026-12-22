export interface EmojiCategory {
  id: string;
  /** Accessible name of the category tab. */
  label: string;
  /** Emoji shown on the tab. */
  icon: string;
}

export interface EmojiData {
  emoji: string;
  /** Accessible name of the cell and the main search term, e.g. "grinning face". */
  name: string;
  /** `EmojiCategory.id`. */
  category: string;
  keywords?: string[];
  /** The emoji accepts a skin tone modifier (U+1F3FB–1F3FF). */
  tones?: boolean;
}

export const defaultCategories: EmojiCategory[] = [
  { id: 'smileys', label: 'Smileys', icon: '😀' },
  { id: 'people', label: 'People', icon: '👋' },
  { id: 'animals', label: 'Animals', icon: '🐶' },
  { id: 'food', label: 'Food', icon: '🍎' },
  { id: 'activities', label: 'Activities', icon: '⚽' },
  { id: 'travel', label: 'Travel', icon: '🚗' },
  { id: 'objects', label: 'Objects', icon: '💡' },
  { id: 'symbols', label: 'Symbols', icon: '🔣' },
  { id: 'flags', label: 'Flags', icon: '🏳️' },
];

const e = (category: string, list: [string, string, string?][], tones = false): EmojiData[] =>
  list.map(([emoji, name, kw]) => ({ emoji, name, category, tones, keywords: kw?.split(' ') }));

/** A small built-in set (enough for stories). Pass `emojis` to use a full dataset. */
export const defaultEmojis: EmojiData[] = [
  ...e('smileys', [
    ['😀', 'grinning face', 'happy smile'],
    ['😃', 'grinning face with big eyes'],
    ['😄', 'grinning face with smiling eyes'],
    ['😁', 'beaming face'],
    ['😆', 'grinning squinting face', 'laugh'],
    ['🤣', 'rolling on the floor laughing', 'lol'],
    ['😂', 'face with tears of joy', 'laugh'],
    ['🙂', 'slightly smiling face'],
    ['😉', 'winking face'],
    ['😊', 'smiling face with smiling eyes', 'blush'],
    ['😍', 'smiling face with heart-eyes', 'love'],
    ['😘', 'face blowing a kiss'],
    ['😋', 'face savoring food', 'yum'],
    ['😜', 'winking face with tongue'],
    ['🤔', 'thinking face', 'hmm'],
    ['😐', 'neutral face'],
    ['🙄', 'face with rolling eyes'],
    ['😴', 'sleeping face', 'zzz'],
    ['🤒', 'face with thermometer', 'sick'],
    ['🥳', 'partying face', 'celebrate'],
  ]),
  ...e(
    'people',
    [
      ['👋', 'waving hand', 'hello bye'],
      ['✋', 'raised hand', 'stop'],
      ['👌', 'OK hand'],
      ['✌️', 'victory hand', 'peace'],
      ['👍', 'thumbs up', 'like'],
      ['👎', 'thumbs down', 'dislike'],
      ['👏', 'clapping hands', 'bravo'],
      ['🙏', 'folded hands', 'thanks pray'],
    ],
    true,
  ),
  ...e('animals', [
    ['🐶', 'dog face', 'pet'],
    ['🐱', 'cat face', 'pet'],
    ['🐭', 'mouse face'],
    ['🐰', 'rabbit face'],
    ['🦊', 'fox'],
    ['🐻', 'bear'],
    ['🐼', 'panda'],
    ['🦁', 'lion'],
    ['🐸', 'frog'],
    ['🦋', 'butterfly'],
  ]),
  ...e('food', [
    ['🍎', 'red apple', 'fruit'],
    ['🍌', 'banana', 'fruit'],
    ['🍇', 'grapes', 'fruit'],
    ['🍓', 'strawberry', 'fruit'],
    ['🍕', 'pizza'],
    ['🍔', 'hamburger', 'burger'],
    ['🍣', 'sushi'],
    ['🍩', 'doughnut', 'donut'],
    ['☕', 'hot beverage', 'coffee tea'],
    ['🍺', 'beer mug'],
  ]),
  ...e('activities', [
    ['⚽', 'soccer ball', 'football'],
    ['🏀', 'basketball'],
    ['🏈', 'american football'],
    ['🎾', 'tennis'],
    ['🎮', 'video game'],
    ['🎯', 'bullseye', 'target'],
    ['🎉', 'party popper', 'celebrate'],
    ['🎸', 'guitar', 'music'],
  ]),
  ...e('travel', [
    ['🚗', 'automobile', 'car'],
    ['🚕', 'taxi'],
    ['🚌', 'bus'],
    ['🚲', 'bicycle', 'bike'],
    ['✈️', 'airplane', 'plane flight'],
    ['🚀', 'rocket'],
    ['🚢', 'ship'],
    ['🏠', 'house', 'home'],
  ]),
  ...e('objects', [
    ['💡', 'light bulb', 'idea'],
    ['📱', 'mobile phone'],
    ['💻', 'laptop'],
    ['📷', 'camera'],
    ['🔑', 'key'],
    ['🔒', 'locked'],
    ['📌', 'pushpin', 'pin'],
    ['📎', 'paperclip'],
  ]),
  ...e('symbols', [
    ['❤️', 'red heart', 'love'],
    ['💔', 'broken heart'],
    ['⭐', 'star'],
    ['✅', 'check mark button', 'done'],
    ['❌', 'cross mark'],
    ['⚠️', 'warning'],
    ['❓', 'question mark'],
    ['💯', 'hundred points'],
  ]),
  ...e('flags', [
    ['🏳️', 'white flag'],
    ['🏴', 'black flag'],
    ['🏁', 'chequered flag', 'finish'],
    ['🚩', 'triangular flag'],
  ]),
];
