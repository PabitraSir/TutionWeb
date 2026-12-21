import type { NoteItem } from "@/components/student/NoteViewerModal";
import type { AssignmentItem } from "@/components/student/AssignmentSubmitModal";
import type { TestItem } from "@/components/student/TestRunnerModal";
import type { NoticeItem } from "@/components/admin/NoticesManager";
import type { BatchmateItem } from "@/components/student/BatchmatesPanel";
import type { DiscussionMsg } from "@/components/DiscussionRoom";

export const PREVIEW_BATCHMATES: BatchmateItem[] = [
  {
    id: "preview-student",
    name: "Rohan Kalita",
    schoolName: "Cotton Collegiate Govt. H.S. School",
    classLevel: 10,
    stream: null,
    avatar: "",
  },
  {
    id: "prev-mate-2",
    name: "Ananya Bora",
    schoolName: "Don Bosco High School",
    classLevel: 10,
    stream: null,
    avatar: "",
  },
  {
    id: "prev-mate-3",
    name: "Bikash Sarma",
    schoolName: "Nichols High School",
    classLevel: 10,
    stream: null,
    avatar: "",
  },
];

export const PREVIEW_DISCUSSION: DiscussionMsg[] = [
  {
    id: "prev-msg-1",
    classLevel: 10,
    senderId: "admin-sir",
    senderRole: "admin",
    senderName: "Academic Coach",
    senderAvatar: "",
    text: "Welcome to Class 10 Discussion Group! Ask any Math or Science doubt here anytime.",
    createdAt: new Date(Date.now() - 3600_000).toISOString(),
  },
  {
    id: "prev-msg-2",
    classLevel: 10,
    senderId: "prev-mate-2",
    senderRole: "student",
    senderName: "Ananya Bora",
    senderAvatar: "",
    text: "Can someone explain Question 3 of Exercise 4.2?",
    createdAt: new Date(Date.now() - 1800_000).toISOString(),
  },
];

export const PREVIEW_NOTICES: NoticeItem[] = [
  {
    id: "prev-notice-1",
    title: "Sunday Extra Revision Class at 8:00 AM",
    message:
      "All Class 10 students are requested to attend Sunday's Math & Science revision batch with their Geometry box.\nদেওবাৰে ৰাতিপুৱা ৮ বজাত গণিত আৰু বিজ্ঞানৰ বিশেষ ৰিভিজন ক্লাছ হ'ব।",
    priority: "important",
    isPinned: true,
    classes: [10],
    streams: [],
    attachment: null,
    createdAt: new Date().toISOString(),
  },
];

export const PREVIEW_STUDENT = {
  userId: "preview-student",
  role: "student" as const,
  name: "Rohan Kalita",
  schoolName: "Cotton Collegiate Govt. H.S. School",
  classLevel: 10,
  stream: null,
  mobile: "9876543210",
  avatar: "",
};

export const PREVIEW_NOTES: NoteItem[] = [
  {
    id: "prev-note-1",
    title: "Quadratic Equations — Easy Formula Sheet & Tricks",
    description: "Revise these 4 steps before solving Exercise 4.2.",
    noteType: "text",
    contentText:
      "1. Standard Form: ax² + bx + c = 0 (a ≠ 0)\n2. Discriminant (D) = b² - 4ac\n3. If D > 0 → Two distinct real roots\n4. If D = 0 → Two equal real roots\n5. Quadratic Formula: x = (-b ± √D) / 2a",
    mediaFiles: [],
    externalLink: "",
    linkPlatform: "",
    mcqs: [],
    classes: [10],
    streams: [],
    subjects: ["Math"],
    customSubjects: [],
    createdAt: new Date().toISOString(),
  },
  {
    id: "prev-note-2",
    title: "Chemical Reactions & Equations — Quick Practice MCQ",
    description: "Test your understanding in 2 minutes!",
    noteType: "mcq",
    contentText: "",
    mediaFiles: [],
    externalLink: "",
    linkPlatform: "",
    mcqs: [
      {
        question: "Which gas is produced when zinc reacts with dilute HCl?",
        options: ["Oxygen", "Hydrogen", "Nitrogen", "Carbon dioxide"],
        correctIndex: 1,
        explanation: "Metal + Acid → Salt + Hydrogen gas (H₂).",
      },
      {
        question: "What is the chemical formula of quick lime?",
        options: ["Ca(OH)₂", "CaCO₃", "CaO", "CaCl₂"],
        correctIndex: 2,
        explanation: "Calcium oxide (CaO) is called quick lime.",
      },
    ],
    classes: [10],
    streams: [],
    subjects: ["General Science"],
    customSubjects: [],
    createdAt: new Date().toISOString(),
  },
  {
    id: "prev-note-3",
    title: "Tenses & Active-Passive Voice Video Lesson",
    description: "Watch this clear explanation video from your Academic Coach.",
    noteType: "link",
    contentText: "",
    mediaFiles: [],
    externalLink: "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
    linkPlatform: "youtube",
    mcqs: [],
    classes: [10],
    streams: [],
    subjects: ["English"],
    customSubjects: [],
    createdAt: new Date().toISOString(),
  },
];

export const PREVIEW_ASSIGNMENTS: AssignmentItem[] = [
  {
    id: "prev-hw-1",
    title: "Exercise 4.2 — Solve Questions 1 to 5 in Notebook",
    description:
      "Solve neatly in your notebook and upload clear photos of your pages (up to 30 photos allowed).",
    classes: [10],
    subjects: ["Math"],
    customSubjects: [],
    allowedFormats: ["long", "images", "pdf"],
    mcqs: [],
    attachments: [],
    dueDate: new Date(Date.now() + 2 * 86400000).toISOString(),
    totalMarks: 20,
    mySubmission: null,
  },
  {
    id: "prev-hw-2",
    title: "অসমীয়া ব্যাকৰণ — সমাস আৰু সন্ধি অনুশীলনী",
    description: "Submit written answers or photos of your Assamese homework.",
    classes: [10],
    subjects: ["Assamese"],
    customSubjects: [],
    allowedFormats: ["long", "images"],
    mcqs: [],
    attachments: [],
    dueDate: new Date(Date.now() - 86400000).toISOString(),
    totalMarks: 15,
    mySubmission: {
      id: "sub-prev-2",
      mcqAnswers: [],
      mcqScore: 0,
      longAnswer: "Completed in notebook and uploaded.",
      marksAwarded: 14,
      teacherFeedback: "Very neat handwriting! Keep up the daily practice.",
      status: "graded",
    },
  },
];

export const PREVIEW_TESTS: TestItem[] = [
  {
    id: "prev-test-1",
    title: "Sunday Weekly Science MCQ Quiz",
    description: "Instant auto-evaluated test with 3 sample questions.",
    classes: [10],
    subjects: ["General Science"],
    customSubjects: [],
    testFormat: "mcq",
    durationMinutes: 15,
    totalMarks: 3,
    mcqs: [
      {
        question: "The SI unit of electric current is:",
        options: ["Volt", "Ampere", "Ohm", "Watt"],
        correctIndex: 1,
        marks: 1,
      },
      {
        question: "Which mirror is used as a rear-view mirror in vehicles?",
        options: ["Concave", "Convex", "Plane", "None"],
        correctIndex: 1,
        marks: 1,
      },
      {
        question: "pH value of pure neutral water is:",
        options: ["5", "7", "9", "14"],
        correctIndex: 1,
        marks: 1,
      },
    ],
    subjectiveQuestions: [],
    questionPdf: null,
    mySubmission: {
      id: "tsub-prev-1",
      mcqAnswers: [1, 1, 1],
      mcqScore: 3,
      mcqTotalMarks: 3,
      subjectiveAnswers: [],
      manualMarks: 3,
      totalScore: 3,
      status: "auto_graded",
    },
  },
  {
    id: "prev-test-2",
    title: "Social Science — Short & Long Answer Test",
    description: "Write clear point-wise answers. Checked by your Academic Coach.",
    classes: [10],
    subjects: ["Social Science"],
    customSubjects: [],
    testFormat: "short_long",
    durationMinutes: 30,
    totalMarks: 15,
    mcqs: [],
    subjectiveQuestions: [
      {
        prompt: "Write 3 causes of the Partition of Bengal (1905).",
        qType: "short",
        maxMarks: 5,
      },
      {
        prompt: "Explain the Swadeshi Movement and its impact in Assam.",
        qType: "long",
        maxMarks: 10,
      },
    ],
    questionPdf: null,
    mySubmission: null,
  },
];

export const PREVIEW_NOTIFICATIONS = [
  {
    id: "prev-notif-1",
    title: "New Note: Quadratic Equations Formula Sheet",
    message: "Math • Class 10 — Tap to read your Coach's new note!",
    type: "note" as const,
    createdAt: new Date().toISOString(),
    isRead: false,
  },
  {
    id: "prev-notif-2",
    title: "New Homework: Exercise 4.2 (Q1 to Q5)",
    message: "Math • Class 10 — Submit notebook photos on your portal.",
    type: "assignment" as const,
    createdAt: new Date().toISOString(),
    isRead: false,
  },
];
