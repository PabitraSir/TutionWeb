export interface TrainingSection {
  id: string;
  badge: string;
  titleEn: string;
  titleAs: string;
  summaryEn: string;
  summaryAs: string;
  points: {
    en: string;
    as: string;
  }[];
}

export const ADMIN_TRAINING_SECTIONS: TrainingSection[] = [
  {
    id: "motivate-every-learner",
    badge: "Step 1 • Student Motivation",
    titleEn: "How to Encourage Shy & Extra-Support Learners to Use the Website Regularly",
    titleAs: "অতিৰিক্ত সহায়ৰ প্ৰয়োজন থকা আৰু লাজকুৰীয়া ছাত্ৰ-ছাত্ৰীক ৱেবছাইট ব্যৱহাৰ কৰিবলৈ কেনেকৈ আগ্ৰহী কৰিব",
    summaryEn:
      "Some learners hesitate because they fear getting low marks or making mistakes with technology. Keep it joyful, reward effort, and make their first 3 visits effortless.",
    summaryAs:
      "কিছুমান ছাত্ৰ-ছাত্ৰীয়ে প্ৰায়ে কম নম্বৰ পোৱা বা মোবাইলত ভুল হোৱাৰ ভয় কৰে। সেয়েহে আৰম্ভণিতে তেওঁলোকক উৎসাহ দিয়ক আৰু শ্ৰেণীত প্ৰথম ৩ বাৰ একেলগে দেখুৱাই দিয়ক।",
    points: [
      {
        en: "Show a 2-minute live demo on your phone in class: open the website, tap Notes, and play a short Voice Note.",
        as: "শ্ৰেণীত আপোনাৰ ফোনত ২ মিনিটৰ লাইভ ডেম' দেখুৱাওক: ৱেবছাইট খোলক, নোটছত টিপা মাৰক আৰু এটা চুটি ভয়েচ নোট চলাই শুনাই দিয়ক।",
      },
      {
        en: "Upload 1-minute Audio Notes in Assamese/English for tricky topics — listening to your voice helps every student grasp concepts twice as fast!",
        as: "কঠিন বিষয়সমূহৰ বাবে অসমীয়া/ইংৰাজীত ১ মিনিটৰ Audio Note আপলোড কৰক — আপোনাৰ মাত শুনি প্ৰতিজন ছাত্ৰ-ছাত্ৰীয়ে অতি সোনকালে বুজি পায়!",
      },
      {
        en: "Praise the first 5 students who submit Homework or take an MCQ test in the next class — celebrate participation first.",
        as: "যিসকল ছাত্ৰ-ছাত্ৰীয়ে প্ৰথমে হোমৱৰ্ক জমা দিয়ে বা MCQ টেষ্ট দিয়ে, নম্বৰ যিয়েই নহওক পাছদিনা শ্ৰেণীত তেওঁলোকৰ নাম লৈ প্ৰশংসা কৰক।",
      },
      {
        en: "Enable the 'Enable Mobile Alerts' popup on their phone once during class so they get automatic updates.",
        as: "শ্ৰেণীতে এদিন তেওঁলোকৰ ফোনত 'Enable Mobile Alerts' বুটামটো টিপি দিয়ক যাতে নতুন নোটছ আহিলেই মোবাইলত নিজেই জাননী বাজে।",
      },
    ],
  },
  {
    id: "coach-assisted-registration",
    badge: "Step 2 • Coach-Assisted Signup",
    titleEn: "How the Academic Coach Can Register Students Who Need Assistance",
    titleAs: "যি ছাত্ৰ-ছাত্ৰীয়ে নিজে ৰেজিষ্টাৰ কৰিব নোৱাৰে, একাডেমিক ক'চে নিজে কেনেকৈ কৰি দিব",
    summaryEn:
      "Some students or parents may not be comfortable filling forms or cropping photos. You can register them in 20 seconds right from the 'All Students' tab.",
    summaryAs:
      "কিছুমান ছাত্ৰ-ছাত্ৰী বা অভিভাৱকে নিজে ফৰ্ম পূৰণ কৰিব নাজানিব পাৰে। তেনেক্ষেত্ৰত আপুনি 'All Students' টেবৰ পৰা '+ Register Student Manually' বুটাম টিপি ২০ ছেকেণ্ডতে একাউণ্ট বনাই দিব পাৰে।",
    points: [
      {
        en: "Go to Admin Dashboard → All Students → Click '+ Register Student Manually'.",
        as: "Admin Dashboard → All Students → '+ Register Student Manually' বুটামত টিপা মাৰক।",
      },
      {
        en: "Enter Student Name, select Class (6–12), choose Stream (for 11/12), enter their Mobile Number, and set an easy 4-digit PIN like 1234.",
        as: "ছাত্ৰজনৰ নাম, শ্ৰেণী (৬–১২), শাখা (১১/১২ হ'লে), মোবাইল নম্বৰ লিখক আৰু সহজ ৪-টা সংখ্যাৰ PIN (যেনে 1234) দি দিয়ক।",
      },
      {
        en: "Write their Mobile Number + PIN on their notebook cover and ask them to only tap 'Student Login' at home.",
        as: "তেওঁলোকৰ বহীৰ কভাৰত মোবাইল নম্বৰ আৰু PIN টো লিখি দিয়ক যাতে ঘৰত গৈ কেৱল 'Student Login' কৰিলেই হ'ল।",
      },
    ],
  },
  {
    id: "daily-active-routine",
    badge: "Step 3 • Daily Engagement Loop",
    titleEn: "Daily & Weekly Formula to Keep Every Student Active",
    titleAs: "প্ৰতিদিনে ছাত্ৰ-ছাত্ৰীক ৱেবছাইটত সক্ৰিয় (Active) ৰখাৰ দৈনিক নিয়ম",
    summaryEn:
      "Consistency beats complexity. A predictable daily rhythm turns checking the website into an automatic habit for every student.",
    summaryAs:
      "নিতৌ একে সময়ত সৰু কাম কৰিলে ছাত্ৰ-ছাত্ৰীৰ অভ্যাস গঢ় লৈ উঠে। তলত দিয়া নিয়মকেইটা অনুসৰণ কৰক:",
    points: [
      {
        en: "Right after class ends: Snap 2–4 photos of today's board/notes and upload under Notes (takes under 45 seconds).",
        as: "শ্ৰেণী শেষ হোৱাৰ লগে লগে আজিৰ ব'ৰ্ড বা নোটছৰ ২–৪ খন ফটো তুলি Notes ত আপলোড কৰক (৪৫ ছেকেণ্ডতকৈও কম সময় লাগে)।",
      },
      {
        en: "Click 'Send Link on WhatsApp' on Assignments so the exact homework link lands in the batch WhatsApp group immediately.",
        as: "হোমৱৰ্ক দিয়াৰ পাছত 'Send Link on WhatsApp' বুটাম টিপি টিউচনৰ হোৱাটছএপ গ্ৰুপত পোনপটীয়া লিংকটো দি দিয়ক।",
      },
      {
        en: "Every Sunday: Set a short 5-question MCQ Test. Students love seeing instant marks & confetti on their phone!",
        as: "প্ৰতি দেওবাৰে ৫টা প্ৰশ্নৰ এটা সৰু MCQ টেষ্ট দিয়ক। লগে লগে মোবাইলত ফলাফল আৰু নম্বৰ দেখি ছাত্ৰ-ছাত্ৰীসকল বহুত আনন্দিত হয়!",
      },
      {
        en: "Check 'Submitted Count' before the next class and send a 1-click WhatsApp reminder to pending students.",
        as: "পাছদিনাৰ ক্লাছৰ আগতে কোনে কোনে হোমৱৰ্ক জমা দিয়া নাই 'Submitted Count' চাই এটুকুৰা টিপাতেই WhatsApp ত সোঁৱৰাই দিয়ক।",
      },
    ],
  },
];
