import { AppData } from '../types';

// Cute illustrated SVG data URLs so Polaroids look charming out-of-the-box before uploading real photos
function makeCutePolaroidSvg(bg1: string, bg2: string, emoji: string, subtext: string): string {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 340">
    <defs>
      <linearGradient id="g" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="${bg1}"/>
        <stop offset="100%" stop-color="${bg2}"/>
      </linearGradient>
    </defs>
    <rect width="400" height="340" fill="url(#g)"/>
    <circle cx="70" cy="60" r="45" fill="rgba(255,255,255,0.22)"/>
    <circle cx="340" cy="270" r="65" fill="rgba(255,255,255,0.18)"/>
    <circle cx="320" cy="70" r="24" fill="rgba(255,255,255,0.25)"/>
    <text x="200" y="168" font-size="78" text-anchor="middle" dominant-baseline="middle">${emoji}</text>
    <text x="200" y="255" font-size="18" font-family="sans-serif" fill="#ffffff" font-weight="600" text-anchor="middle" opacity="0.95">${subtext}</text>
  </svg>`;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

export const DEFAULT_APP_DATA: AppData = {
  profile: {
    partner1: 'เค้า',
    partner2: 'เธอ',
    startDate: '2026-09-06',
    pin: '6968',
    pinHint: 'รหัสลับของสองเรา 💕',
    heroGreeting: 'ทุก ๆ เดือนที่ผ่านไป คืออีกหนึ่งหน้าที่อบอุ่นที่สุดในชีวิต',
    theme: 'pastel',
  },
  chapters: [
    {
      id: 'month-1',
      monthNumber: 1,
      title: 'จุดเริ่มต้นของสองเรา',
      dateLabel: 'เดือนที่ 1',
      moodEmoji: '🌸',
      location: 'คาเฟ่ร้านโปรด',
      songNote: 'Starlight Lullaby — เพลงที่ฟังด้วยกันครั้งแรก',
      letter:
        'ขอบคุณที่เข้ามาเป็นความสบายใจในทุก ๆ วันนะ ตั้งแต่วันแรกที่ตกลงเป็นแฟนกัน โลกใบนี้ก็ดูสดใสขึ้นเยอะเลย แค่ได้คุยกันก่อนนอนทุกคืนก็มีความสุขมาก ๆ แล้ว สัญญาว่าจะค่อย ๆ เรียนรู้และดูแลกันไปเรื่อย ๆ นะ 💕',
      partnerLetter:
        'เค้าก็ดีใจเหมือนกันที่ได้เจอกับเธอ ขอบคุณที่คอยใส่ใจและตามใจกันเสมอนะ อยู่ด้วยกันไปนาน ๆ เลย 💗',
      highlights: [
        'เดทแรกที่เขินจนยิ้มไม่หุบ',
        'จับมือกันครั้งแรกตอนเดินกลับ',
        'โทรคุยกันจนเผลอหลับไปพร้อมกัน',
      ],
      photos: [
        {
          id: 'p1',
          url: makeCutePolaroidSvg('#ff9a9e', '#fecfef', '☕🍰', 'First Coffee Date'),
          caption: 'กาแฟแก้วแรกที่หวานกว่าปกติ',
          date: 'Month 1',
          rotation: -3,
          sticker: '💗',
          likes: 12,
        },
        {
          id: 'p2',
          url: makeCutePolaroidSvg('#a18cd1', '#fbc2eb', '🌙✨', 'Late Night Call'),
          caption: 'คุยกันเพลินจนลืมดูเวลา',
          date: 'Month 1',
          rotation: 2.5,
          sticker: '✨',
          likes: 9,
        },
      ],
    },
    {
      id: 'month-2',
      monthNumber: 2,
      title: 'เดือนแห่งรอยยิ้มและของอร่อย',
      dateLabel: 'เดือนที่ 2',
      moodEmoji: '🍓',
      location: 'เดินเล่นริมแม่น้ำ & ร้านชาบู',
      songNote: 'Sakura Waltz — ฟีลละมุน ๆ ตอนนั่งรถด้วยกัน',
      letter:
        'ครบ 2 เดือนแล้ว! รู้ตัวอีกทีก็มีรูปของกินเต็มเครื่องไปหมด แต่สิ่งที่ชอบที่สุดคือการได้เห็นเธอยิ้มเวลาเจอของอร่อย ขอบคุณที่คอยอยู่ข้าง ๆ ทั้งวันที่เหนื่อยและวันที่สดใสนะ รักเธอมากขึ้นทุกวันเลย 🫶',
      highlights: [
        'ตะลุยกินของอร่อยด้วยกันทั้งวัน',
        'ถ่ายรูปตู้สติกเกอร์ด้วยกันครั้งแรก',
        'เริ่มมีมุกตลกที่เข้าใจกันแค่สองคน',
      ],
      photos: [
        {
          id: 'p3',
          url: makeCutePolaroidSvg('#f6d365', '#fda085', '🍲🥢', 'Shabu Night'),
          caption: 'สายกินตัวจริง อร่อยทุกมื้อที่มีเธอ',
          date: 'Month 2',
          rotation: 2,
          sticker: '🍓',
          likes: 15,
        },
        {
          id: 'p4',
          url: makeCutePolaroidSvg('#84fab0', '#8fd3f4', '📸🎀', 'Photo Booth'),
          caption: 'รูปคู่ใบโปรดที่เก็บไว้ในกระเป๋าตังค์',
          date: 'Month 2',
          rotation: -2.5,
          sticker: '🦋',
          likes: 18,
        },
      ],
    },
    {
      id: 'month-3',
      monthNumber: 3,
      title: 'สุขสันต์วันครบรอบเดือนนี้',
      dateLabel: 'เดือนที่ 3',
      moodEmoji: '💖',
      location: 'ที่ไหนก็ได้ที่มีเธอ',
      songNote: 'Warm Coffee Morning — อบอุ่นเหมือนตอนเช้าวันหยุด',
      letter:
        'เดินทางมาถึงเดือนที่ 3 แล้วนะ ขอบคุณที่จับมือกันแน่นขนาดนี้ ไม่ว่าวันข้างหน้าจะเป็นยังไง อยากให้เรามีกันและกันแบบนี้ไปอีกหลาย ๆ เดือน หลาย ๆ ปีเลยนะ เว็บนี้ทำไว้เพื่อเก็บทุกเดือนของเราต่อจากนี้ไปเรื่อย ๆ เลย! 🌷✨',
      highlights: [
        'เปิดเว็บวันครบรอบของเราอย่างเป็นทางการ!',
        'วางแผนทริปเที่ยวด้วยกันในเดือนหน้า',
        'รักกันมากกว่าเดือนที่แล้วอีก 100 เท่า',
      ],
      photos: [
        {
          id: 'p5',
          url: makeCutePolaroidSvg('#ff758c', '#ff7eb3', '💐💌', 'Happy Mensiversary'),
          caption: 'ดอกไม้และจดหมายสำหรับคนเก่ง',
          date: 'Month 3',
          rotation: -1.5,
          sticker: '💖',
          likes: 24,
        },
      ],
    },
    {
      id: 'month-4-capsule',
      monthNumber: 4,
      title: 'Time Capsule: จดหมายถึงเดือนหน้า',
      dateLabel: 'เดือนที่ 4 (รอปลดล็อก)',
      moodEmoji: '🔒',
      location: 'ความลับสำหรับเดือนหน้า',
      songNote: 'รอเปิดฟังพร้อมกันในวันครบรอบเดือนถัดไป',
      letter:
        'เย้! ปลดล็อกเดือนที่ 4 แล้ว ขอให้เดือนนี้เต็มไปด้วยเรื่องราวดี ๆ และรอยยิ้มกว้าง ๆ ของเราสองคนนะ อย่าลืมกดปุ่ม "เพิ่ม/แก้ไขเดือน" เพื่อเติมรูปและเรื่องราวของเดือนนี้กัน!',
      highlights: ['เตรียมอัปเดตความทรงจำใหม่ของเดือนที่ 4'],
      photos: [],
      unlockDate: '2027-01-06',
    },
  ],
  loveNotes: [
    'ชอบเวลายิ้มจนตาหยี น่ารักที่สุดในโลกเลย 🌷',
    'ขอบคุณที่คอยรับฟังเรื่องราวในแต่ละวันของเค้าเสมอนะ 💗',
    'อยู่ด้วยแล้วรู้สึกเป็นตัวเองได้ 100% แบบไม่ต้องฝืนเลย',
    'เสียงหัวเราะของเธอคือเพลงที่เพราะที่สุดของเค้า 🎶',
    'ชอบความใส่ใจเล็ก ๆ น้อย ๆ ที่เธอทำให้โดยไม่ต้องขอ',
    'ไม่ว่าวันไหนจะเหนื่อยแค่ไหน แค่ได้กอดเธอก็หายเหนื่อยแล้ว 🧸',
    'ขอบคุณที่จับมือกันไว้แน่น ๆ เสมอนะ 🫶',
    'เธอคือคนแรกที่เค้าอยากเล่าเรื่องดี ๆ ให้ฟังในทุกวัน ✨',
    'น่ารักแม้กระทั่งตอนง่วงนอน 🌙',
    'ดีใจมาก ๆ ที่เราได้มาเจอกันนะ โชคดีที่สุดเลย 🍀',
    'สัญญาว่าจะคอยเป็นกำลังใจให้เธอในทุกความฝันเลย',
    'รักเธอมากขึ้นกว่าเมื่อวาน และจะรักมากขึ้นอีกในวันพรุ่งนี้ 💖',
  ],
  coupons: [
    {
      id: 'c1',
      title: 'คูปองเลี้ยงชาบู / บุฟเฟต์ 1 มื้อ',
      description: 'เลือกร้านที่อยากกินได้เลย เค้าเปย์เองไม่อั้น!',
      emoji: '🍲',
      color: '#ff9a9e',
      scratched: false,
      redeemed: false,
    },
    {
      id: 'c2',
      title: 'คูปองกอดชาร์จพลังไม่จำกัดเวลา',
      description: 'ใช้ได้ทุกเมื่อที่เหนื่อย ง่วง หรืออยากอ้อน',
      emoji: '🧸',
      color: '#a18cd1',
      scratched: false,
      redeemed: false,
    },
    {
      id: 'c3',
      title: 'คูปองตามใจแฟน 1 วันเต็ม',
      description: 'อยากไปไหน อยากกินอะไร อยากดูหนังเรื่องไหน จัดให้หมด!',
      emoji: '👑',
      color: '#fbc2eb',
      scratched: false,
      redeemed: false,
    },
    {
      id: 'c4',
      title: 'คูปองห้ามงอน / ง้อทันที',
      description: 'ยื่นใบนี้ปุ๊บ ต้องยิ้มให้กันและกอดกันทันที ห้ามงอนต่อ!',
      emoji: '💌',
      color: '#84fab0',
      scratched: false,
      redeemed: false,
    },
  ],
  bucketList: [
    { id: 'b1', text: 'ไปดูพระอาทิตย์ตกริมทะเลด้วยกัน', category: 'travel', done: false },
    { id: 'b2', text: 'ทำอาหารกินด้วยกันที่บ้าน 1 มื้อเต็ม', category: 'cozy', done: false },
    { id: 'b3', text: 'ไปถ่ายรูปตู้สติกเกอร์ให้ครบทุกธีม', category: 'cozy', done: true },
    { id: 'b4', text: 'ตะลุยกินของอร่อยเยาวราชตอนกลางคืน', category: 'food', done: false },
    { id: 'b5', text: 'นอนดูดาวและดูหนังมาราธอนข้ามคืน', category: 'cozy', done: false },
    { id: 'b6', text: 'ไปเที่ยวต่างจังหวัด/ขึ้นดอยรับลมหนาวด้วยกัน', category: 'travel', done: false },
    { id: 'b7', text: 'แลกของขวัญทำมือในวันครบรอบ 1 ปี', category: 'dream', done: false },
    { id: 'b8', text: 'เก็บออมเงินทริปต่างประเทศด้วยกัน', category: 'dream', done: false },
  ],
  dateIdeas: [
    '🍲 กินชาบูร้านโปรด',
    '☕ Cafe Hopping ถ่ายรูปเล่น',
    '🎬 ดูหนัง & กินป๊อปคอร์น',
    '🎨 เวิร์กชอปวาดรูป / ปั้นดิน',
    '🌅 เดินเล่นสวนสาธารณะตอนเย็น',
    '🍣 บุฟเฟต์แซลมอนฉ่ำ ๆ',
    '🎳 โยนโบว์ลิ่ง / เล่นเกมอาร์เคด',
    '🏠 ทำอาหารกินเอง + ดูซีรีส์ที่บ้าน',
  ],
  quiz: [
    {
      id: 'q1',
      question: 'รหัสลับประจำเว็บวันครบรอบของเราคือเลขอะไรเอ่ย?',
      options: ['1234', '6968', '9999', '0000'],
      correctIndex: 1,
      sweetFeedback: 'ถูกต้องที่สุด! ความจำดีมาก รับจุ๊บไปเลย 1 ที 😘',
    },
    {
      id: 'q2',
      question: 'เวลาอยู่ด้วยกัน อะไรที่ทำให้มีความสุขที่สุด?',
      options: [
        'ได้กินของอร่อยด้วยกัน',
        'ได้คุยกันเรื่อยเปื่อยไม่รู้เบื่อ',
        'ได้กอดและจับมือกัน',
        'ถูกทุกข้อเลย! ขอแค่มีเธอ',
      ],
      correctIndex: 3,
      sweetFeedback: 'ใช่เลย! แค่มีเธออยู่ข้าง ๆ อะไรก็ดีไปหมด 💕',
    },
    {
      id: 'q3',
      question: 'เราจะอัปเดตสมุดบันทึกเว็บนี้ไปเรื่อย ๆ นานแค่ไหน?',
      options: ['แค่เดือนนี้เดือนเดียว', 'สัก 3 เดือน', 'ทุก ๆ เดือนไปเรื่อย ๆ จนแก่เลย!', 'แล้วแต่อารมณ์'],
      correctIndex: 2,
      sweetFeedback: 'สัญญาแล้วนะ! มาเติมความทรงจำใหม่ด้วยกันทุกเดือนเลย 🌷',
    },
  ],
  playlist: [
    {
      id: 't1',
      title: 'Starlight Music Box',
      artist: 'Sweet Lullaby (Built-in)',
      type: 'synth',
      synthId: 'starlight',
      coverEmoji: '🌙',
    },
    {
      id: 't2',
      title: 'Sakura Waltz',
      artist: 'Romantic Piano (Built-in)',
      type: 'synth',
      synthId: 'sakura',
      coverEmoji: '🌸',
    },
    {
      id: 't3',
      title: 'Warm Coffee Morning',
      artist: 'Cozy Lo-fi Box (Built-in)',
      type: 'synth',
      synthId: 'coffee',
      coverEmoji: '☕',
    },
  ],
  twoSides: {
    status: {
      partner1: {
        moodEmoji: '🥰',
        moodText: 'กำลังคิดถึงเธออยู่น้าา วันนี้สู้ ๆ นะคนเก่ง!',
        hugsSent: 5,
        updatedAt: 'วันนี้',
      },
      partner2: {
        moodEmoji: '🌷',
        moodText: 'คิดถึงเหมือนกันเลย อยากเจอกันแล้ว 💗',
        hugsSent: 7,
        updatedAt: 'วันนี้',
      },
    },
    messages: [
      {
        id: 'm1',
        from: 'partner1',
        moodEmoji: '💌',
        title: 'ถึงคนน่ารักของเค้า',
        content: 'ขอบคุณที่เป็นความสุขเล็ก ๆ ในทุกวันของเค้านะ อย่าลืมกินข้าวให้ตรงเวลาแล้วก็พักผ่อนเยอะ ๆ ด้วย รักเธอมาก ๆ เลย 🫶',
        createdAt: 'เดือนนี้',
        isSecret: false,
        opened: true,
        hearts: 4,
      },
      {
        id: 'm2',
        from: 'partner2',
        moodEmoji: '🎁',
        title: 'ข้อความลับสำหรับเธอ (แตะเพื่อเปิด!)',
        content: 'แอบมาบอกว่ารักเธอมากกกก ขอบคุณที่ทำเว็บวันครบรอบน่ารัก ๆ แบบนี้ให้นะ สัญญาว่าจะเข้ามาเขียนให้ทุกเดือนเลย! 💖✨',
        createdAt: 'เดือนนี้',
        isSecret: true,
        opened: false,
        hearts: 6,
      },
    ],
  },
};
