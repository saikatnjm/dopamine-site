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
    live: true,
    // One address for both languages: the game has its own language switch and no ?lang= link.
    url: "https://launch-sareng.pages.dev/",
    title: { en: "Launch Sareng", bn: "লঞ্চের সারেং" },
    teaser: {
      en: "An orange paddle steamer, a full deck, and you at the wheel. Sail from Sadarghat to Barishal and beyond, dodge the chars, and dock without spilling anyone's tea.",
      bn: "কমলা রঙের রকেট স্টিমার, ভরা ডেক, আর হাল আপনার হাতে। সদরঘাট থেকে বরিশাল ছাড়িয়ে চলুন, চর এড়ান, তারপর এমনভাবে ভিড়ান যেন কারও চা না ছলকায়।",
    },
    picture: "/big-games/launch-sareng-rocket.webp",
    pictureAlt: { en: "An orange paddle steamer on a wide river, with a long bridge and a launch ghat behind it", bn: "চওড়া নদীতে কমলা রঙের প্যাডেল স্টিমার, পেছনে লম্বা সেতু আর লঞ্চঘাট" },
    emoji: "🛳️",
    accent: "sky",
    genre: "Simulation",
    about: [
      {
        en: "You are the sareng, the captain of a Bangladeshi river launch. Back out of a crowded ghat, read the river, and nose in gently at the next one. A trawler and a speedboat are there to try too.",
        bn: "আপনি সারেং, বাংলাদেশের এক যাত্রীবাহী লঞ্চের চালক। ভিড়ের ঘাট থেকে পিছিয়ে বের হবেন, নদী বুঝে চলবেন, তারপর পরের ঘাটে আস্তে করে ভিড়াবেন। চাইলে ট্রলার আর স্পিডবোটও চালাতে পারেন।",
      },
      {
        en: "Twelve short levels run from Sadarghat in Dhaka past Barishal to Swarupkathi, from a first docking to thick fog. Or skip the clock and sail freely between 13 real ghats. Nobody ever gets hurt; a failed trip ends on a sandbar with tea.",
        bn: "ঢাকার সদরঘাট থেকে বরিশাল হয়ে স্বরূপকাঠি পর্যন্ত ১২টা ছোট লেভেল: শুরু ঘাটে ভিড়ানো শিখে, শেষ ঘন কুয়াশায়। আবার ঘড়ি ছাড়াই ১৩টা আসল ঘাটের মধ্যে ইচ্ছেমতো ঘোরা যায়। কেউ কখনো আহত হয় না; যাত্রা ভেস্তে গেলে চরে বসে চা।",
      },
    ],
    howTo: {
      steps: [
        {
          en: "Pick a level and read the short briefing: the job, the dangers there, and what ends the trip. Passing one opens the next.",
          bn: "একটা লেভেল বেছে নিন, তারপর ছোট ব্রিফিংটা পড়ুন: কাজ কী, সেখানে বিপদ কী, আর কীসে যাত্রা শেষ হয়। একটা পার হলে পরেরটা খোলে।",
        },
        {
          en: "Drag the wheel to steer and slide the lever for the engine. On a keyboard, use the arrow keys.",
          bn: "হাল টেনে লঞ্চ ঘোরান, লিভার ঠেলে ইঞ্জিন চালান। কিবোর্ডে তীর চিহ্ন।",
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
            en: "The first level gives you four minutes and the longest about seven, so it's slower than Hottogol's usual one-minute games. You can also practise only the docking.",
            bn: "প্রথম লেভেলে সময় চার মিনিট, সবচেয়ে লম্বাটায় সাত মিনিটের মতো। হট্টগোলের এক মিনিটের গেমগুলোর চেয়ে লম্বা। চাইলে শুধু ঘাটে ভিড়ানোটাও অনুশীলন করা যায়।",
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
          q: { en: "Do I need sound for the fog levels?", bn: "কুয়াশার লেভেলে কি শব্দ লাগবেই?" },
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
        description: "Captain a Bangladeshi river launch from Sadarghat to Barishal: leave the ghat, read the river through storm and fog, and dock gently. How to play and tips.",
      },
      bn: {
        title: "লঞ্চের সারেং — লঞ্চ চালানোর গেম",
        description: "সদরঘাট থেকে বরিশাল লঞ্চ চালানোর ফ্রি গেম: ঘাট ছাড়ুন, ঝড় আর কুয়াশায় নদী বুঝে চলুন, আস্তে ভিড়ান। কীভাবে খেলবেন আর টিপস।",
      },
    },
  },
  {
    slug: "dhulomakha-bikel",
    live: true,
    // One address for both languages: English is a setting inside the game.
    url: "https://gramer-khela.pages.dev/",
    title: { en: "Dhulomakha Bikel", bn: "ধুলোমাখা বিকেল" },
    // Hottogol already has Latim Fight and Kacher Guti: lead with danguli and the whole village afternoon.
    teaser: {
      en: "Cycle around a village and stop wherever a game is on: hit the guli in danguli, then hadudu, kanamachi, ludo and more. Thirteen games before the sun goes down.",
      bn: "সাইকেলে গ্রাম ঘুরুন, যেখানে খেলা চলছে সেখানেই নেমে পড়ুন: ডাংগুলিতে গুলি উড়িয়ে দিন, তারপর হাডুডু, কানামাছি, লুডু। এক বিকেলে তেরোটা খেলা।",
    },
    picture: "/big-games/dhulomakha-bikel-village.webp",
    pictureAlt: { en: "A girl on a bicycle arriving at a village yard where children are playing marbles", bn: "সাইকেলে চড়ে একটা মেয়ে গ্রামের উঠানে পৌঁছেছে, সেখানে বাচ্চারা মার্বেল খেলছে" },
    emoji: "🌾",
    accent: "marigold",
    genre: "Sports",
    about: [
      {
        en: "Dhulomakha Bikel means “a dusty afternoon”. You ride a bicycle around one village and play what the children there are playing: danguli, hadudu, satchara, kanamachi, bouchi, ekka-dokka, marbles, latim, ludo, six guti, mango picking, slingshot and swimming.",
        bn: "একটা গ্রাম, একটা সাইকেল, আর ছোটবেলার তেরোটা খেলা: ডাংগুলি, হাডুডু, সাতচাড়া, কানামাছি, বউচি, এক্কাদোক্কা, মার্বেল, লাটিম, লুডু, ছয় গুটি, আম পাড়া, গুলতি আর সাঁতার।",
      },
      {
        en: "In danguli you field first and stop the rival's hits, then take the stick and beat their total. Distances are counted the old way: bari, duri, teri and on up to mek.",
        bn: "ডাংগুলিতে আগে ফিল্ডিং করে প্রতিপক্ষের মার আটকান, তারপর ডান্ডা হাতে তাদের মোট ছাড়িয়ে যান। দূরত্ব গোনা হয় পুরোনো নিয়মেই: বাড়ি, দুড়ি, তেড়ি থেকে মেক পর্যন্ত।",
      },
    ],
    howTo: {
      steps: [
        {
          en: "Ride with the arrow keys or by holding your finger where you want to go, or pick a place on the map. Stop where a game is on to join it.",
          bn: "তীর চিহ্ন দিয়ে বা আঙুল চেপে ধরে সাইকেল চালান, অথবা ম্যাপে একটা জায়গা বেছে নিন। যেখানে খেলা চলছে, সেখানে থেমে নেমে পড়ুন।",
        },
        {
          en: "In danguli, field two hits first, then bat until you have had four hits or two outs. There are two innings each.",
          bn: "ডাংগুলিতে আগে দুইটা মার ফিল্ডিং করুন, তারপর চার মার বা দুই আউট পর্যন্ত ব্যাট করুন। ইনিংস দুইটা করে।",
        },
        {
          en: "Marbles is the best of three boards. Latim goes to whoever wins three rounds first.",
          bn: "মার্বেলে তিন পালার মধ্যে যে বেশি জেতে। লাটিমে যে আগে তিন দফা জেতে।",
        },
      ],
      tips: [
        {
          en: "When batting, aim for the gaps between fielders: a catch puts you out.",
          bn: "ব্যাট করার সময় ফিল্ডারদের ফাঁকে মারুন। ক্যাচ ধরলেই আউট।",
        },
        {
          en: "On a computer you can play every game from the keyboard; the rules screen shows the keys.",
          bn: "কম্পিউটারে সব খেলাই কিবোর্ডে খেলা যায়। কোন কি কী করে, নিয়মের পাতায় দেখানো আছে।",
        },
      ],
      faq: [
        {
          q: { en: "Is it the same as Hottogol's Latim Fight or Kacher Guti?", bn: "এটা কি হট্টগোলের লাটিম যুদ্ধ বা কাচের গুটির মতোই?" },
          a: {
            en: "No. Those are quick single games on this site. This is a separate, bigger game with its own rules, a village to cycle around, and danguli, hadudu and others that Hottogol doesn't have.",
            bn: "না। ওগুলো এই সাইটের ছোট আলাদা গেম। এটা নিজস্ব নিয়মের আলাদা, বড় গেম: সাইকেলে ঘোরার একটা গ্রাম আছে, আর আছে ডাংগুলি, হাডুডুর মতো খেলা, যা হট্টগোলে নেই।",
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
          q: { en: "How many levels are there?", bn: "ধাপ কয়টা?" },
          a: {
            en: "Ten in each of the thirteen games. The first is easy, and later ones add rivals or new things to watch for.",
            bn: "তেরোটা খেলার প্রতিটায় দশটা করে। প্রথমটা সহজ, পরের ধাপে প্রতিপক্ষ বাড়ে বা নতুন কিছু যোগ হয়।",
          },
        },
      ],
    },
    seo: {
      en: {
        title: "Dhulomakha Bikel — 13 Bangladeshi Village Games",
        description: "Danguli, hadudu, kanamachi, marbles, latim, ludo and more: 13 Bangladeshi village games in one free browser game. How to play, with tips to win.",
      },
      bn: {
        title: "ধুলোমাখা বিকেল — গ্রামের ১৩টা খেলা এক গেমে",
        description: "ডাংগুলি, হাডুডু, কানামাছি, মার্বেল, লাটিম, লুডুসহ গ্রামের ১৩টা খেলা এক ফ্রি গেমে। কীভাবে খেলবেন, জেতার টিপস আর নিয়মের কথা এক পাতায়।",
      },
    },
  },
];

export type LiveBigGame = Extract<BigGame, { live: true }>;

export const liveBigGames = (): LiveBigGame[] => bigGames.filter((g): g is LiveBigGame => g.live);

/** A live game by slug (games that aren't live have no page). */
export const getBigGame = (slug: string): LiveBigGame | undefined => liveBigGames().find((g) => g.slug === slug);
