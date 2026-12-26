import type { Accent } from "@/components/ui/styles";
import type { HowTo } from "@/lib/how-to";
import type { Lang, Text } from "@/lib/i18n/core";
import type { PageSeo } from "@/lib/seo";

// "বড় গেম": longer games that are Hottogol products but live on their own sites
// with their own code. Hottogol shows a card for each and an intro page
// (/games/<slug>) for the live ones.
//
// TO MAKE A GAME LIVE: set `live: true` and `url`. Nothing else. The card starts
// linking, and the intro page, sitemap entry and share image appear.
//
// While `live` is false, `url` stays null: an address nobody has registered yet
// could be taken by a stranger, so it must not be linked or written down here
// (this repo is public). tests/big-games.test.ts checks this.
//
// Only describe what the game really does (read its README / NIGHT-REPORT).

export type BigGame = {
  /** Intro page path is /games/<slug>. Must not clash with data/games. Never rename once live. */
  slug: string;
  title: Text;
  teaser: Text;
  /** Real picture of the game, 800×450 WebP in public/big-games/. */
  picture: string;
  pictureAlt: Text;
  emoji: string;
  accent: Accent;
  /** Schema.org genre, English. */
  genre: string;
  /** Intro page: what the game is. */
  about: readonly Text[];
  howTo: HowTo;
  seo: Record<Lang, PageSeo>;
} & ({ live: true; url: Text } | { live: false; url: null });

export const bigGames: readonly BigGame[] = [
  {
    slug: "shakrain",
    live: true,
    url: { en: "https://shakrain.pages.dev/?lang=en", bn: "https://shakrain.pages.dev/" },
    title: { en: "Shakrain: Kite Fight", bn: "সাকরাইন: ঘুড়ি কাটাকাটি" },
    teaser: {
      en: "The last evening of Poush, on an Old Dhaka rooftop. Pull, give slack, cut a neighbour's string and shout ভোকাট্টা!",
      bn: "পৌষের শেষ বিকেল, পুরান ঢাকার ছাদ। টান দিন, ঢিল দিন, পাশের ছাদের সুতা কাটুন, আর চিৎকার করুন: ভোকাট্টা!",
    },
    picture: "/big-games/shakrain.webp",
    pictureAlt: { en: "Two kites crossing strings over Old Dhaka rooftops at sunset", bn: "সূর্যাস্তে পুরান ঢাকার ছাদের ওপর দুই ঘুড়ির সুতা কাটাকাটি" },
    emoji: "🪁",
    accent: "tangerine",
    genre: "Action",
    about: [
      {
        en: "Shakrain is Old Dhaka's kite festival, held on the last day of the Bengali month of Poush. This game puts you on one of those rooftops with three kites, two minutes and six neighbours who all want to cut your string.",
        bn: "সাকরাইন পুরান ঢাকার ঘুড়ি উৎসব, হয় পৌষ মাসের শেষ দিনে। এই গেমে আপনি তেমনই এক ছাদে: হাতে তিনটা ঘুড়ি, সময় দুই মিনিট, আর ছয় প্রতিবেশী, সবাই আপনার সুতা কাটতে চান।",
      },
      {
        en: "The neighbours range from a kid who only knows how to pull to Natai Nana, who turns up for the last half minute and is hard to beat. The wind turns, loose kites drift past, and pitha arrives by balloon.",
        bn: "প্রতিবেশীদের মধ্যে আছে দোতলার পিচ্চি, যে শুধু টানতেই জানে। আবার আছেন নাটাই নানা, যিনি ওঠেন শেষ আধা মিনিটে, আর যাঁকে হারানো কঠিন। বাতাস দিক বদলায়, কাটা ঘুড়ি ভেসে যায়, বেলুনে চড়ে পিঠা আসে।",
      },
    ],
    howTo: {
      steps: [
        {
          en: "Hold the screen or the mouse button to pull the string, and slide to steer the kite. On a keyboard, use the arrow keys or WASD.",
          bn: "স্ক্রিন বা মাউসের বোতাম চেপে ধরলে সুতায় টান পড়ে, আঙুল সরালে ঘুড়ি ঘোরে। কিবোর্ডে তীর চিহ্ন বা WASD।",
        },
        {
          en: "Let go to give slack. The kite then drifts the way the rooftop flag is blowing.",
          bn: "ছেড়ে দিলে ঢিল। তখন ছাদের পতাকা যেদিকে ওড়ে, ঘুড়িও সেদিকে ভেসে যায়।",
        },
        {
          en: "Cross a neighbour's string and saw through it with short pulls until it snaps.",
          bn: "প্রতিবেশীর সুতার ওপর নিজের সুতা ফেলুন, তারপর ছোট ছোট টানে ঘষে কেটে দিন।",
        },
        {
          en: "Cut as many kites as you can in 120 seconds, before you run out of your own three.",
          bn: "১২০ সেকেন্ডে যত পারেন ঘুড়ি কাটুন, নিজের তিনটা ঘুড়ি শেষ হওয়ার আগেই।",
        },
      ],
      tips: [
        {
          en: "Watch the ring around your kite. Green is a full-strength pull. Let go before it turns red, or your own string gets cut.",
          bn: "ঘুড়ির চারপাশের গোল দাগটা দেখুন। সবুজ মানে টানে পুরো জোর। লাল হওয়ার আগেই ছাড়ুন, নইলে নিজের সুতাই কাটবে।",
        },
        {
          en: "Stay above your rival: the higher kite presses harder on the string below.",
          bn: "প্রতিপক্ষের ওপরে থাকুন। যাঁর ঘুড়ি ওপরে, তাঁর সুতার চাপ বেশি।",
        },
        {
          en: "In trouble? Break away. Your string slowly mends while nothing is touching it.",
          bn: "বিপদ দেখলে সরে যান। কিছুক্ষণ সুতা না লাগলে আপনার সুতা একটু একটু করে সারে।",
        },
      ],
      faq: [
        {
          q: { en: "Is the kite game free?", bn: "ঘুড়ির গেমটা কি ফ্রি?" },
          a: {
            en: "Yes. It has no ads, no purchases and no login, and your best score stays on your own device.",
            bn: "হ্যাঁ। বিজ্ঞাপন নেই, কিছু কিনতে হয় না, লগইনও লাগে না। সেরা স্কোর থাকে শুধু আপনার নিজের ফোনে বা কম্পিউটারে।",
          },
        },
        {
          q: { en: "Can I play Shakrain without the internet?", bn: "ইন্টারনেট ছাড়া কি সাকরাইন খেলা যায়?" },
          a: {
            en: "Yes, once you have opened it one time. After that it also runs offline, on a phone or a computer.",
            bn: "যায়, একবার খুলে নেওয়ার পর। তারপর ফোনে বা কম্পিউটারে ইন্টারনেট ছাড়াও চলে।",
          },
        },
        {
          q: { en: "When is Shakrain 2027?", bn: "সাকরাইন ২০২৭ কবে?" },
          a: {
            en: "Thursday, 14 January 2027, which is 30 Poush 1433 in Bangladesh's Bengali calendar. You will also see 15 January given for the festival, so check locally.",
            bn: "বৃহস্পতিবার, ১৪ জানুয়ারি ২০২৭, বাংলাদেশের বর্ষপঞ্জিতে ৩০ পৌষ ১৪৩৩। কোথাও কোথাও ১৫ জানুয়ারিও লেখা থাকে, তাই পাড়ায় জেনে নেওয়াই ভালো।",
          },
        },
      ],
    },
    seo: {
      en: {
        title: "Shakrain: Kite Fight — Free Old Dhaka Kite Game",
        description: "Fight kites over Old Dhaka's rooftops: pull, give slack and cut your neighbours' strings in two minutes. How to play, tips and a free play link.",
      },
      bn: {
        title: "সাকরাইন: ঘুড়ি কাটাকাটি গেম — ফ্রি অনলাইন",
        description: "পুরান ঢাকার ছাদে ঘুড়ি কাটাকাটির ফ্রি গেম: টান, ঢিল আর ভোকাট্টা! কীভাবে খেলবেন, জেতার টিপস আর খেলার লিংক এক পাতায়।",
      },
    },
  },
  {
    slug: "launch-sareng",
    live: false,
    url: null,
    title: { en: "Launch Sareng", bn: "লঞ্চের সারেং" },
    teaser: {
      en: "Night on the river, a full launch, and you at the wheel. Leave the crowded ghat, dodge the chars, and dock without spilling anyone's tea.",
      bn: "রাতের নদী, ভরা লঞ্চ, আর হাল আপনার হাতে। ভিড়ের ঘাট ছাড়ুন, চর এড়ান, তারপর এমনভাবে ভিড়ান যেন কারও চা না ছলকায়।",
    },
    picture: "/big-games/launch-sareng.webp",
    pictureAlt: { en: "Passenger launches lined up at a crowded, lit ghat at night, seen from above", bn: "ওপর থেকে দেখা রাতের ভিড়ের ঘাটে সারি বাঁধা লঞ্চ" },
    emoji: "🛳️",
    accent: "sky",
    genre: "Simulation",
    about: [
      {
        en: "You are the sareng, the captain of a Bangladeshi passenger launch at night. Back out of a crowded ghat, read the river, and nose in gently at the next one.",
        bn: "আপনি সারেং, রাতের এক যাত্রীবাহী লঞ্চের চালক। ভিড়ের ঘাট থেকে পিছিয়ে বের হবেন, নদী বুঝে চলবেন, তারপর পরের ঘাটে আস্তে করে ভিড়াবেন।",
      },
      {
        en: "There are three routes, all open from the start: a calm moonlit run, monsoon rain with sudden squalls, and winter fog that clears towards dawn. Nobody ever gets hurt; a failed trip ends on a sandbar with tea.",
        bn: "পথ তিনটা, শুরু থেকেই সব খোলা: শান্ত চাঁদনি রাত, দমকা বাতাসের আষাঢ়ের বৃষ্টি, আর পৌষের কুয়াশা, যা ভোরের দিকে কাটে। কেউ কখনো আহত হয় না; যাত্রা ভেস্তে গেলে চরে বসে চা।",
      },
    ],
    howTo: {
      steps: [
        {
          en: "Pick a route and read the short briefing: the job, the dangers there, and what ends the trip.",
          bn: "একটা পথ বেছে নিন, তারপর ছোট ব্রিফিংটা পড়ুন: কাজ কী, সেখানে বিপদ কী, আর কীসে যাত্রা শেষ হয়।",
        },
        {
          en: "Drag the wheel to steer and slide the lever for the engine. On a keyboard, use the arrow keys or WASD.",
          bn: "হাল টেনে লঞ্চ ঘোরান, লিভার ঠেলে ইঞ্জিন চালান। কিবোর্ডে তীর চিহ্ন বা WASD।",
        },
        {
          en: "Hold the horn (Space) to warn other boats, and drag on the river to aim the searchlight (L).",
          bn: "অন্য নৌকাকে জানাতে ভেঁপু চেপে ধরুন (Space), আর নদীর ওপর আঙুল টেনে সার্চলাইট ঘোরান (L)।",
        },
        {
          en: "Slow right down near the ghat, line up with the gap and touch gently.",
          bn: "ঘাটের কাছে গতি একদম কমান, ফাঁকা জায়গার সোজাসুজি আসুন, তারপর আলতো করে ছোঁয়ান।",
        },
      ],
      tips: [
        {
          en: "Enter the slot from a few metres upstream: the current will carry you down to the right place.",
          bn: "উজানের দিকে কয়েক মিটার সরে ঢুকুন। স্রোতই আপনাকে ঠিক জায়গায় নামিয়ে আনবে।",
        },
        {
          en: "If a launch wants to race you, let it pass. Racing never earns points.",
          bn: "কোনো লঞ্চ পাল্লা দিতে চাইলে ছেড়ে দিন। পাল্লা দিয়ে কখনো পয়েন্ট মেলে না।",
        },
      ],
      faq: [
        {
          q: { en: "How long is one trip?", bn: "একটা যাত্রা কতক্ষণের?" },
          a: {
            en: "About five to seven minutes, longer than Hottogol's usual one-minute games. You can also practise only the docking.",
            bn: "পাঁচ থেকে সাত মিনিটের মতো, হট্টগোলের এক মিনিটের গেমগুলোর চেয়ে লম্বা। চাইলে শুধু ঘাটে ভিড়ানোটাও অনুশীলন করা যায়।",
          },
        },
        {
          q: { en: "How is a trip scored?", bn: "নম্বর হয় কীভাবে?" },
          a: {
            en: "Out of 1,000: docking 300, safety 300, passenger comfort 200, time 100 and fuel 100.",
            bn: "মোট ১০০০: ঘাটে ভিড়ানো ৩০০, নিরাপত্তা ৩০০, যাত্রীর আরাম ২০০, সময় ১০০ আর জ্বালানি ১০০।",
          },
        },
        {
          q: { en: "Do I need sound for the fog route?", bn: "কুয়াশার পথে কি শব্দ লাগবেই?" },
          a: {
            en: "No. Every horn is also shown on the screen, so you can play it muted.",
            bn: "না। প্রতিটা ভেঁপু পর্দাতেও দেখা যায়, তাই শব্দ বন্ধ রেখেও খেলা যায়।",
          },
        },
      ],
    },
    seo: {
      en: {
        title: "Launch Sareng — Bangladeshi River Launch Game",
        description: "Captain a Bangladeshi passenger launch at night: leave the ghat, read the river through rain and fog, and dock gently. How to play and tips.",
      },
      bn: {
        title: "লঞ্চের সারেং — লঞ্চ চালানোর গেম",
        description: "রাতের নদীতে যাত্রীবাহী লঞ্চ চালানোর ফ্রি গেম: ঘাট ছাড়ুন, বৃষ্টি আর কুয়াশায় নদী বুঝে চলুন, আস্তে ভিড়ান। কীভাবে খেলবেন আর টিপস।",
      },
    },
  },
  {
    slug: "dhulomakha-bikel",
    live: false,
    url: null,
    title: { en: "Dhulomakha Bikel", bn: "ধুলোমাখা বিকেল" },
    // Hottogol already has Latim Fight and Kacher Guti: lead with danguli and the whole village afternoon.
    teaser: {
      en: "A whole dusty village afternoon: hit the guli in danguli, then marbles and latim in the same yard, until someone's mother calls.",
      bn: "গ্রামের পুরো একটা বিকেল: ডাংগুলিতে গুলি উড়িয়ে দিন, একই উঠানে মার্বেল আর লাটিমও আছে। বাড়ি থেকে ডাক পড়ার আগ পর্যন্ত।",
    },
    picture: "/big-games/dhulomakha-bikel.webp",
    pictureAlt: { en: "Children playing marbles, latim and danguli in a village at sunset", bn: "পড়ন্ত বিকেলে গ্রামে মার্বেল, লাটিম আর ডাংগুলি খেলছে বাচ্চারা" },
    emoji: "🌾",
    accent: "marigold",
    genre: "Sports",
    about: [
      {
        en: "Dhulomakha Bikel means “a dusty afternoon”. It is one village scene with three childhood games in it: danguli, marbles and latim (spinning tops).",
        bn: "একটাই গ্রামের দৃশ্য, তার ভেতরে ছোটবেলার তিন খেলা: ডাংগুলি, মার্বেল আর লাটিম।",
      },
      {
        en: "Danguli is the big one: field first and stop the rival's hits, then take the stick and beat their total. Distances are counted the old way: bari, duri, teri and on up to mek.",
        bn: "সবচেয়ে বড় খেলা ডাংগুলি। আগে ফিল্ডিং করে প্রতিপক্ষের মার আটকান, তারপর ডান্ডা হাতে তাদের মোট ছাড়িয়ে যান। দূরত্ব গোনা হয় পুরোনো নিয়মেই: বাড়ি, দুড়ি, তেড়ি থেকে মেক পর্যন্ত।",
      },
    ],
    howTo: {
      steps: [
        {
          en: "Tap danguli, marbles or latim in the village scene to choose what to play.",
          bn: "গ্রামের দৃশ্যে ডাংগুলি, মার্বেল বা লাটিমে চাপ দিয়ে খেলা বেছে নিন।",
        },
        {
          en: "In danguli, field two hits first, then bat until you have had four hits or two outs. There are two innings each.",
          bn: "ডাংগুলিতে আগে দুইটা মার ফিল্ডিং করুন, তারপর চার মার বা দুই আউট পর্যন্ত ব্যাট করুন। ইনিংস দুইটা করে।",
        },
        {
          en: "Marbles is the best of three boards. Latim goes to whoever wins four rounds first.",
          bn: "মার্বেলে তিন পালার মধ্যে যে বেশি জেতে। লাটিমে যে আগে চার দফা জেতে।",
        },
      ],
      tips: [
        {
          en: "When batting, aim for the gaps between fielders: a catch puts you out.",
          bn: "ব্যাট করার সময় ফিল্ডারদের ফাঁকে মারুন। ক্যাচ ধরলেই আউট।",
        },
        {
          en: "On a computer you can play all three games from the keyboard; the rules screen shows the keys.",
          bn: "কম্পিউটারে তিনটা খেলাই কিবোর্ডে খেলা যায়। কোন কি কী করে, নিয়মের পাতায় দেখানো আছে।",
        },
      ],
      faq: [
        {
          q: { en: "Is it the same as Hottogol's Latim Fight or Kacher Guti?", bn: "এটা কি হট্টগোলের লাটিম যুদ্ধ বা কাচের গুটির মতোই?" },
          a: {
            en: "No. Those are quick single games on this site. This is a separate, bigger game with its own rules, a village to play in, and danguli, which Hottogol doesn't have.",
            bn: "না। ওগুলো এই সাইটের ছোট আলাদা গেম। এটা নিজস্ব নিয়মের আলাদা, বড় গেম: একটা গ্রাম আছে, আর আছে ডাংগুলি, যা হট্টগোলে নেই।",
          },
        },
        {
          q: { en: "Are these the real village rules?", bn: "এগুলো কি গ্রামের আসল নিয়ম?" },
          a: {
            en: "They are based on them and simplified. Rules differ from place to place, so your own village may have played it another way.",
            bn: "আসল নিয়ম থেকেই নেওয়া, একটু সহজ করা। এলাকাভেদে নিয়ম বদলায়, তাই আপনার গ্রামে হয়তো অন্যভাবে খেলা হতো।",
          },
        },
        {
          q: { en: "How long does a village match last?", bn: "একটা ম্যাচ কতক্ষণ চলে?" },
          a: {
            en: "Usually one to three minutes, depending on the game and on how long you take to aim.",
            bn: "সাধারণত এক থেকে তিন মিনিট। কোন খেলা, আর তাক করতে কতক্ষণ নিচ্ছেন, তার ওপর নির্ভর করে।",
          },
        },
      ],
    },
    seo: {
      en: {
        title: "Dhulomakha Bikel — Danguli, Marbles & Latim Game",
        description: "Three Bangladeshi village games in one dusty afternoon: danguli, marbles and latim (spinning tops). How each one works, with tips to win.",
      },
      bn: {
        title: "ধুলোমাখা বিকেল — ডাংগুলি, মার্বেল আর লাটিম খেলা",
        description: "এক বিকেলে গ্রামের তিন খেলা: ডাংগুলি, মার্বেল আর লাটিম। কোনটা কীভাবে খেলে, জেতার টিপস আর নিয়মের কথা এক পাতায়।",
      },
    },
  },
];

export type LiveBigGame = Extract<BigGame, { live: true }>;

export const liveBigGames = (): LiveBigGame[] => bigGames.filter((g): g is LiveBigGame => g.live);

/** A live game by slug (games that aren't live have no page). */
export const getBigGame = (slug: string): LiveBigGame | undefined => liveBigGames().find((g) => g.slug === slug);
