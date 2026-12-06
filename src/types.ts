export type ThemeMode = 'pastel' | 'starry';
export type PartnerSide = 'partner1' | 'partner2';

export interface CoupleProfile {
  partner1: string;
  partner2: string;
  startDate: string; // YYYY-MM-DD
  pin: string; // default '6968'
  pinHint: string;
  heroGreeting: string;
  theme: ThemeMode;
}

export interface PolaroidPhoto {
  id: string;
  url: string; // data URL, image URL, or built-in preset key
  caption: string;
  date: string;
  rotation: number;
  sticker: string;
  likes: number;
}

export interface MonthlyChapter {
  id: string;
  monthNumber: number;
  title: string;
  dateLabel: string;
  moodEmoji: string;
  location: string;
  songNote: string;
  letter: string;
  partnerLetter?: string; // ความในใจจากฝั่งของแฟนในเดือนนี้
  highlights: string[];
  photos: PolaroidPhoto[];
  unlockDate?: string; // YYYY-MM-DD for Time Capsule lock
}

export interface SideMessage {
  id: string;
  from: PartnerSide;
  moodEmoji: string;
  title: string;
  content: string;
  createdAt: string;
  isSecret?: boolean;
  opened?: boolean;
  hearts: number;
}

export interface SideStatus {
  moodEmoji: string;
  moodText: string;
  hugsSent: number;
  updatedAt: string;
}

export interface TwoSidesData {
  status: Record<PartnerSide, SideStatus>;
  messages: SideMessage[];
}

export interface LoveCoupon {
  id: string;
  title: string;
  description: string;
  emoji: string;
  color: string;
  scratched: boolean;
  redeemed: boolean;
}

export interface BucketItem {
  id: string;
  text: string;
  category: 'travel' | 'food' | 'cozy' | 'dream';
  done: boolean;
  note?: string;
}

export interface QuizQuestion {
  id: string;
  question: string;
  options: string[];
  correctIndex: number;
  sweetFeedback: string;
}

export interface CustomTrack {
  id: string;
  title: string;
  artist: string;
  type: 'synth' | 'audio' | 'embed';
  synthId?: 'starlight' | 'sakura' | 'coffee';
  src?: string; // data URL or audio URL or YouTube/Spotify embed URL
  coverEmoji: string;
}

export interface AppData {
  profile: CoupleProfile;
  chapters: MonthlyChapter[];
  loveNotes: string[];
  coupons: LoveCoupon[];
  bucketList: BucketItem[];
  dateIdeas: string[];
  quiz: QuizQuestion[];
  playlist: CustomTrack[];
  twoSides?: TwoSidesData;
}
