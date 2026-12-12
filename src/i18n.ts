// The language selector covers India's 22 scheduled languages. Most UI copy
// still falls back to English; Guru can respond in the selected language.
import { useEffect, useState } from "react";

export type UiLanguage =
  | "en" | "as" | "bn" | "brx" | "doi" | "gu" | "hi" | "kn" | "ks" | "kok"
  | "mai" | "ml" | "mni" | "mr" | "ne" | "or" | "pa" | "sa" | "sat" | "sd"
  | "ta" | "te" | "ur";

export type LanguageOption = {
  id: UiLanguage;
  native: string;
  english: string;
  speechLocale: string;
  scriptHint: string;
};

export const uiLanguages: LanguageOption[] = [
  { id: "en", native: "English", english: "English", speechLocale: "en-IN", scriptHint: "Latin" },
  { id: "as", native: "অসমীয়া", english: "Assamese", speechLocale: "as-IN", scriptHint: "Assamese" },
  { id: "bn", native: "বাংলা", english: "Bengali", speechLocale: "bn-IN", scriptHint: "Bengali" },
  { id: "brx", native: "बड़ो", english: "Bodo", speechLocale: "brx-IN", scriptHint: "Devanagari" },
  { id: "doi", native: "डोगरी", english: "Dogri", speechLocale: "doi-IN", scriptHint: "Devanagari" },
  { id: "gu", native: "ગુજરાતી", english: "Gujarati", speechLocale: "gu-IN", scriptHint: "Gujarati" },
  { id: "hi", native: "हिन्दी", english: "Hindi", speechLocale: "hi-IN", scriptHint: "Devanagari" },
  { id: "kn", native: "ಕನ್ನಡ", english: "Kannada", speechLocale: "kn-IN", scriptHint: "Kannada" },
  { id: "ks", native: "کٲشُر", english: "Kashmiri", speechLocale: "ks-IN", scriptHint: "Arabic" },
  { id: "kok", native: "कोंकणी", english: "Konkani", speechLocale: "kok-IN", scriptHint: "Devanagari" },
  { id: "mai", native: "मैथिली", english: "Maithili", speechLocale: "mai-IN", scriptHint: "Devanagari" },
  { id: "ml", native: "മലയാളം", english: "Malayalam", speechLocale: "ml-IN", scriptHint: "Malayalam" },
  { id: "mni", native: "ꯃꯤꯇꯩꯂꯣꯟ", english: "Manipuri (Meitei)", speechLocale: "mni-IN", scriptHint: "Meitei Mayek" },
  { id: "mr", native: "मराठी", english: "Marathi", speechLocale: "mr-IN", scriptHint: "Devanagari" },
  { id: "ne", native: "नेपाली", english: "Nepali", speechLocale: "ne-IN", scriptHint: "Devanagari" },
  { id: "or", native: "ଓଡ଼ିଆ", english: "Odia", speechLocale: "or-IN", scriptHint: "Odia" },
  { id: "pa", native: "ਪੰਜਾਬੀ", english: "Punjabi", speechLocale: "pa-IN", scriptHint: "Gurmukhi" },
  { id: "sa", native: "संस्कृतम्", english: "Sanskrit", speechLocale: "sa-IN", scriptHint: "Devanagari" },
  { id: "sat", native: "ᱥᱟᱱᱛᱟᱲᱤ", english: "Santali", speechLocale: "sat-IN", scriptHint: "Ol Chiki" },
  { id: "sd", native: "سنڌي", english: "Sindhi", speechLocale: "sd-IN", scriptHint: "Arabic" },
  { id: "ta", native: "தமிழ்", english: "Tamil", speechLocale: "ta-IN", scriptHint: "Tamil" },
  { id: "te", native: "తెలుగు", english: "Telugu", speechLocale: "te-IN", scriptHint: "Telugu" },
  { id: "ur", native: "اردو", english: "Urdu", speechLocale: "ur-IN", scriptHint: "Arabic" },
];

export const languageInstruction: Record<UiLanguage, string> = {
  en: "Answer in simple Indian English. Keep technical names (hash map, two pointers, DP) in English.",
  hi: "आसान हिन्दी में जवाब दो, देवनागरी लिपि में। तकनीकी नाम (hash map, two pointers, DP, array) अंग्रेज़ी में ही रखो।",
  bn: "সহজ বাংলায় উত্তর দাও। প্রযুক্তির নাম (hash map, two pointers, DP, array) ইংরেজিতেই রাখো।",
  ta: "எளிய தமிழில் பதில் சொல்லு. தொழில்நுட்ப பெயர்களை (hash map, two pointers, DP, array) ஆங்கிலத்திலேயே வை.",
  te: "సులభమైన తెలుగులో సమాధానం చెప్పు. సాంకేతిక పేర్లను (hash map, two pointers, DP, array) ఇంగ్లీషులోనే ఉంచు. ",
  mr: "सोप्या मराठीत उत्तर दे, देवनागरी लिपीत. तांत्रिक नावे (hash map, two pointers, DP, array) इंग्रजीतच ठेव.",
  gu: "સરળ ગુજરાતીમાં જવાબ આપ. તકનીકી નામો (hash map, two pointers, DP, array) અંગ્રેજીમાં જ રાખ.",
  as: "Answer in simple Assamese. Keep technical names (hash map, two pointers, DP, array) in English.",
  brx: "Answer in simple Bodo. Keep technical names (hash map, two pointers, DP, array) in English.",
  doi: "Answer in simple Dogri. Keep technical names (hash map, two pointers, DP, array) in English.",
  kn: "Answer in simple Kannada. Keep technical names (hash map, two pointers, DP, array) in English.",
  ks: "Answer in simple Kashmiri. Keep technical names (hash map, two pointers, DP, array) in English.",
  kok: "Answer in simple Konkani. Keep technical names (hash map, two pointers, DP, array) in English.",
  mai: "Answer in simple Maithili. Keep technical names (hash map, two pointers, DP, array) in English.",
  ml: "Answer in simple Malayalam. Keep technical names (hash map, two pointers, DP, array) in English.",
  mni: "Answer in simple Manipuri (Meitei). Keep technical names (hash map, two pointers, DP, array) in English.",
  ne: "Answer in simple Nepali. Keep technical names (hash map, two pointers, DP, array) in English.",
  or: "Answer in simple Odia. Keep technical names (hash map, two pointers, DP, array) in English.",
  pa: "Answer in simple Punjabi. Keep technical names (hash map, two pointers, DP, array) in English.",
  sa: "Answer in simple Sanskrit. Keep technical names (hash map, two pointers, DP, array) in English.",
  sat: "Answer in simple Santali. Keep technical names (hash map, two pointers, DP, array) in English.",
  sd: "Answer in simple Sindhi. Keep technical names (hash map, two pointers, DP, array) in English.",
  ur: "Answer in simple Urdu. Keep technical names (hash map, two pointers, DP, array) in English.",
};

export const languageSpeechName: Record<UiLanguage, string> = {
  en: "English (India)",
  hi: "Hindi (India)",
  bn: "Bengali (India)",
  ta: "Tamil (India)",
  te: "Telugu (India)",
  mr: "Marathi (India)",
  gu: "Gujarati (India)",
  as: "Assamese (India)",
  brx: "Bodo (India)",
  doi: "Dogri (India)",
  kn: "Kannada (India)",
  ks: "Kashmiri (India)",
  kok: "Konkani (India)",
  mai: "Maithili (India)",
  ml: "Malayalam (India)",
  mni: "Manipuri (India)",
  ne: "Nepali (India)",
  or: "Odia (India)",
  pa: "Punjabi (India)",
  sa: "Sanskrit (India)",
  sat: "Santali (India)",
  sd: "Sindhi (India)",
  ur: "Urdu (India)",
};

const messages = {
  "lang.label": { en: "Language", hi: "भाषा", bn: "ভাষা", ta: "மொழி", te: "భాష", mr: "भाषा", gu: "ભાષા" },
  "nav.home": { en: "Home", hi: "होम", bn: "হোম", ta: "முகப்பு", te: "హోమ్", mr: "मुख्यपृष्ठ", gu: "હોમ" },
  "nav.problems": { en: "Problems", hi: "प्रॉब्लम", bn: "প্রবলেম", ta: "பிரச்சினைகள்", te: "సమస్యలు", mr: "प्रश्न", gu: "પ્રશ્નો" },
  "nav.deva": { en: "Cody", hi: "कोडी", bn: "কোডি", ta: "கோடி", te: "కోడీ", mr: "कोडी", gu: "કોડી" },
  "nav.course": { en: "DSA Course", hi: "डीएसए कोर्स", bn: "ডিএসএ কোর্স", ta: "டிஎஸ்எ படிப்ப", te: "డీఎస్ఏ కోర్సు", mr: "डीएसए अभ्यासक्रम", gu: "ડીએસએ કોર્સ" },
  "nav.guru": { en: "Guru · free AI teacher", hi: "गुरु · मुफ़्त AI टीचर", bn: "গুরু · ফ্রি AI শিক্ষক", ta: "குரு · இலவச AI ஆசிரியர்", te: "గురు · ఉచిత AI ఉపాధ్యాయుడు", mr: "गुरु · मोफत AI शिक्षक", gu: "ગુરુ · મફત AI શિક્ષક" },
  "nav.more": { en: "More", hi: "और", bn: "আরও", ta: "மேலும்", te: "మరింత", mr: "अधिक", gu: "વધુ" },
  "home.eyebrow": { en: "YOUR NEXT INTERVIEW STARTS HERE", hi: "आपका अगला इंटरव्यू यहीं से शुरू", bn: "তোমার পরের ইন্টারভিউ এখান থেকে", ta: "உங்கள் அடுத்த நேர்காணல் இங்கே தொடங்குகிறது", te: "మీ తదుపరి ఇంటర్వ్యూ ఇక్కడే మొదలవుతుంది", mr: "तुमचा पुढचा इंटरव्यू इथूनच", gu: "તમારી આગલી ઈન્ટરવ્યૂ અહીંથી શરૂ" },
  "home.title1": { en: "DSA interview practice", hi: "डीएसए इंटरव्यू की तैयारी", bn: "ডিএসএ ইন্টারভিউ প্রস্তুতি", ta: "டிஎஸ்எ நேர்காணல் பயிற்சி", te: "డీఎస్ఏ ఇంటర్వ్యూ సన్నాహం", mr: "डीएसए इंटरव्यू सराव", gu: "ડીએસએ ઈન્ટરવ્યૂ અભ્યાસ" },
  "home.title2": { en: "with a plan.", hi: "एक प्लान के साथ।", bn: "একটি পরিকল্পনা নিয়ে।", ta: "ஒரு திட்டத்துடன்.", te: " ఒక ప్లాన్‌తో.", mr: "एक योजनेसह.", gu: "એક યોજના સાથે." },
  "home.body": {
    en: "Build problem-solving fluency one pattern at a time. Keep your practice, progress, and study group in one focused workspace.",
    hi: "एक-एक पैटर्न सीखकर प्रॉब्लम सॉल्विंग में मज़बूत बनो। अपना प्रैक्टिस, प्रोग्रेस और स्टडी ग्रुप एक जगह रखो।",
    bn: "একবারে একটি পেটার্ন শিখে সমস্যা সমাধানে দক্ষ হও। তোমার প্র্যাকটিস, প্রগ্রেস আর স্টাডি গ্রুপ এক জায়গায় রাখো।",
    ta: "ஒரு நேரத்தில் ஒரு பேட்டர்ன் கற்று, சிக்கல் தீர்வில் வலுவாகு. உங்கள் பிராக்டிஸ், முன்னேற்றம், படிப்பு குழு ஒரே இடத்தில் வை.",
    te: "ఒక్కో పాటర్న్ నేర్చుకుంటూ సమస్య పరిష్కారంలో బలపడు. మీ ప్రాక్టీస్, ప్రగతి, స్టడీ గ్రూప్ ఒకే చోట ఉంచు.",
    mr: "एकदात एक पॅटर्न शिकून प्रॉब्लम-सॉल्विंग मजबूत बन. तुझा सराव, प्रगती आणि अभ्यास गट एकाच ठिकाणी ठेव.",
    gu: "એક વખતે એક પેટર્ન શીખીને પ્રોબ્લમ સોલ્વિંગમાં મજબૂત બનો. તમારો સરળ અભ્યાસ, પ્રગતિ અને સ્ટડી ગ્રુપ એક જ જગ્યાએ રાખો.",
  },
  "home.cta1": { en: "Open the sheet", hi: "शीट खोलो", bn: "শীট খোলো", ta: "ஷீட்டை திற", te: "షీట్ తెరవండి", mr: "शीट उघडा", gu: "શીટ ખોલો" },
  "home.cta2": { en: "Sign in free", hi: "मुफ़्त साइन इन करो", bn: "ফ্রি সাইন ইন করো", ta: "இலவசமாக உள்நுழை", te: "ఉచితంగా సైన్ ఇన్ చేయండి", mr: "मोफत साइन इन करा", gu: "મફત સાઇન ઇન કરો" },
  "home.ctaPass": { en: "Unlock interview research · {price}", hi: "इंटरव्यू शोध खोलें · {price}", bn: "ইন্টারভিউ গবেষণা খুলুন · {price}", ta: "நேர்காணல் ஆய்வைத் திற · {price}", te: "ఇంటర్వ్యూ పరిశోధనను తెరవండి · {price}", mr: "मुलाखत संशोधन उघडा · {price}", gu: "ઇન્ટરવ્યૂ સંશોધન ખોલો · {price}" },
  "guru.kicker": { en: "FREE · AI TEACHER · 22 INDIAN LANGUAGES", hi: "मुफ़्त · AI टीचर · 22 भारतीय भाषाएँ", bn: "ফ্রি · AI শিক্ষক · ২২টি ভারতীয় ভাষা", ta: "இலவசம் · AI ஆசிரியர் · 22 இந்திய மொழிகள்", te: "ఉచితం · AI ఉపాధ్యాయుడు · 22 భారతీయ భాషలు", mr: "मोफत · AI शिक्षक · 22 भारतीय भाषा", gu: "મફત · AI શિક્ષક · 22 ભારતીય ભાષાઓ" },
  "guru.title": { en: "Guru teaches you DSA out loud.", hi: "गुरु तुम्हें DSA बोलकर सिखाता है।", bn: "গুরু তোমাকে DSA বলে বুঝিয়ে শেখায়।", ta: "குரு உங்களுக்கு DSA சொல்லித் தருவார்.", te: "గురు మీకు DSA నోటితోనే బోధిస్తాడు.", mr: "गुरु तुला DSA बोलून शिकवतो.", gu: "ગુરુ તમને DSA બોલીને શીખવે છે." },
  "guru.body": {
    en: "Ask in your language, get a 3D figure on the board, and hear the lesson spoken. Guru shows his face — he smiles when you get it, frowns when you skip the basics, and never judges you for being poor.",
    hi: "अपनी भाषा में पूछो, बोर्ड पर 3D आकृति देखो और lesson सुनो। गुरु का चेहरा है — तुम समझ जाओ तो मुस्कुराता है, बेसिक्स छोड़ो तो भौंह चढ़ाता है, और पैसे न होने का मज़ाक कभी नहीं उड़ाता।",
    bn: "নিজের ভাষায় জিজ্ঞাসা করো, বোর্ডে 3D ছবি দেখো, আর পাঠ শোনো। গুরুর মুখ আছে — বুঝতে পারলে হাসে, বেসিক এড়ালে ভ্রু কুঁচকায়, গরিব বলে কখনো খাপ্পা হয় না।",
    ta: "உங்கள் மொழியில் கேளு, போர்டில் 3D படத்தைப் பார், பாடத்தைக் கேளு. குருவுக்கு முகம் உண்டு — புரிந்தால் சிரிப்பார், அடிப்படையைத் தவிர்த்தால் கோபமாவார், பணமில்லை என்று ஒருபோதும் கேலி செய்யமாட்டார்.",
    te: "మీ భాషలో అడగండి, బోర్డుపై 3D చిత్రం చూడండి, పాఠాన్ని వినండి. గురుకి ముఖం ఉంది — అర్థమైతే నవ్వతాడు, బేసిక్స్ తప్పితే కోపంగా చూస్తాడు, డబ్బు లేదని ఎప్పటికీ హేళన చేయడు.",
    mr: "तुझ्या भाषेत विचार, बोर्डावर 3D आकृती पहा, பாठ बोलून ऐक. गुरुला चेहरा आहे — समजले की हसतो, बेसिक चुकले की रागवतो, आणि पैसे नाहीत म्हणून कधीच तुलना करत नाही.",
    gu: "તમારી ભાષામાં પૂછો, બોર્ડ પર 3D આકૃતિ જુઓ, પાઠ સાંભળો. ગુરુ પાસે મુખ છે — સમજાય તો હંસે, બેઝિક છોડે તો ગુસ્સે થાય, અને પૈસા નથી એટલે ક્યારેય મજાક ઉડાડે નહીં.",
  },
  "guru.placeholder": { en: "Ask in your language…", hi: "अपनी भाषा में पूछो…", bn: "নিজের ভাষায় জিজ্ঞাসা করো…", ta: "உங்கள் மொழியில் கேளு…", te: "మీ భాషలో అడగండి…", mr: "तुझ्या भाषेत विचार…", gu: "તમારી ભાષામાં પૂછો…" },
  "guru.send": { en: "Ask", hi: "पूछो", bn: "জিজ্ঞাসা", ta: "கேளு", te: "అడగండి", mr: "विचारा", gu: "પૂછો" },
  "guru.next": { en: "Next move", hi: "अगला कदम", bn: "পরের ধাপ", ta: "அடுத்த படி", te: "తర్వాతి అడుగు", mr: "पुढचा टप्पा", gu: "આગલું પગલું" },
  "guru.prev": { en: "Back", hi: "पीछे", bn: "পেছনে", ta: "பின்", te: "వెనుక", mr: "मागे", gu: "પાછળ" },
  "guru.hint": { en: "Give me a hint", hi: "एक हिंट दो", bn: "একটি হিন্ট দাও", ta: "ஒரு ஹிண்ட் দে", te: "ఒక హింట్ ఇవ్వు", mr: " एक हिंट दे", gu: "એક હિન્ટ આપો" },
  "guru.solve": { en: "Show the solution", hi: "सॉल्यूशन दिखाओ", bn: "সমাধান দেখাও", ta: "தீர்வு காட்டு", te: "పరిష్కారం చూపించు", mr: "उपाय दाखव", gu: "ઉકેલ બતાવો" },
  "guru.speakOn": { en: "Voice on", hi: "आवाज़ चालू", bn: "কণ্ঠ চালু", ta: "குரல் இயங்கும்", te: "వాయిస్ ఆన్", mr: "आवाज चालू", gu: "આવાજ ચાલુ" },
  "guru.speakOff": { en: "Voice off", hi: "आवाज़ बंद", bn: "কণ্ঠ বন্ধ", ta: "குரல் நிறுத்து", te: "వాయిస్ ఆఫ్", mr: "आवाज बंद", gu: "આવાજ બંધ" },
  "guru.thinking": { en: "Guru is thinking…", hi: "गुरु सोच रहा है…", bn: "গুরু ভাবছে…", ta: "குரு யோசிக்கிறார்…", te: "గురు ఆలోచిస్తున్నాడు…", mr: "गुरु विचारतोय…", gu: "ગુરુ વિચારે છે…" },
  "guru.offline": { en: "No network — teaching from the offline brain", hi: "നെറ്റ്‌वर्क नहीं — ऑफ़लाइन टीचिंग चल रही है", bn: "নেটওয়ার্ক নেই — অফলাইন পাঠ চলছে", ta: "நெட்வொர்க் இல்லை — ஆஃப்லைன் பாடம்", te: "నెట్‌వర్క్ లేదు — ఆఫ్‌లైన్ బోధన", mr: "नेटवर्क नाही — ऑफलाइन शिकवणी", gu: "નેટવર્ક નથી — ઓફલાઇન શીખવણી" },
  "guru.s1": { en: "Two Sum — how do I even start?", hi: "Two Sum — शुरू कहाँ से करूँ?", bn: "Two Sum — কোথা থেকে শুরু করব?", ta: "Two Sum — எங்கேயிருந்து தொடங்கு?", te: "Two Sum — ఎక్కడినుండి మొదలుపెట్టాలి?", mr: "Two Sum — सुरुवात कशी करू?", gu: "Two Sum — શું કરીને શરૂ કરું?" },
  "guru.s2": { en: "Explain sliding window", hi: "sliding window समझाओ", bn: "sliding window বোঝাও", ta: "sliding window விளக்கு", te: "sliding window వివరించు", mr: "sliding window समजाव", gu: "sliding window સમજાવો" },
  "guru.s3": { en: "Reverse a linked list", hi: "linked list को पलटो", bn: "linked list উল্টো করো", ta: "linked list திருப்பு", te: "linked list తిప్పు", mr: "linked list उलटा", gu: "linked list ઉલટાવો" },
  "guru.s4": { en: "I always fail at DP", hi: "DP में हमेशा अटक जाता हूँ", bn: "DP-তে সবসময় আটকে যাই", ta: "DP-ல் நான் எப்போதும் தடுமாறுவேன்", te: "DP లో ఎప్పుడూ ఇరుక్కుపోతాను", mr: "DP मध्ये नेहमी अडकतो", gu: "DP માં હંમેશા અટકી જાઉં" },
  "mood.calm": { en: "calm", hi: "शांत", bn: "শান্ত", ta: "அமைதி", te: "సామీప్యం", mr: "शांत", gu: "શાંત" },
  "mood.happy": { en: "smiling", hi: "मुस्कुरा रहा है", bn: "হাসছে", ta: "சிரிக்கிறது", te: "నవుతున్నాడు", mr: "हसतोय", gu: "હસે છે" },
  "mood.laugh": { en: "laughing", hi: "हँस रहा है", bn: "জোরে হাসছে", ta: "சிரித்து சிரிக்கிறது", te: "నవ్వుతోంది", mr: "हसून रडतोय", gu: "હસી રહ્યું છે" },
  "mood.angry": { en: "annoyed", hi: "नाराज़", bn: "রাগ হয়েছে", ta: "கோபம்", te: "కోపం", mr: "रागाला", gu: "ગુસ્સે" },
  "mood.think": { en: "thinking", hi: "सोच रहा है", bn: "ভাবছে", ta: "யோசிக்கிறது", te: "ఆలోచిస్తోంది", mr: "विचारतोय", gu: "વિચારે છે" },
  "mood.proud": { en: "proud of you", hi: "तुम पर गर्व है", bn: "তোমার উপর গর্ব", ta: "உங்களைப் பற்றி பெருமிதம்", te: "మీపై గర్వం", mr: "तुझा अभिमान", gu: "તમારા પર ગર્વ" },
  "guru.board": { en: "The board", hi: "बोर्ड", bn: "বোর্ড", ta: "போர்டு", te: "బోర్డు", mr: "फलक", gu: "બોર્ડ" },
  "guru.chat": { en: "Ask Guru", hi: "गुरु से पूछो", bn: "গুরুকে জিজ্ঞাসা", ta: "குருவிடம் கேள்", te: "గురుకి అడగి", mr: "गुरुला विचारा", gu: "ગુરુને પૂછો" },
  "guru.langNote": { en: "Guru replies in {language}.", hi: "गुरु {language} में जवाब देगा।", bn: "গুরু {language}-এ উত্তর দেবে।", ta: "குரு {language} இல் பதில் சொல்வார்.", te: "గురు {language} లో సమాధానం ఇస్తాడు.", mr: "गुरु {language} मध्ये उत्तर देतो.", gu: "ગુરુ {language} માં જવાબ આપે છે." },
  "guru.bookSession": { en: "Interview Questions Research · ₹100", hi: "इंटरव्यू प्रश्न शोध · ₹100", bn: "ইন্টারভিউ প্রশ্ন গবেষণা · ₹100", ta: "நேர்காணல் கேள்வி ஆய்வு · ₹100", te: "ఇంటర్వ్యూ ప్రశ్నల పరిశోధన · ₹100", mr: "मुलाखत प्रश्न संशोधन · ₹100", gu: "ઇન્ટરવ્યૂ પ્રશ્ન સંશોધન · ₹100" },
  "guru.free": { en: "Guru is free forever, in every language he speaks.", hi: "गुरु हमेशा मुफ़्त है, हर उस भाषा में जो वो बोलता है।", bn: "গুরু চিরকাল ফ্রি, যে সব ভাষায় কথা বলে।", ta: "குரு எப்போதும் இலவசம், அவர் பேசும் ஒவ்வொரு மொழியிலும்.", te: "గురు ఎప్పుడూ ఉచితం, అతను మాట్లాడే ప్రతి భాషలో.", mr: "गुरु नेहमी मोफत, ज्या भाषा तो बोलतो त्यात.", gu: "ગુરુ હંમેશા મફત, જે ભાષાઓ બોલે છે તેમાં." },
  "guru.topics": { en: "Every topic Guru can teach you", hi: "गुरु जो हर टॉपिक पढ़ाता है", bn: "গুরু যে সব টপিক শখায়", ta: "குரு சொல்லும் ஒவ்வொரு தலைப்பும்", te: "గురు నేర్పించే ప్రతి అంశం", mr: "गुरु जे प्रत्येक विषय शिकवतो", gu: "ગુરુ જે દરેક વિષય શીખવે છે" },
  "guru.nextUp": { en: "Next up", hi: "आगे यह", bn: "এরপর", ta: "அடுத்து", te: "తర్వాత", mr: "पुढे", gu: "આગળ" },
  "guru.covered": { en: "{count} of {total} topics covered", hi: "{total} में से {count} टॉपिक पूरे", bn: "{total}-এর {count} টপিক সম্পন্ন", ta: "{total} இல் {count} தலைப்புகள் முடிந்தன", te: "{total} లో {count} అంశాలు పూర్తయ్యాయి", mr: "{total} पैकी {count} विषय पूर्ण", gu: "{total} માંથી {count} વિષય પૂરા" },
  "guru.mentor": { en: "Still stuck? Send this topic to a human mentor", hi: "फिर भी अटके? यही टॉपिक इंसान मेंटर को भेजो", bn: "তবু আটকে গেলে? এই টপিক মানুষ মেন্টরকে পাঠাও", ta: "இன்னும் சிக்கினா? இந்தத் தலைப்பை மனித மென்ட்டருக்கு அனுப்பு", te: "ఇంకా ఇలాగే ఉంటే? ఈ అంశాన్ని మానవ మెంటార్‌కి పంపండి", mr: "अजून अडकला? हा विषय मानवी मेंटरला पाठवा", gu: "હજી અટક્યા? આ વિષય માનસિક મેન્ટરને મોકલો" },
  "footer.feedbackTitle": { en: "STUDENT FEEDBACK", hi: "विद्यार्थी फीडबैक", bn: "ছাত্রদের মতামত", ta: "மாணவர் கருத்து", te: "విద్యార్థి అభిప్రాయం", mr: "विद्यार्थी अभिप्राय", gu: "વિદ્યાર્થી પ્રતિસાદ" },
  "footer.feedbackBody": { en: "Tell Aditya what worked, what confused you and what to teach next. No sign-in needed.", hi: "अदित्य को बताइए क्या काम किया, क्या भ्रम हुआ और आगे क्या पढ़ाएँ। साइन-इन की ज़रूरत नहीं।", bn: "অদিত্যকে বলুন কী কাজ করল, কোথায় গোলমাল, এরপর কী পড়ানো দরকার। সাইন-ইন লাগবে না।", ta: "என்ன வேலை செய்தது, எங்கு குழப்பம், அடுத்து என்ன சொல்லவேண்டும் என்பதை அதித்தியிடம் சொல்லுங்கள். சைன்-இன் தேவையில்லை.", te: "ఏది పనిచేసింది, ఎక్కడ కన్ఫ్యూజన్, తర్వాత ఏం నేర్పాలి — అదిత్యకి చెప్పండి. సైన్-ఇన్ అవసరం లేదు.", mr: "काय जमलं, कुठे गोंधळ झाला, पुढे काय शिकवावे — अदित्यला सांगा. साइन-इनची गरज नाही.", gu: "શું સારું રહ્યું, ક્યાં કન્ફ્યુઝન થયું, આગળ શું શીખવવું — આદિત્યને કહો. સાઇન-ઇન જરૂરી નથી." },
  "footer.feedbackName": { en: "Your name (optional)", hi: "आपका नाम (वैकल्पिक)", bn: "আপনার নাম (ঐচ্ছিক)", ta: "உங்கள் பெயர் (விருப்பம்)", te: "మీ పేరు (ఐచ్ఛికం)", mr: "तुम्हाले नाव (ऐच्छिक)", gu: "તમારું નામ (વૈકલ્પિક)" },
  "footer.feedbackEmail": { en: "Your email", hi: "आपका ईमेल", bn: "আপনার ইমেইল", ta: "உங்கள் மின்னஞ்சல்", te: "మీ ఇమెయిల్", mr: "तुम्हाला ईमेल", gu: "તમારું ઈમેલ" },
  "footer.feedbackMessage": { en: "What should change here?", hi: "यहाँ क्या बदलना चाहिए?", bn: "এখানে কী বদলানো দরকার?", ta: "இங்கே என்ன மாறவேண்டும்?", te: "ఇక్కడ ఏం మారాలి?", mr: "येथे का बदलायला हवं?", gu: "અહીં શું બદલવું જોઈએ?" },
  "footer.feedbackSend": { en: "Send feedback", hi: "फीडबैक भेजें", bn: "মতামত পাঠান", ta: "கருத்தை அனுப்புங்கள்", te: "అభిప్రాయం పంపండి", mr: "अभिप्राय पाठवा", gu: "પ્રતિસાદ મોકલો" },
  "footer.feedbackSending": { en: "Sending…", hi: "भेजा जा रहा है…", bn: "পাঠানো হচ্ছে…", ta: "அனுப்புகிறோம்…", te: "పంపుతున్నాము…", mr: "पाठवत आहे…", gu: "મોકલાઈ રહ્યું છે…" },
  "footer.feedbackSent": { en: "Thank you — it is on its way to Aditya.", hi: "धन्यवाद — यह अदित्य तक पहुँच रहा है।", bn: "ধন্যবাদ — এটি অদিত্যের কাছে যাচ্ছে।", ta: "நன்றி — அது அதித்தியிடம் செல்கிறது.", te: "ధన్యవాదాలు — అది అదిత్య వద్దకు వెళ్తోంది.", mr: "आभारी — अदित्य कडे पोचत आहे.", gu: "આભાર — આ આદિત્ય પાસે જઈ રહ્યું છે." },
  "footer.feedbackError": { en: "Could not send that.", hi: "यह नहीं भेजा जा सका।", bn: "এটি পাঠানো যায়নি।", ta: "அதை அனுப்ப முடியவில்லை.", te: "అది పంపలేకపోయాము.", mr: "हे पावता आले नाही.", gu: "આ મોકલી શક્યું નથી." },
  "footer.feedbackMail": { en: "Email it instead", hi: "ईमेल से भेजें", bn: "ইমেইলে পাঠান", ta: "மின்னஞ்சலில் அனுப்புங்கள்", te: "ఇమెయిల్‌తో పంపండి", mr: "ईमेलने पाठवा", gu: "ઈમેલથી મોકલો" },
  "footer.feedbackBadInput": { en: "Check the email and write at least 5 characters.", hi: "ईमेल जाइए और कम से कम 5 अक्षर लिखिए।", bn: "ইমেইল দেখে নিন এবং অন্তত ৫ অক্ষর লিখুন।", ta: "மின்னஞ்சலைச் சரிபார்த்து குறைந்தது 5 எழுத்து எழுதுங்கள்.", te: "ఇమెయిల్ తనిఖీ చేసి కనీసం 5 అక్షరాలు రాయండి.", mr: "ईमेल तपासा आणि किमान ५ अक्षरे लिहा.", gu: "ઈમેલ તપાસો અને ઓછામાં ઓછા ૫ અક્ષર લખો." },
  "footer.feedbackOffline": { en: "The feedback service is not connected on this build.", hi: "इस बिल्ड पर फीडबैक सेवा जुड़ी नहीं है।", bn: "এই বিল্ডে মতামত सेवा সংযুক্ত নয়।", ta: "இந்த பில்டில் கருத்து சேவை இணைக்கப்படவில்லை.", te: "ఈ బిల్డ్‌లో అభిప్రాయ సేవ కనెక్ట్ట్ కాలేదు.", mr: "या बिल्डवर फीडबॅक सेवा जोडलेली नाही.", gu: "આ બિલ્ડમાં પ્રતિસાદ સેવા જોડાયેલી નથી." },
  "cslabs.sub": { en: "Twenty-two simulations - operating systems, databases, networks, architecture and the whole DSA canon: sorting, two pointers, sliding window, prefix sums, binary search, stacks, queues, linked lists, hashing, BST/AVL/heap/trie, BFS/DFS/Dijkstra, union-find, DP tables, recursion trees, backtracking and greedy. Paste your own numbers and watch the real algorithm decide, step by step. Free, no sign-in.", hi: "22 simulations - OS, DBMS, network, architecture और पूरा DSA: sorting, two pointer, sliding window, stack, queue, linked list, hashing, tree, graph, DP, recursion, backtracking, greedy. अपने numbers डालिए और असली algorithm को decide करते देखिए। बिल्कुल free, बिना login।", bn: "22টি simulation - OS, DBMS, network, architecture আর পুরো DSA: sorting, two pointer, sliding window, stack, queue, linked list, hashing, tree, graph, DP, recursion, backtracking, greedy। নিজের সংখ্যা বসান, আসল algorithm-এর সিদ্ধান্ত দেখুন। একদম free, login ছাড়া।", ta: "22 simulations - OS, DBMS, network, architecture முழு DSA: sorting, two pointer, sliding window, stack, queue, linked list, hashing, tree, graph, DP, recursion, backtracking, greedy. உங்கள் எண்களை இட்டு உண்மையான algorithm முடிவெடுப்பதைப் பாருங்கள். இலவசம், login தேவையில்லை.", te: "22 simulations - OS, DBMS, network, architecture మరియు మొత్తం DSA: sorting, two pointer, sliding window, stack, queue, linked list, hashing, tree, graph, DP, recursion, backtracking, greedy. మీ సంఖ్యలు పెట్టి నిజమైన algorithm నిర్ణయం చూడండి. ఉచితం, login అవసరం లేదు.", mr: "22 simulations - OS, DBMS, network, architecture आणि संपूर्ण DSA: sorting, two pointer, sliding window, stack, queue, linked list, hashing, tree, graph, DP, recursion, backtracking, greedy. तुमचे आकडे टाका आणि खऱ्या algorithm चा निर्णय पहा. मोफत, login नको.", gu: "22 simulations - OS, DBMS, network, architecture અને સમૂર્ણ DSA: sorting, two pointer, sliding window, stack, queue, linked list, hashing, tree, graph, DP, recursion, backtracking, greedy. તમારા આંકડા મૂકો અને સાચા algorithm નો નિર્ણય જુઓ. મફત, login વગર." },
  "cslabs.workload": { en: "Your workload", hi: "आपका workload", bn: "আপনার workload", ta: "உங்கள் workload", te: "మీ workload", mr: "तुमचा workload", gu: "તમારું workload" },
  "cslabs.sample": { en: "Sample data", hi: "नमूना डेटा", bn: "নমুনা তথ্য", ta: "மாதிரி தரவு", te: "నమూనా డేటా", mr: "नमुना डेटा", gu: "નમૂના ડેટા" },
  "cslabs.steps": { en: "steps", hi: "चरण", bn: "ধাপ", ta: "படிகள்", te: "దశలు", mr: "पायऱ्या", gu: "પગલાં" },
  "cslabs.algorithm": { en: "Algorithm", hi: "Algorithm", bn: "Algorithm", ta: "Algorithm", te: "Algorithm", mr: "Algorithm", gu: "Algorithm" },
  "cslabs.play": { en: "Play", hi: "चलाएँ", bn: "চালান", ta: "இயக்கு", te: "ప్లే", mr: "चालू करा", gu: "ચલાવો" },
  "cslabs.pause": { en: "Pause", hi: "रोकें", bn: "থামান", ta: "நிறுத்து", te: "పాజ్", mr: "थांबा", gu: "થોભો" },
  "cslabs.prev": { en: "Previous step", hi: "पिछला चरण", bn: "পূর্ববর্তী ধাপ", ta: "முந்தைய படி", te: "మునుపటి దశ", mr: "मागील पायरी", gu: "પાછલું પગલું" },
  "cslabs.next": { en: "Next step", hi: "अगला चरण", bn: "পরবর্তী ধাপ", ta: "அடுத்த படி", te: "తదుపరి దశ", mr: "पुढील पायरी", gu: "આગળનું પગલું" },
  "cslabs.reset": { en: "Restart", hi: "फिर से शुरू", bn: "আবার শুরু", ta: "மீண்டும் தொடங்கு", te: "మళ్లీ ప్రారంభం", mr: "पुन्हा सुरू", gu: "ફરી શરૂ" },
  "cslabs.speed": { en: "Speed", hi: "गति", bn: "গতি", ta: "வேகம்", te: "వేగం", mr: "वेग", gu: "ઝડપ" },
  "cslabs.why": { en: "Why this step", hi: "यह चरण क्यों", bn: "এই ধাপটি কেন", ta: "இந்த படி ஏன்", te: "ఈ దశ ఎందుకు", mr: "ही पायरी का", gu: "આ પગલું શા માટે" },
  "cslabs.metrics": { en: "What the run proves", hi: "इस run से क्या साबित होता है", bn: "এই run কী প্রমাণ করে", ta: "இந்த run நிரூபிப்பது", te: "ఈ run నిరూపించేది", mr: "या run ने सिद्ध होते", gu: "આ run શું સાબિત કરે છે" },
  "cslabs.deep": { en: "Deep dive", hi: "गहराई से", bn: "গভীরে", ta: "ஆழ்ந்து", te: "లోతుగా", mr: "खोলাయि", gu: "ઊંડાણથી" },
  "cslabs.mechanism": { en: "How it works", hi: "कैसे काम करता है", bn: "কীভাবে কাজ করে", ta: "எப்படி வேலை செய்கிறது", te: "ఎలా పనిచేస్తుంది", mr: "कसे काम करते", gu: "કેવી રીતે કામ કરે છે" },
  "cslabs.formulas": { en: "Formulas", hi: "Formulas", bn: "Formulas", ta: "Formulas", te: "Formulas", mr: "Formulas", gu: "Formulas" },
  "cslabs.traps": { en: "Traps", hi: "गलतियाँ", bn: "ভুল", ta: "பிழைகள்", te: "తప్పులు", mr: "चुका", gu: "ભૂલો" },
  "cslabs.interview": { en: "Interview", hi: "Interview", bn: "Interview", ta: "Interview", te: "Interview", mr: "Interview", gu: "Interview" },
} as const;

export type MessageKey = keyof typeof messages;

export function translate(key: MessageKey, lang: UiLanguage): string {
  const entry = messages[key] as Record<UiLanguage, string>;
  return entry[lang] ?? entry.en;
}

const STORAGE_KEY = "codexsheet.language";
const listeners = new Set<() => void>();

function inferLanguage(): UiLanguage {
  const stored = (typeof localStorage !== "undefined" ? localStorage.getItem(STORAGE_KEY) : null) as UiLanguage | null;
  if (stored && uiLanguages.some((option) => option.id === stored)) return stored;
  const nav = typeof navigator !== "undefined" ? navigator.language.toLowerCase() : "en";
  return uiLanguages.find((option) => option.id !== "en" && nav.startsWith(option.id))?.id ?? "en";
}

let current: UiLanguage = inferLanguage();

function commit(next: UiLanguage) {
  current = next;
  if (typeof document !== "undefined") {
    const root = document.documentElement;
    root.dataset.lang = next;
    root.lang = next === "en" ? "en-IN" : `${next}-IN`;
  }
  listeners.forEach((listener) => listener());
}

if (typeof document !== "undefined") {
  document.documentElement.dataset.lang = current;
  document.documentElement.lang = current === "en" ? "en-IN" : `${current}-IN`;
}

export function getUiLanguage(): UiLanguage {
  return current;
}

export function setUiLanguage(next: UiLanguage) {
  try {
    localStorage.setItem(STORAGE_KEY, next);
  } catch {
    // Private mode still gets a working session; only persistence is lost.
  }
  commit(next);
}

export function useUiLanguage(): UiLanguage {
  const [lang, setLang] = useState<UiLanguage>(current);
  useEffect(() => {
    const refresh = () => setLang(getUiLanguage());
    listeners.add(refresh);
    refresh();
    return () => {
      listeners.delete(refresh);
    };
  }, []);
  return lang;
}

export function t(key: MessageKey): string {
  return translate(key, current);
}

export function useT(): (key: MessageKey, vars?: Record<string, string>) => string {
  const lang = useUiLanguage();
  return (key, vars) => {
    let value = translate(key, lang);
    if (vars) for (const [name, replacement] of Object.entries(vars)) value = value.split(`{${name}}`).join(replacement);
    return value;
  };
}

export function useRemoteTranslations(texts: string[]) {
  const lang = useUiLanguage();
  const source = JSON.stringify(texts);
  const [translations, setTranslations] = useState<string[]>(texts);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    const sourceTexts = JSON.parse(source) as string[];
    setTranslations(sourceTexts);
    setError(null);
    if (lang === "en") return () => { active = false; };

    const cacheKey = `codexsheet.ui-translation.${lang}.${source}`;
    try {
      const cached = localStorage.getItem(cacheKey);
      if (cached) {
        const parsed: unknown = JSON.parse(cached);
        if (Array.isArray(parsed) && parsed.length === sourceTexts.length && parsed.every((value) => typeof value === "string")) {
          setTranslations(parsed);
          return () => { active = false; };
        }
      }
    } catch {
      // A storage failure should not prevent the live translation request.
    }

    const controller = new AbortController();
    void fetch("/api/translate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ language: lang, texts: sourceTexts }),
      signal: controller.signal,
    }).then(async (response) => {
      const data: unknown = await response.json();
      if (!response.ok) {
        const message = typeof data === "object" && data !== null && "error" in data && typeof data.error === "string"
          ? data.error
          : "Interface translation is unavailable right now.";
        throw new Error(message);
      }
      if (typeof data !== "object" || data === null || !("translations" in data) ||
        !Array.isArray(data.translations) || data.translations.length !== sourceTexts.length ||
        !data.translations.every((value) => typeof value === "string")) {
        throw new Error("The translation service returned an invalid response.");
      }
      const translated = data.translations as string[];
      if (!active) return;
      setTranslations(translated);
      try {
        localStorage.setItem(cacheKey, JSON.stringify(translated));
      } catch {
        // The current screen still works when translation caching is unavailable.
      }
    }).catch((reason: unknown) => {
      if (!active || (reason instanceof DOMException && reason.name === "AbortError")) return;
      setError(reason instanceof Error ? reason.message : "Interface translation is unavailable right now.");
    });

    return () => {
      active = false;
      controller.abort();
    };
  }, [lang, source]);

  return { translations, error };
}

export function languageOption(lang: UiLanguage): LanguageOption {
  return uiLanguages.find((option) => option.id === lang) ?? uiLanguages[0];
}
