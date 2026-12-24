import type { Accent } from "@/components/ui/styles";
import type { PassengerId, RankId, ThingKind } from "@/lib/games/cng-driver";
import type { Text } from "@/lib/i18n/core";

// All copy for CNG Driver (EN + BN). Passenger quotes stay Bangla in both
// languages, with an English gloss in EN. Humor targets the road, never people.

export const cngDriverCopy = {
  howTitle: { en: "How to play", bn: "কীভাবে খেলবেন" },
  how: [
    { en: "You drive the CNG for 90 seconds. It speeds up by itself: hold the left or right side of the road to steer, or use ← →.", bn: "৯০ সেকেন্ড আপনি সিএনজি চালাবেন। গতি নিজে থেকেই বাড়ে: ঘোরাতে রাস্তার বাঁ বা ডান পাশ চেপে ধরুন, অথবা ← →।" },
    { en: "Pull into the blue bay on the left and hold BRAKE to pick up a passenger. Drop them at the green one.", bn: "বাঁ পাশের নীল জায়গায় ঢুকে ব্রেক চেপে যাত্রী তুলুন। পরের সবুজ জায়গায় নামিয়ে দিন।" },
    { en: "Faster and smoother rides pay a bigger tip. Every bump costs ৳20.", bn: "দ্রুত আর মসৃণ যাত্রায় বকশিশ বেশি। প্রতিটা ধাক্কায় ৳২০ কাটা।" },
    { en: "Three hard crashes and the CNG goes to the garage.", bn: "তিনবার জোরে ধাক্কা খেলে সিএনজি সোজা গ্যারেজে।" },
  ],
  start: { en: "Start the CNG", bn: "সিএনজি স্টার্ট দিন" },
  best: { en: "Best", bn: "সেরা" },
  taka: { en: "Earned", bn: "আয়" },
  time: { en: "Time", bn: "সময়" },
  trips: { en: "Trips", bn: "ট্রিপ" },
  body: { en: "CNG", bn: "সিএনজি" },
  money: { en: "৳{n}", bn: "৳{n}" },
  seconds: { en: "{n}s", bn: "{n} সে." },
  kmh: { en: "{n} km/h", bn: "{n} কিমি/ঘ" },
  bodyLeft: { en: "{n} crashes left", bn: "আর {n} ধাক্কা" },
  pickup: { en: "Pick up: {who}", bn: "তুলুন: {who}" },
  drop: { en: "Drop: {who}", bn: "নামান: {who}" },
  metres: { en: "◀ {n} m", bn: "◀ {n} মি" },
  here: { en: "◀ BRAKE!", bn: "◀ ব্রেক!" },
  patience: { en: "Patience", bn: "ধৈর্য" },
  left: { en: "Steer left", bn: "বাঁয়ে ঘোরান" },
  right: { en: "Steer right", bn: "ডানে ঘোরান" },
  brake: { en: "BRAKE", bn: "ব্রেক" },
  soundOn: { en: "🔊 Sound on", bn: "🔊 শব্দ চালু" },
  soundOff: { en: "🔇 Sound off", bn: "🔇 শব্দ বন্ধ" },
  roadLabel: {
    en: "CNG Driver road. Hold left or right to steer and hold brake to stop. Keys: left and right arrows or A and D, and down arrow or Space to brake.",
    bn: "সিএনজি ড্রাইভারের রাস্তা। ঘোরাতে বাঁ বা ডান পাশ চেপে ধরুন, থামতে ব্রেক চেপে ধরুন। কী: বাঁ-ডান অ্যারো বা A ও D, ব্রেকে নিচের অ্যারো বা Space।",
  },
  countdown: [
    { en: "3…", bn: "৩…" },
    { en: "2…", bn: "২…" },
    { en: "GO!", bn: "চলো!" },
  ],
  dropped: { en: "+৳{fare} fare, +৳{tip} tip", bn: "ভাড়া +৳{fare}, বকশিশ +৳{tip}" },
  missedPickup: { en: "Missed the passenger. Another one is waiting ahead.", bn: "যাত্রী ফসকে গেল। সামনে আরেকজন দাঁড়িয়ে।" },
  missedDrop: { en: "You drove past the stop! Next bay ahead.", bn: "নামার জায়গা পেরিয়ে গেলেন! সামনে আরেকটা আছে।" },
  gaveUp: { en: "Out of patience: the passenger got out and walked.", bn: "ধৈর্য শেষ: যাত্রী নেমে হাঁটা দিলেন।" },
  bump: { en: "Bump! −৳20", bn: "ঝাঁকি! −৳২০" },
  crash: { en: "Hit {what}! −৳20", bn: "ধাক্কা! সামনে {what}। −৳২০" },
  splash: { en: "Waterlogged! Steering is slippery.", bn: "জলাবদ্ধতা! স্টিয়ারিং পিছলাচ্ছে।" },
  jam: { en: "🚦 Jam ahead: find the gap", bn: "🚦 সামনে জ্যাম: ফাঁক খুঁজুন" },
  phases: [
    { en: "Morning road", bn: "সকালের রাস্তা" },
    { en: "The road is waking up. Faster!", bn: "রাস্তা জেগে উঠছে। আরও জোরে!" },
    { en: "⏰ Office time! Everyone is late", bn: "⏰ অফিস টাইম! সবার দেরি হয়ে গেছে" },
  ],
  endTime: { en: "Shift over", bn: "শিফট শেষ" },
  endGarage: { en: "Straight to the garage", bn: "সোজা গ্যারেজে" },
  newBest: { en: "🎉 New personal best!", bn: "🎉 নতুন ব্যক্তিগত রেকর্ড!" },
  statTrips: { en: "Trips", bn: "ট্রিপ" },
  statBumps: { en: "Bumps", bn: "ধাক্কা" },
  statSpeed: { en: "Top speed", bn: "সর্বোচ্চ গতি" },
  statDistance: { en: "Distance", bn: "দূরত্ব" },
  distance: { en: "{n} m", bn: "{n} মি" },
  roadCode: { en: "Road code", bn: "রাস্তার কোড" },
  retry: { en: "↺ Drive again (new road)", bn: "↺ আবার চালান (নতুন রাস্তা)" },
  replay: { en: "Replay this exact road", bn: "একই রাস্তায় আবার" },
  shareText: {
    en: "I earned ৳{score} driving a CNG through Dhaka and became “{title}” 🛺 Same road, your turn:",
    bn: "ঢাকায় সিএনজি চালিয়ে ৳{score} কামিয়ে হলাম “{title}” 🛺 একই রাস্তা, এবার আপনার পালা:",
  },
} satisfies Record<string, Text | Text[]>;

export const passengerCopy: Record<PassengerId, { emoji: string; name: Text; hello: Text; bye: Text }> = {
  office: {
    emoji: "🧑‍💼",
    name: { en: "Late for the office", bn: "অফিসে লেট" },
    hello: { en: "“মামা, নয়টার মিটিং!” (My nine o'clock meeting!)", bn: "“মামা, নয়টার মিটিং!”" },
    bye: { en: "“বস এখনো আসে নাই!” (The boss isn't here yet!)", bn: "“বস এখনো আসে নাই!”" },
  },
  student: {
    emoji: "🎒",
    name: { en: "Student", bn: "ছাত্র" },
    hello: { en: "“মামা, স্টুডেন্ট ভাড়া!” (Student fare, please!)", bn: "“মামা, স্টুডেন্ট ভাড়া!”" },
    bye: { en: "“ক্লাস তো ক্যানসেল!” (Class got cancelled!)", bn: "“ক্লাস তো ক্যানসেল!”" },
  },
  bazar: {
    emoji: "🛍️",
    name: { en: "Bazar bags", bn: "বাজারের ব্যাগ" },
    hello: { en: "“সাবধানে, ডিম আছে!” (Careful, there are eggs!)", bn: "“সাবধানে, ডিম আছে!”" },
    bye: { en: "“একটা ডিমও ভাঙে নাই!” (Not one egg broke!)", bn: "“একটা ডিমও ভাঙে নাই!”" },
  },
  cake: {
    emoji: "🎂",
    name: { en: "Three-storey cake", bn: "তিনতলা কেক" },
    hello: { en: "“ঝাঁকি দিয়েন না, প্লিজ!” (No bumps, please!)", bn: "“ঝাঁকি দিয়েন না, প্লিজ!”" },
    bye: { en: "“কেক এখনো তিনতলা!” (Still three storeys!)", bn: "“কেক এখনো তিনতলা!”" },
  },
  family: {
    emoji: "👨‍👩‍👧",
    name: { en: "Family of five", bn: "পাঁচজনের পরিবার" },
    hello: { en: "“চাপাচাপি করে বসবো!” (We'll squeeze in!)", bn: "“চাপাচাপি করে বসবো!”" },
    bye: { en: "“সবাই নামছে তো?” (Is everyone out?)", bn: "“সবাই নামছে তো?”" },
  },
  airport: {
    emoji: "🧳",
    name: { en: "Flight to catch", bn: "ফ্লাইট ধরবে" },
    hello: { en: "“এয়ারপোর্ট, জলদি!” (Airport, quick!)", bn: "“এয়ারপোর্ট, জলদি!”" },
    bye: { en: "“ফ্লাইটও লেট!” (The flight is late too!)", bn: "“ফ্লাইটও লেট!”" },
  },
};

export const thingNames: Record<ThingKind, Text> = {
  rickshaw: { en: "a rickshaw", bn: "রিকশা" },
  cng: { en: "another CNG", bn: "আরেক সিএনজি" },
  car: { en: "a car", bn: "গাড়ি" },
  bus: { en: "a bus", bn: "বাস" },
  uturn: { en: "a U-turning car", bn: "ইউ-টার্নের গাড়ি" },
  pothole: { en: "a pothole", bn: "গর্ত" },
  water: { en: "a puddle", bn: "পানি" },
  cow: { en: "a cow", bn: "গরু" },
};

/** Signs on roadside shops (made-up, generic). */
export const shopSigns = ["চা", "ফার্মেসি", "ভাতঘর", "টেইলার্স", "মিষ্টি", "রিচার্জ", "সেলুন", "বিরিয়ানি"] as const;

export type DriverRank = { id: RankId; emoji: string; title: Text; blurb: Text; accent: Accent };

export const driverRanks: Record<RankId, DriverRank> = {
  "road-king": {
    id: "road-king",
    emoji: "👑",
    title: { en: "King of the Dhaka Road", bn: "ঢাকার রাস্তার রাজা" },
    blurb: { en: "Passengers fight over your back seat. Even the bus gave you side.", bn: "আপনার পেছনের সিট নিয়ে যাত্রীদের কাড়াকাড়ি। বাসও সাইড দিয়েছে।" },
    accent: "marigold",
  },
  "meter-master": {
    id: "meter-master",
    emoji: "🧾",
    title: { en: "Meter Master", bn: "মিটারের ওস্তাদ" },
    blurb: { en: "Good money, few bumps, and you actually stopped where they asked.", bn: "ভালো আয়, কম ঝাঁকি, আর যেখানে বলেছে সেখানেই থেমেছেন।" },
    accent: "cng",
  },
  "lane-finder": {
    id: "lane-finder",
    emoji: "🧭",
    title: { en: "Gap Finder", bn: "ফাঁক-সন্ধানী" },
    blurb: { en: "You found gaps, passengers and most of the potholes.", bn: "ফাঁক পেয়েছেন, যাত্রী পেয়েছেন, গর্তও প্রায় সব পেয়েছেন।" },
    accent: "sky",
  },
  learner: {
    id: "learner",
    emoji: "🔰",
    title: { en: "First Day on the Road", bn: "রাস্তায় প্রথম দিন" },
    blurb: { en: "The gas cost more than the fare. Tomorrow is another jam.", bn: "ভাড়ার চেয়ে গ্যাসের খরচ বেশি। কাল আবার নতুন জ্যাম।" },
    accent: "chili",
  },
};
