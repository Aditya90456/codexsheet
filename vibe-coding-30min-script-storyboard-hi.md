# Vibe Coding: 30-minute Hindi course video

## Production brief

- **Runtime:** 30:00, including on-screen build time, short viewer pauses, and recap holds.
- **Audience:** beginners who can use a browser and are curious about building an app with an AI coding assistant.
- **Presenter:** friendly, encouraging instructor; conversational Hindi, with familiar English programming terms left in English.
- **Visual style:** warm classroom lighting, deep ink background, coral and violet accents, clean 16:9 composition.
- **Visuals:** presenter, code editor, browser preview, simple motion graphics, and readable on-screen labels. No stock footage.
- **Music:** quiet, upbeat tech bed under the opening, transitions, and close; duck under speech; no music under code demonstrations.
- **Build project:** *StudySprint*, a small study planner. The lesson demonstrates an AI-generated React interface with an Express API and MongoDB data model. It is a learning prototype, not a production-ready service.

## Runtime map

| Time | Chapter | Runtime |
|---|---|---:|
| 00:00–01:00 | Hook and promise | 1:00 |
| 01:00–03:00 | What vibe coding is | 2:00 |
| 03:00–05:00 | Pick a small real problem | 2:00 |
| 05:00–08:00 | Write a useful build brief | 3:00 |
| 08:00–11:00 | Generate the first version | 3:00 |
| 11:00–16:00 | Shape the interface | 5:00 |
| 16:00–21:00 | Connect the app behavior | 5:00 |
| 21:00–25:00 | Test and refine | 4:00 |
| 25:00–28:00 | Understand and share safely | 3:00 |
| 28:00–30:00 | Recap and challenge | 2:00 |

## Full script and storyboard

### 00:00–01:00 · Hook and promise

**Picture:** Warm classroom. Presenter faces camera. A blank app window appears beside them. The title *StudySprint* draws in, then three cards appear: “Add a task”, “Mark it done”, “See what’s next”.

**On-screen:** `आज: अपना छोटा Study Planner बनाइए` · `PLAN → BUILD → TEST → REFINE`

**Narration:**

“क्या आपके दिमाग़ में कभी कोई छोटा app idea आया है—जैसे पढ़ाई के tasks को व्यवस्थित करने वाला planner—लेकिन आपने सोचा हो, ‘इसे बनाना कहाँ से शुरू करूँ?’ आज हम उसी सवाल का जवाब देंगे। इस lesson में हम एक AI coding assistant की मदद से StudySprint नाम का छोटा study planner बनाएँगे। पहले idea साफ़ करेंगे, फिर interface बनाएँगे, फिर app को चलाकर जाँचेंगे और एक सुधार करेंगे। हमारा लक्ष्य कोई जादुई button दबाकर perfect software पाना नहीं है। लक्ष्य है AI के साथ मिलकर एक छोटा, समझने योग्य पहला version बनाना—और यह भी समझना कि उसमें क्या बदला।”

**Timing hold:** 00:48–01:00 — title stays on screen; music resolves into a quiet bed.

### 01:00–03:00 · What vibe coding is

**Picture:** Presenter beside a simple loop diagram. “Human” supplies goal and judgment; “AI” drafts code; both point back to “Test”.

**On-screen:** `आप: लक्ष्य, संदर्भ, निर्णय` · `AI: सुझाव, code, बदलाव` · `आप दोनों: जाँच`

**Narration:**

“Vibe coding का मतलब यह नहीं कि हम बिना सोचे AI से कुछ भी बनवा लें और उसे सच मान लें। इसका बेहतर तरीका है: आप समस्या और दिशा तय करते हैं, AI code लिखने या बदलने में मदद करता है, और फिर आप app चलाकर देखते हैं कि वह सच में काम करता है या नहीं।

आपको शुरुआत में हर syntax याद होना ज़रूरी नहीं है। लेकिन आपको यह समझना चाहिए कि app किसके लिए है, कौन-सा काम करेगा, और सही result कैसा दिखेगा। जब कोई चीज़ समझ न आए, AI से उसका छोटा explanation माँगिए। जब कोई चीज़ टूटे, अंदाज़ा लगाने के बजाय error और steps साझा करके मदद माँगिए।

इस workflow में AI एक तेज़ collaborator है। Product का निर्णय, data की जाँच, और final approval आपकी ज़िम्मेदारी है। हम आज इसी तरीके का अभ्यास करेंगे: पहले छोटा scope, फिर working version, फिर असली जाँच।”

**Picture:** Four loop nodes animate: `Idea → Prompt → Preview → Improvement`; cursor loops from Improvement to Prompt.

**Timing hold:** 02:35–03:00 — animate the loop twice; narrator pauses while labels settle.

### 03:00–05:00 · Pick a small real problem

**Picture:** A crowded notebook page transforms into a three-item task list.

**On-screen:** `उपयोगकर्ता: पढ़ने वाला विद्यार्थी` · `समस्या: tasks बिखरे हुए हैं`

**Narration:**

“किसी app का अच्छा पहला version एक सीमित समस्या हल करता है। StudySprint के लिए हमारा उपयोगकर्ता एक विद्यार्थी है, जिसे assignments और revision याद रखने हैं। हम अभी calendar sync, notifications, login, sharing, या AI study recommendations नहीं बनाएँगे। ये features बाद में आ सकते हैं।

पहले version में सिर्फ तीन चीज़ें होंगी: task जोड़ना, task पूरा mark करना, और सभी tasks या सिर्फ बाकी tasks देखना। हर task का title, subject और due date होगा। इतना छोटा scope हमें जल्दी यह देखने देगा कि basic flow काम करता है या नहीं।

अब एक बात तय करें: जब कोई task नहीं है, तब screen खाली नहीं दिखेगी; वह बताएगी कि पहला task कैसे जोड़ें। जब task पूरा हो, तो उसका status साफ़ दिखेगा। छोटी details लगती हैं, पर यही details app को किसी इंसान के इस्तेमाल के लायक बनाती हैं।”

**Picture:** Scope board: three coral checkmarks under “पहला version”; extra features fade into “बाद में”.

**On-screen:** `पहले: 3 जरूरी काम` · `बाद में: बाकी features`

**Timing hold:** 04:30–05:00 — leave the scope board visible for the learner to name one small app idea of their own.

### 05:00–08:00 · Write a useful build brief

**Picture:** The presenter opens a prompt panel. Each brief section appears in a warm card: user, goal, features, stack, boundaries, acceptance checks.

**On-screen:** `WHO · WHAT · HOW · LIMITS · DONE WHEN`

**Narration:**

“अब हम AI को साफ़ brief देंगे। एक अच्छा prompt सिर्फ ‘study planner बना दो’ नहीं होता। उसमें बताते हैं कि user कौन है, उसे क्या करना है, कौन-से features पहले version में चाहिए, कौन-सा stack इस्तेमाल करना है, और हम कैसे पहचानेंगे कि काम पूरा है।

हम यह भी कहते हैं कि अभी login या payment न जोड़ें। इससे AI को कम अनुमान लगाना पड़ता है। अगर कोई detail तय नहीं है, तो उससे पहले सवाल पूछने को कह सकते हैं। और बड़े बदलाव एक साथ माँगने की जगह छोटे steps में काम कर सकते हैं।

यहाँ हमारा brief है। इसे copy करके अपने AI coding assistant में डालें, या अपने शब्दों में बदलें।”

**On-screen prompt:**

```text
Build StudySprint, a beginner-friendly study planner for students.
Use a React frontend, an Express API, and MongoDB.
First version:
- Add a task with title, subject, and due date.
- List tasks and mark a task complete or incomplete.
- Filter between All and To do.
- Show a helpful empty state and clear validation messages.
Keep the layout responsive and accessible.
Do not add login, payments, external APIs, or extra features.
Use an environment variable for the database URL; never put secrets in frontend code.
Before coding, summarize the files and API routes you plan to create.
Done means I can add a task, refresh, see it again, and change its status.
If anything important is unclear, ask me first.
```

**Narration:**

“ध्यान दीजिए, brief में ‘done’ का मतलब भी लिखा है। सिर्फ सुंदर screen काफी नहीं है। हम task जोड़ेंगे, page refresh करेंगे, फिर देखेंगे कि data बचा है या नहीं। यही acceptance check AI के जवाब को परखने का तरीका बनता है।”

**Timing hold:** 07:20–08:00 — highlight the prompt line by line; pause on “Done means…” and let the viewer read it.

### 08:00–11:00 · Generate the first version

**Picture:** Screen recording style interface. The assistant first returns a short plan, then the editor shows a file tree. Avoid showing account keys, personal information, or real database credentials.

**On-screen:** `पहले plan पढ़ें` · `फिर files और routes जाँचें`

**Narration:**

“हमने assistant को plan देने को कहा था। पहले उस plan को पढ़ते हैं। क्या उसमें React interface, Express routes और task data model हैं? क्या उसने हमारी मना की हुई चीज़ें—जैसे login—बिना पूछे जोड़ दीं? अगर plan जरूरत से बड़ा है, तो code बनवाने से पहले ही इसे छोटा करवा लें।

अब पहला version बनने दें। Generation में थोड़ा समय लग सकता है। इस दौरान हम खाली नहीं बैठते: plan और file list देखते हैं, और सोचते हैं कि पहले कौन-सा user flow जाँचेंगे। मैं पहले task जोड़ने और list में दिखने का flow जाँचूँगा।

अब project खोलें और run instructions पढ़ें। आम तौर पर project में frontend और backend के लिए अलग commands हो सकते हैं। जो command project ने दी है, वही चलाएँ। AI ने कोई command बनाई है तो उसे पढ़े बिना blindly न चलाएँ। जब app खुल जाए, तो सबसे पहले preview देखें—अभी code edit करने की जल्दी नहीं।”

**Picture:** Step chips appear: `1. plan`, `2. files`, `3. run`, `4. preview`. The screen shows generated folders, then a browser preview loading.

**Timing hold:** 09:10–10:10 — show a short accelerated build montage. Keep the file tree readable; no fake progress percentage.

**Narration:**

“पहला build तैयार है। अब हम उसे user की नज़र से देखेंगे। क्या task form दिख रहा है? क्या fields समझ में आती हैं? क्या कोई button ऐसा है जिसका काम पता नहीं चलता? अभी हमें perfect styling नहीं चाहिए। पहले यह देखना है कि हमारा छोटा user journey मौजूद है।”

### 11:00–16:00 · Shape the interface

**Picture:** Browser preview on left, prompt panel on right. Show desktop view, then narrow mobile width. Highlight the title, form, filter tabs, task rows, empty state.

**On-screen:** `Readable · Predictable · Mobile-friendly`

**Narration:**

“अब interface की जाँच करते हैं। ऊपर एक साफ़ page title होना चाहिए, ताकि user को पता चले कि यह कौन-सा app है। Form में title, subject और due date के label दिखने चाहिए। केवल placeholder पर निर्भर न रहें—typing शुरू होते ही placeholder गायब हो जाता है।

Submit button का नाम बताता हो कि आगे क्या होगा—जैसे ‘Add task’। उसके बाद नया task list में दिखना चाहिए और form उपयोगकर्ता को बताए कि action सफल हुआ। अगर title खाली हो, तो page यह भी साफ़ बताए कि क्या सुधारना है।

List में task का title सबसे प्रमुख रखें। Subject और due date उससे कम प्रमुख हो सकते हैं। पूरा हुए task का status रंग के अलावा text या icon से भी दिखाएँ, ताकि जानकारी सिर्फ रंग पर निर्भर न रहे। ‘All’ और ‘To do’ filters को selected state दिखानी चाहिए।

अब screen को छोटा करके देखें। क्या form की fields screen से बाहर तो नहीं जा रहीं? क्या buttons इतने छोटे तो नहीं कि phone पर tap करना मुश्किल हो? क्या text पढ़ने के लिए zoom करना पड़ता है? अगर कोई card संकरा हो रहा है, तो AI से सिर्फ उस mobile layout को सुधारने को कहें।

अब बदलाव के लिए prompt बहुत खास रखें। उदाहरण: ‘375 pixel चौड़ाई पर task form page से बाहर जा रहा है। केवल mobile layout बदलो; desktop layout और feature behavior मत बदलो। फिर मुझे बताओ कि कौन-सी CSS या component files बदलीं।’ इससे AI को एक लक्ष्य मिलता है और हमें यह समझने में मदद मिलती है कि उसने कहाँ बदलाव किया।”

**Picture:** Before/after split: cramped form vs stacked fields with full-width button. Overlay labels point to changed spacing; desktop side remains unchanged.

**Timing hold:** 14:10–15:10 — show one responsive refinement being requested and the browser preview updating; no music under cursor interactions.

**Narration:**

“हम हर pixel की चर्चा नहीं करेंगे। पहले hierarchy, labels, feedback और mobile layout ठीक करें। बाद में colors, illustration और animation सुधार सकते हैं। Design का पहला काम है user को सही अगला कदम दिखाना।”

### 16:00–21:00 · Connect the app behavior

**Picture:** Animated flow: `Form → POST /api/tasks → Express → MongoDB → Task list`. A second flow shows `GET /api/tasks` on page load. Presenter remains in a small picture-in-picture frame.

**On-screen:** `POST /api/tasks` · `GET /api/tasks` · `completed: true / false`

**Narration:**

“अब app के व्यवहार को समझते हैं। React form से task details लेता है। नया task जोड़ते समय frontend Express API को POST request भेजता है। API input जाँचती है और task MongoDB में save करती है। Page खुलने पर frontend GET request से saved tasks माँगता है।

यह पूरा flow एक बार में खुद लिखने की बजाय AI से छोटे, reviewable काम लें। पहले API plan पढ़ें। क्या GET route list लौटा रहा है? क्या POST route title, subject और due date स्वीकार करता है? Task पूरा करने के लिए status बदलने वाला route या update request है? क्या error आने पर API और UI दोनों कुछ उपयोगी बताते हैं?

Task data model में required fields की जाँच होनी चाहिए। Title खाली हो तो server उसे reject करे। Frontend पर validation उपयोगकर्ता की सुविधा के लिए है; server-side validation data की सुरक्षा और consistency के लिए है। दोनों का काम अलग है।

AI से कहें कि वह पहले routes और data model समझाए, फिर एक route बनाए, और उसके बाद request को test करे। अगर सारी files एक साथ बदलेंगी, तो bug ढूँढ़ना मुश्किल होगा।

अब browser में task जोड़ें। Network panel में देखें कि POST request सही endpoint पर गई। Response में task id और fields आएँ। Page refresh करें और देखें कि GET request वही task वापस लाती है या नहीं। फिर status toggle करें और जाँचें कि नया status refresh के बाद भी बना रहता है।”

**Picture:** Code close-up, with only the important lines highlighted. Show an illustrative model and API route; keep code font large.

```js
const taskSchema = new Schema({
  title: { type: String, required: true, trim: true },
  subject: { type: String, required: true },
  dueDate: { type: Date, required: true },
  completed: { type: Boolean, default: false },
});
```

**Narration:**

“यह छोटा model हमें बताता है कि एक task में कौन-सी जानकारी है। Code को समझे बिना सिर्फ इसलिए accept न करें कि app का preview अच्छा लग रहा है। AI से पूछें: ‘इस field का उपयोग कहाँ होता है? अगर यह value missing हो तो क्या होगा?’ जवाब को code और behavior से मिलाएँ।”

**Timing hold:** 19:40–20:25 — pause on the request flow while the viewer traces it from form to database and back.

### 21:00–25:00 · Test and refine

**Picture:** A small test checklist appears beside the browser. The instructor carries out each case.

**On-screen checklist:**

- `Normal task`
- `Empty title`
- `Duplicate click`
- `Refresh`
- `Mobile width`

**Narration:**

“अब पाँच छोटे checks करेंगे। पहला: सही details वाला normal task जोड़ें। दूसरा: title खाली रखकर submit करें—क्या साफ़ message मिलता है? तीसरा: button को जल्दी दो बार click करें—क्या duplicate task बन जाता है? चौथा: page refresh करें—क्या saved task मौजूद है? पाँचवाँ: mobile width पर form और list देखें।

अगर कुछ गलत है, तो reproducible report लिखें। उदाहरण: ‘मैंने title खाली छोड़ा, Add task दबाया, और error message नहीं आया। Expected: form के नीचे message दिखे और request न भेजी जाए।’ यह ‘कुछ काम नहीं कर रहा’ से कहीं बेहतर है।

फिर AI से एक ही bug सुधारने को कहें। उससे पूछें कि उसने कौन-सी file बदली और क्यों। Fix आने के बाद वही check दोबारा चलाएँ, फिर आसपास के behavior भी देखें। एक छोटा fix भी दूसरे flow को प्रभावित कर सकता है।

अब हम एक improvement करेंगे: Add task दबाने के बाद button थोड़ी देर disabled हो, ताकि slow network में duplicate request न जाए। फिर loading label दिखे—जैसे ‘Adding…’। इससे user को पता चलता है कि app ने उनका click लिया है।”

**Picture:** Show the loading state, then a success state. Then deliberately show a validation error and the helpful correction.

**Narration:**

“याद रखें: हम happy path के साथ error path भी जाँचते हैं। Loading, success और error तीनों states product का हिस्सा हैं। इन states को जोड़ने के बाद भी normal task, refresh और mobile checks फिर चलाएँ।”

**Timing hold:** 24:15–25:00 — show the checklist marked one by one; leave one beat after each check.

### 25:00–28:00 · Understand and share safely

**Picture:** Presenter beside an editor file tree: `client/`, `server/`, `.env.example`, `README`. A secret key appears, is immediately blurred, then replaced with `MONGODB_URI` placeholder.

**On-screen:** `Secrets को frontend या public repo में न रखें` · `Review before sharing`

**Narration:**

“अब project को समझते हैं। README पढ़ें। Frontend entry point, API routes, data model और environment variables ढूँढ़ें। AI से हर मुख्य file का छोटा explanation माँगें। फिर खुद एक छोटी line trace करें: form submit से data किस function में गया, कौन-सा endpoint call हुआ, और response कहाँ दिखा?

Database URL और API keys जैसे secrets को code में hard-code न करें। `.env` local machine पर रखें, `.env.example` में सिर्फ variable names और placeholder values रखें, और `.env` को public repository में commit न करें। Generated code को किसी असली user का private data न दें।

यह prototype login, permissions, backups या production security अपने-आप नहीं देता। Public use से पहले authentication, authorization, input validation, error handling, database access rules, and deployment settings की अलग review चाहिए। AI का ‘ready’ कहना review का विकल्प नहीं है।

Share करने से पहले app को clean state से चलाएँ। README में run steps और known limitations लिखें। तब कोई दूसरा learner इसे समझकर आगे बढ़ सकता है।”

**Picture:** Safe review checklist: `Run instructions`, `Secrets`, `Validation`, `Known limits`. Each item receives a check only after presenter explains it.

### 28:00–30:00 · Recap and challenge

**Picture:** The StudySprint app shows the task list. Four cards assemble around it: `Brief`, `Build`, `Test`, `Understand`. Warm classroom background returns.

**On-screen:** `छोटा scope · स्पष्ट prompt · असली जाँच`

**Narration:**

“आज हमने StudySprint का छोटा पहला version बनाया। हमने user और problem चुने, features सीमित किए, AI को clear brief दिया, generated plan और code देखा, UI और API flow जाँचा, फिर edge cases और mobile layout test किए।

अब आपका challenge है: इसी planner में एक weekly view जोड़ें—लेकिन पहले उसका scope लिखें। कौन-सा user इसे उपयोग करेगा? वह कौन-सा एक सवाल हल करेगा? कौन-सी files बदलनी चाहिए? आप कैसे जाँचेंगे कि weekly view सही है? AI से पहले plan माँगें, फिर एक छोटा change बनवाएँ और behavior दोबारा verify करें।

Vibe coding में speed उपयोगी है, पर सबसे अच्छा परिणाम तब मिलता है जब आप हर छोटे build को समझते, चलाते और सुधारते हैं। एक छोटा, काम करता हुआ app बनाइए। फिर अगला कदम चुनिए। मिलते हैं अगले lesson में।”

**Picture:** End card with `अगला lesson: अपने app को deploy करने से पहले क्या जाँचें?` and a soft music resolve.

**Timing hold:** 29:40–30:00 — end card remains for twenty seconds; no extra voiceover.

## Editing notes

1. Keep all Hindi captions in Devanagari; retain code, route names, filenames, and API labels in English.
2. During code demonstrations, zoom enough that the code is readable on a phone. Highlight only the current line or request flow.
3. Use the timestamp holds for genuine AI build latency or viewer pauses. If a real build takes longer, accelerate only the waiting, never the explanation.
4. Do not show real credentials, private data, or a false claim that the generated prototype is production-ready.
5. Music should remain quiet under narration and stop during code reading and error inspection.
