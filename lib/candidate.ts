// ===== প্রার্থীর তথ্য: অ্যাডমিন প্যানেলে কিছু সেভ করা না থাকলে এগুলো দেখায় =====
export const candidate = {
  name: "মোঃ মাসুম বিল্লাল",
  post: "সাধারণ সদস্য (মেম্বার) পদপ্রার্থী",
  ward: "২ নং ওয়ার্ড",
  union: "৪ নং আমড়াতলী ইউনিয়ন পরিষদ",
  upazila: "কুমিল্লা আদর্শ সদর, কুমিল্লা",
  marka: "",                      // যেমন: "তালা", "মোরগ"; ঠিক না হওয়া পর্যন্ত খালি
  markaImage: "/marka.svg",       // public/ ফোল্ডারে মার্কার ছবি রাখুন
  photo: "/candidate.jpg",        // public/ ফোল্ডারে প্রার্থীর ছবি রাখুন
  slogan: "আপনার একটি ভোট, এলাকার উন্নয়ন",
  slipEnabled: true as boolean,   // ভোটার স্লিপ অপশন চালু/বন্ধ (এডমিন প্যানেল থেকে)
  smsEnabled: false as boolean,   // স্লিপ SMS-এ পাঠানোর অপশন (এডমিন প্যানেল থেকে)
  manifestoText: "",              // অঙ্গীকারনামা (এডমিন থেকে লেখা; খালি থাকলে lib/manifesto.ts-এর লেখা)
  electionDate: "2027-01-21T08:00:00+06:00", // নির্বাচনের তারিখ ও ভোট শুরুর সময় (বাংলাদেশ সময়)
  voterArea: "২ নং ওয়ার্ড",
  pollingCenter: "রত্নামতি হাই স্কুল",
  pollingCenterMap: "",           // গুগল ম্যাপ লিংক (ঐচ্ছিক)
  phone: "01781345961",
  whatsapp: "",                   // যেমন: "8801XXXXXXXXX"
  facebook: "",                   // ফেসবুক পেজ লিংক (ঐচ্ছিক)
  profession: "ব্যবসায়ী",
  education: "এসএসসি",
  bio: "",                        // প্রার্থী পরিচিতি (কয়েক লাইন)
  // ব্যক্তিগত পরিচিতি
  father: "মোঃ শাহ আলম",
  mother: "রেহেনা বেগম",
  village: "যশপুর",
  postOffice: "শিমপুর",
  thana: "কুমিল্লা আদর্শ সদর",
  district: "কুমিল্লা",
  division: "চট্টগ্রাম",
  dob: "২০ জুন ১৯৮১",
  religion: "ইসলাম",
  nationality: "",
  // রাজনৈতিক পরিচিতি (উপরে পুরনো, নিচে বর্তমান)
  political: [] as { role: string; org: string; period: string; current: boolean }[],
  gallery: [] as { url: string; caption: string }[],
  // ইংরেজি সংস্করণ (ঐচ্ছিক; খালি থাকলে ইংরেজিতেও বাংলাটাই দেখায়)
  en: {
    name: "Md. Masum Billal", post: "", ward: "Ward No. 2", union: "No. 4 Amratoli Union Parishad", upazila: "Cumilla Adarsha Sadar, Cumilla", marka: "", slogan: "",
    profession: "Businessman", education: "SSC", father: "Md. Shah Alam", mother: "Rehena Begum", dob: "20 June 1981", religion: "Islam", village: "Jashpur", postOffice: "Shimpur", thana: "Cumilla Adarsha Sadar", district: "Cumilla", division: "Chattogram", nationality: "",
    pollingCenter: "Ratnamati High School", bio: "",
    political: "",      // প্রতি লাইনে: Role | Organisation | Period
    manifestoText: "",
  },
  promises: [
    "রাস্তাঘাট ও ড্রেনেজ ব্যবস্থার উন্নয়ন",
    "সরকারি ভাতা ও সুবিধা প্রকৃত প্রাপকের কাছে পৌঁছানো",
    "শিক্ষা ও স্বাস্থ্যসেবায় সহযোগিতা",
    "মাদক ও সন্ত্রাসমুক্ত এলাকা গড়া",
    "সবসময় এলাকাবাসীর পাশে থাকা",
  ],
};
