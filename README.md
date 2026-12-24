# ভোটার স্লিপ ওয়েবসাইট — নতুন প্রার্থীর জন্য টেমপ্লেট

এই কোডে কোনো প্রার্থীর নাম, ছবি বা তথ্য বসানো নেই। সাইট চালু হওয়ার পর **/admin** থেকে সব তথ্য দেবেন:
নাম, পদ, ওয়ার্ড, ইউনিয়ন, ছবি, মার্কা ও মার্কার ছবি, স্লোগান, নির্বাচনের তারিখ, ভোটকেন্দ্র, ফোন/হোয়াটসঅ্যাপ/ফেসবুক,
ব্যক্তিগত ও রাজনৈতিক পরিচিতি, অঙ্গীকার, **অঙ্গীকারনামা**, ফটো গ্যালারি, ভোটার স্লিপ চালু/বন্ধ।

> জরুরি: Netlify-র "Drag and drop / Netlify Drop" দিয়ে এই সাইট চলবে না, কারণ এটা Next.js সার্ভার-সহ সাইট।
> GitHub রিপো Import করে (নিচের ধাপ ৩) চালাতে হবে।

## ধাপ ১ — Supabase (ডাটাবেস)
1. https://supabase.com → New project (নতুন প্রার্থীর জিমেইল দিয়ে)।
2. SQL Editor-এ এই ফাইলগুলো ক্রমানুসারে খুলে কপি করে Run করুন:
   - `supabase/01_schema.sql`
   - ভোটার ডেটা `02_data_*.sql` (নিচে "ভোটার তালিকা" দেখুন)
   - `supabase/03_admin.sql` — **আগে শেষ লাইনে `YOUR_EMAIL@gmail.com` মুছে নিজের এডমিন ইমেইল দিন**
   - `supabase/05_forms.sql`, `supabase/06_request_photos.sql`
   - `supabase/08_admin_slips.sql` (এডমিন থেকে সব ভোটারের স্লিপ PDF)
   - `supabase/07_sms.sql` (শুধু SMS চালু করতে চাইলে)
3. Authentication → Users → Add user → Create new user: সেই এডমিন ইমেইল + পাসওয়ার্ড, "Auto Confirm User" চালু রাখুন।
4. Project Settings → API (বা Data API) থেকে **Project URL** আর **anon / publishable key** কপি করে রাখুন।
   service_role / secret key কোথাও দেবেন না।

## ধাপ ২ — কোড GitHub-এ
নতুন একটা **Private** রিপো বানিয়ে এই ফোল্ডারের সব ফাইল আপলোড করুন (Add file → Upload files)।

## ধাপ ৩ — Netlify
1. https://app.netlify.com → Add new project → **Import an existing project** → GitHub → রিপোটা বেছে নিন।
2. Build সেটিং নিজে থেকেই আসবে (`netlify.toml` আছে)।
3. **Environment variables**-এ দুটো দিন:
   - `NEXT_PUBLIC_SUPABASE_URL` = Project URL
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY` = anon / publishable key
4. Deploy চাপুন। শেষ হলে Site configuration → Change site name দিয়ে ঠিকানা বদলাতে পারবেন।
   (Vercel-এও একইভাবে Import করে একই দুটো env দিয়ে চালানো যায়।)

## ধাপ ৪ — এডমিন প্যানেল
সাইটের ঠিকানার শেষে `/admin` লিখে ঢুকুন, ধাপ ১-এর ইমেইল/পাসওয়ার্ড দিয়ে লগইন করে সব তথ্য বসিয়ে **সেভ করুন**।
পরিবর্তন সাইটে আসতে ৩০ সেকেন্ডের মতো লাগে।
অঙ্গীকারনামা অংশে `## বিষয়ের নাম` দিয়ে নতুন বিষয়, তার নিচে `- অঙ্গীকার` লিখুন।

## ভোটার তালিকা
ভোটার স্লিপ খোঁজার জন্য প্রার্থীর ওয়ার্ডের নির্বাচন কমিশনের ভোটার তালিকা (PDF) থেকে বানানো `02_data_*.sql` লাগবে।
এটা এডমিন প্যানেল থেকে দেওয়া যায় না। নতুন এলাকার PDF পেলে সেখান থেকে SQL বানিয়ে নিতে হবে।
ভোটার ডেটা কখনো GitHub-এ রাখবেন না (`.gitignore`-এ বাদ দেওয়া আছে)।

## SMS (ঐচ্ছিক)
`07_sms.sql` চালান, তারপর Netlify env-এ `SMS_API_KEY` (Alpha SMS) আর `SMS_LOG_SECRET` (07_sms.sql থেকে) দিন,
তারপর এডমিন প্যানেলে SMS অপশন চালু করুন। কী কখনো চ্যাটে বা কোডে লিখবেন না।
