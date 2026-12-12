"""Generate an original one-hour Hindi JavaScript DSA roadmap video.

Run with the configured Python environment after installing video-requirements.txt.
The output is a 60-scene MP4 with Hindi narration and a short practice pause
inside each minute, plus a timestamped outline and narration transcript.
"""

from __future__ import annotations

import asyncio
import json
import shutil
import subprocess
from pathlib import Path

import edge_tts
from PIL import Image, ImageDraw, ImageFont


ROOT = Path(__file__).resolve().parent
FRAMES = ROOT / "javascript_dsa_roadmap_frames"
VOICE_DIR = ROOT / "javascript_dsa_roadmap_voice_hi"
OUTLINE_PATH = ROOT / "javascript_dsa_roadmap_outline.json"
TRANSCRIPT_PATH = ROOT / "javascript_dsa_roadmap_transcript_hi.txt"
OUTPUT = ROOT / "javascript_dsa_roadmap_1hr_hi.mp4"
VOICE = "hi-IN-SwaraNeural"
WIDTH, HEIGHT = 1280, 720
BG = (8, 17, 31)
PANEL = (17, 31, 51)
WHITE = (239, 246, 255)
MUTED = (167, 185, 208)
CYAN = (69, 220, 218)
GOLD = (255, 195, 91)
GREEN = (137, 231, 173)
FONT_PATHS = [
    "C:/Windows/Fonts/Nirmala.ttc",
    "C:/Windows/Fonts/mangal.ttf",
    "C:/Windows/Fonts/segoeui.ttf",
    "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf",
]


# Fifteen chapters × four one-minute beats. Narration is original and written
# for this JavaScript-focused roadmap; the final seconds of each beat are for practice.
CHAPTERS = [
    ("01 · शुरुआत और सही तरीका", "ROADMAP", [
        ("एक घंटे का नक्शा", "बुनियाद → पैटर्न → डेटा स्ट्रक्चर → इंटरव्यू अभ्यास", "इस वीडियो में हम JavaScript के साथ DSA सीखने का एक व्यावहारिक रास्ता बनाएँगे। लक्ष्य हर सवाल रटना नहीं है। लक्ष्य है सवाल को समझना, उपयोगी पैटर्न पहचानना और सही समाधान खुद लिख पाना। इसे एक ही बार में खत्म करने के बजाय chapters के साथ सीखें और हर pause में छोटा अभ्यास करें।"),
        ("सवाल पढ़ने का लूप", "समस्या → छोटा उदाहरण → सीधा तरीका → बेहतर तरीका → प्रमाण → टेस्ट", "हर सवाल पर एक ही सीखने वाला लूप अपनाएँ। पहले prompt अपने शब्दों में समझाएँ। फिर छोटा input लेकर हाथ से उत्तर निकालें। सबसे सीधा तरीका लिखें, उसमें दोहराया जा रहा काम पहचानें, फिर बेहतर pattern चुनें। अंत में correctness, complexity और edge cases समझाएँ। यही प्रक्रिया interview में आपकी सोच साफ़ दिखाती है।"),
        ("JavaScript अभ्यास सेटअप", "Node.js · console.log · functions · arrays · strings", "अभ्यास के लिए Node.js या browser console पर्याप्त है। एक function लिखें, input दें और console.log से output जाँचें। हर समस्या के लिए दो या तीन छोटे tests रखें: सामान्य मामला, खाली या न्यूनतम input, और boundary वाला मामला। Online judge का function signature ध्यान से पढ़ें; अपना मनपसंद input-output format मानकर न चलें।"),
        ("पहला लक्ष्य: नियमितता", "रोज़ 60–90 मिनट · एक pattern · दो अच्छे सवाल · गलती नोट करें", "शुरुआत में रोज़ बहुत सारे सवाल करना ज़रूरी नहीं। एक pattern सीखें, एक आसान और एक मध्यम सवाल खुद हल करें, फिर गलती लिखें। अगर समाधान नहीं बनता, संकेत लेने के बाद editor बंद करके दोबारा लिखें। सात दिन बाद वही सवाल बिना देखे हल करना आपकी असली प्रगति का बेहतर माप है।"),
    ]),
    ("02 · JavaScript और complexity", "FOUNDATIONS", [
        ("Array, string और object", "Index आधारित access · immutable strings · object keys", "JavaScript में array index zero से शुरू होता है। Strings immutable हैं, इसलिए किसी character को सीधे बदलना संभव नहीं; नया string बनाना पड़ता है। Object साधारण key-value डेटा के लिए उपयोगी है। पहले ही दिन indexing, length, slice और mutation का व्यवहार छोटे console उदाहरणों से जाँचें।"),
        ("Map और Set", "Map: key → value · Set: unique values", "Map तब चुनें जब किसी key से count, index या दूसरी जानकारी जोड़नी हो। Set तब उपयोगी है जब membership पूछनी हो या duplicate हटाने हों। Object की तुलना में Map arbitrary key types और सीधा size देता है। सवाल के constraints और codebase style देखकर चुनाव करें; हर जगह एक ही structure न थोपें।"),
        ("Big O का अर्थ", "O(n) बनाम O(n²) · input दोगुना हो तो काम कितना बढ़ेगा?", "Big O बड़े input पर काम के बढ़ने का तरीका बताता है। एक pass अक्सर O(n), nested passes O(n²), और हर कदम पर आधा search space O(log n) होता है। Constants और छोटी terms हटाकर मुख्य वृद्धि देखते हैं। इसका उपयोग समाधान को समझने में करें, केवल complexity label बोलने में नहीं।"),
        ("समय, जगह और JavaScript सावधानियाँ", "Call stack · नई arrays · recursion depth · numeric precision", "Complexity में extra memory भी गिनें: Map, copied array और recursive call stack सब जगह लेते हैं। JavaScript Number सुरक्षित integer सीमा से बाहर सटीक नहीं रहता; बहुत बड़े integer के लिए constraints पढ़ें और ज़रूरत पर BigInt का नियम समझें। पहले correctness, फिर memory budget और runtime पर विचार करें।"),
    ]),
    ("03 · Arrays और strings", "ARRAYS", [
        ("एक pass में क्या संभव है?", "Minimum, maximum, sum, count और first match", "Array पर एक pass में minimum, maximum, sum या condition पूरी करने वाले elements की गिनती निकाली जा सकती है। पहले accumulator की शुरुआती value तय करें और फिर हर element के साथ उसे update करें। Empty array पर क्या लौटाना है, यह prompt से तय करें। छोटे array पर dry run से initialization जाँचें।"),
        ("In-place बदलाव", "Swap · reverse · overwrite · अतिरिक्त array से बचें", "जब सवाल in-place बदलाव माँगे, तो नई array बनाए बिना indices से काम करें। Reverse करने में left और right से values swap करें और दोनों को अंदर बढ़ाएँ। ध्यान रखें कि input बदलने की अनुमति है या नहीं। Odd length में बीच का element अपनी जगह रहता है; दो उदाहरणों से इसे verify करें।"),
        ("Prefix sum", "prefix[i] = पहले i elements का कुल", "Prefix sum से बार-बार पूछे जाने वाले range sum तेज़ होते हैं। prefix array में prefix[i] को पहले i elements का कुल रखें; फिर inclusive range l से r का sum prefix[r + 1] minus prefix[l] है। Off-by-one की गलती से बचने के लिए खाली prefix value zero रखें और छोटा trace बनाएँ।"),
        ("String पर अभ्यास", "Character scan · normalize नियम · नया string बनाना", "String समस्या में पहले तय करें कि case, spaces और punctuation मायने रखते हैं या नहीं। फिर character scan करें या जरूरत के अनुसार normalized रूप बनाएँ। String जोड़ने की लागत भी बड़े input में मायने रख सकती है। Palindrome और character counting जैसे सवालों पर वही स्पष्ट नियम लागू करें जो prompt में दिए हैं।"),
    ]),
    ("04 · Hashing और two pointers", "PATTERNS", [
        ("Frequency Map", "कितनी बार? आखिरी index कहाँ? क्या पहले देखा है?", "जब सवाल पूछे कि कोई value कितनी बार आई, या पहले यह value देखी थी या नहीं, Map या Set का संकेत मिलता है। हर element पर count बढ़ाएँ या index store करें। Average lookup अक्सर constant time माना जाता है, पर space में stored unique values को गिनें।"),
        ("Two Sum: चुनाव समझें", "Unsorted + original indices → Map · sorted → two pointers", "Two Sum में तरीका input पर निर्भर करता है। Unsorted array और original indices चाहिए तो चलते समय complement को Map में खोजें, फिर current value store करें। Sorted array में दोनों सिरों से sum देखकर pointer खिसकाएँ। Search को store से पहले करने पर एक ही element को दो बार इस्तेमाल करने की गलती नहीं होगी।"),
        ("Two pointers का invariant", "Sorted क्रम से सुरक्षित रूप से candidate हटाएँ", "Sorted pair sum में अगर दोनों सिरों का sum target से छोटा है, तो बायाँ छोटा value हटाना सुरक्षित है; उसी बाएँ value के साथ कोई और दायाँ value भी sum को बड़ा नहीं करेगा। इसी तर्क से दूसरा pointer चुनते हैं। यह proof समझे बिना pointer update याद न करें।"),
        ("Duplicate और anagram", "Set membership · character count · order की जरूरत जाँचें", "Duplicate detection के लिए Set में हर value जोड़ें; पहले से मौजूद हो तो duplicate मिल गया। Anagram में दोनों strings की लंबाई जाँचकर character counts बढ़ाएँ और घटाएँ। यदि केवल अंग्रेज़ी lowercase letters की गारंटी नहीं है, तो fixed-size alphabet array की धारणा सही नहीं होगी; prompt की character range पढ़ें।"),
    ]),
    ("05 · Sliding window और prefix patterns", "WINDOWS", [
        ("Fixed-size window", "पुराना हटाएँ, नया जोड़ें — O(n)", "आकार k की हर लगातार window का sum निकालने के लिए पहली window जोड़ें। आगे बढ़ते समय बाहर जाने वाला element घटाएँ और नया element जोड़ें। हर बार पूरी window दोबारा जोड़ना O(nk) हो सकता है; incremental update इसे O(n) करता है। k की वैधता और n से तुलना पहले जाँचें।"),
        ("Variable window", "Right बढ़ाओ · condition सही हो तो left छोटा करो", "Variable sliding window में right बढ़ाकर window में data जोड़ते हैं। जब condition पूरी हो, answer update करके left बढ़ाते हैं ताकि सबसे छोटी या बेहतर valid window मिले। यह तकनीक तभी सीधे काम करती है जब condition का monotonic व्यवहार सही हो। Positive numbers का sum इसका आम उदाहरण है।"),
        ("Negative numbers का जाल", "Window sum अब monotonic नहीं — prefix sum सोचें", "अगर array में negative values हों, तो left बढ़ाने से sum हमेशा कम नहीं होता। इसलिए positive-number वाला shrink-while-valid तरीका विफल हो सकता है। पहले monotonicity जाँचें। सामान्य subarray sum बराबर k के लिए prefix sum और frequency Map का उपयोग किया जा सकता है।"),
        ("Longest unique substring", "Set/Map से duplicate हटाएँ · left पीछे न जाए", "सबसे लंबी substring जिसमें character दोहराए नहीं, उसके लिए sliding window में Map आखिरी index रख सकता है। Duplicate मिलने पर left को max of current left और last index plus one पर ले जाएँ। max जरूरी है ताकि left कभी पीछे न जाए। हर character को सीमित बार process करने से कुल समय linear रहता है।"),
    ]),
    ("06 · Sorting, binary search और intervals", "SEARCH", [
        ("Sort करने से पहले", "क्या output order मायने रखता है? क्या original index चाहिए?", "Sorting कई समस्याओं को आसान बनाती है, लेकिन input का क्रम बदल देती है। तय करें कि original array बदलना ठीक है या copy चाहिए, और क्या original indices लौटाने हैं। Numbers के लिए JavaScript comparator स्पष्ट लिखें: a minus b। Default sort lexicographic हो सकता है।"),
        ("Binary search का boundary अर्थ", "एक invariant चुनें · inclusive या half-open interval", "Binary search में सबसे आम bug loop का नहीं, boundary की परिभाषा का होता है। पहले तय करें कि search interval inclusive है या half-open, और कौन-सा हिस्सा अभी candidate है। फिर mid निकालें, condition के आधार पर interval घटाएँ, और duplicate values वाले test से first या last occurrence जाँचें।"),
        ("Answer पर binary search", "Feasible(x) monotonic होना ज़रूरी है", "कभी उत्तर की जगह candidate क्षमता पर binary search कर सकते हैं। पहले feasible function बनाएँ और साबित करें कि यदि x feasible है तो कौन-सी दिशा में values भी feasible रहेंगी। फिर सही bounds चुनें। Monotonicity का proof न हो, तो binary search सिर्फ अनुमान बन जाएगी।"),
        ("Intervals merge करना", "Sort by start · overlap पर end बढ़ाएँ", "Intervals को merge करने के लिए start time पर sort करें। फिर पिछले merged interval से तुलना करें: overlap हो तो end को बड़ा करें, नहीं तो नया interval जोड़ें। Boundary पर touching intervals merge होंगे या नहीं, यह सवाल की शर्त है। Empty list और nested intervals के tests जोड़ें।"),
    ]),
    ("07 · Recursion और backtracking", "RECURSION", [
        ("Recursion के तीन हिस्से", "Base case · छोटा subproblem · return value", "हर recursive function के लिए base case, छोटा subproblem और return value बोलकर स्पष्ट करें। Base case न हो तो recursion रुकती नहीं। हर call में input सचमुच छोटा होना चाहिए। Call stack भी memory है, इसलिए बहुत गहरी recursion पर JavaScript stack सीमा का जोखिम जाँचें।"),
        ("Subsets", "हर item पर शामिल करें या छोड़ें", "Subsets बनाने में हर position पर दो विकल्प हैं: element लें या छोड़ें। Recursion tree में depth n और संभावित उत्तर 2 की power n होते हैं। इसलिए output ही exponential है। छोटी array पर tree बनाकर देखें कि empty subset और पूरी array दोनों शामिल हैं या नहीं।"),
        ("Permutations और visited state", "चुनो · recurse करो · undo करो", "Permutations में हर step पर unused choice चुनें, आगे recurse करें, फिर choice undo करें। इस undo को backtracking कहते हैं। Mutable path इस्तेमाल करते समय उत्तर में copy रखें, नहीं तो बाद के बदलाव पुराने result को भी बदल सकते हैं। Duplicate values हों तो duplicate permutations रोकने की शर्त जोड़ें।"),
        ("Pruning और complexity", "शर्त टूटते ही शाखा रोकें · correctness बनाए रखें", "Pruning का अर्थ है ऐसी branch रोक देना जो उत्तर तक पहुँच ही नहीं सकती। यह runtime घटा सकती है, मगर pruning condition का proof ज़रूरी है। Worst case फिर भी exponential हो सकता है। Constraints, result count और recursion depth के आधार पर तय करें कि backtracking व्यावहारिक है या नहीं।"),
    ]),
    ("08 · Linked list, stack और queue", "LINEAR STRUCTURES", [
        ("Linked list pointers", "head · current · next · null", "Linked list में index से तेज़ access नहीं मिलता; आप node से node चलते हैं। Reverse करते समय previous, current और next तीन references संभालें। हर iteration में next पहले save करें, फिर link पलटें। Empty list, single node और दो nodes वाले cases से pointer logic जाँचें।"),
        ("Fast और slow pointers", "Cycle detection · middle node · सुरक्षित movement", "Fast और slow pointers अलग गति से चलाकर linked list का middle या cycle खोज सकते हैं। Cycle में fast pointer हर कदम पर slow से दूरी बदलता है और अंततः मिलता है। Null check का क्रम सुरक्षित रखें: fast और fast.next उपलब्ध हों तभी दो कदम बढ़ाएँ।"),
        ("Stack: आखिरी आया, पहले निकला", "括号 matching · undo · monotonic stack", "Stack का नियम है आखिरी आया, पहले निकलेगा। Bracket matching में opening bracket push करें और closing bracket पर सही pair pop करें। Empty stack या गलत प्रकार का bracket मिलना तुरंत failure है। JavaScript array के push और pop इस pattern के लिए सरल विकल्प हैं।"),
        ("Queue और deque", "BFS · FIFO · front हटाने की लागत समझें", "Queue पहले आए item को पहले निकालती है, इसलिए BFS में काम आती है। JavaScript array से बार-बार shift करना बड़े input पर महँगा हो सकता है; head index आगे बढ़ाएँ या उपयुक्त deque structure लें। Queue खाली होने की शर्त और level traversal में size snapshot का अर्थ समझें।"),
    ]),
    ("09 · Trees और heaps", "TREES", [
        ("Tree traversal", "DFS: preorder/inorder/postorder · BFS: level order", "Tree में DFS recursive या explicit stack से और level order queue से किया जा सकता है। Preorder में node पहले, inorder में बीच में, postorder में अंत में process होता है। Binary Search Tree का inorder traversal sorted values देता है, बशर्ते BST property बनी हो।"),
        ("Recursive tree सोच", "हर node का उत्तर उसके बच्चों के उत्तर से बनाएँ", "Tree recursion में पूछें: इस node से क्या जानकारी चाहिए, और left तथा right child से क्या लौटेगा? Height के लिए बच्चों की heights लें और एक जोड़ें। Null node का base result तय करें। यही छोटा contract कई tree समस्याओं को साफ़ बनाता है।"),
        ("BST और boundary cases", "Left < node < right · duplicates का नियम तय करें", "BST validation में केवल parent से तुलना काफी नहीं; हर node को पूरी ancestor range के भीतर होना चाहिए। Lower और upper bounds पास करें। Duplicate values कहाँ जाएँगी, यह implementation के नियम पर निर्भर है। Empty tree और एक node वाले tree का व्यवहार भी लिखें।"),
        ("Heap और priority queue", "Min/max का सबसे अच्छा element जल्दी निकालें", "Heap तब उपयोगी है जब बार-बार सबसे छोटा या बड़ा element चाहिए। JavaScript में built-in priority queue हर वातावरण में नहीं होती, इसलिए interview में छोटा binary heap लागू करना पड़ सकता है। Push और pop के sift-up तथा sift-down steps का अभ्यास करें; सामान्यतः दोनों O(log n) हैं।"),
    ]),
    ("10 · Graphs और traversal", "GRAPHS", [
        ("Graph representation", "Adjacency list · directed/undirected · weighted/unweighted", "Graph में vertices और edges होते हैं। Sparse graph के लिए adjacency list memory बचाती है; matrix में edge lookup सरल पर space O(V²) होता है। हर edge जोड़ते समय तय करें graph directed है या undirected, और weight की जरूरत है या नहीं।"),
        ("BFS और DFS", "Visited set · connected components · shortest unweighted path", "BFS queue से layer by layer चलता है और unweighted graph में shortest edge-count path देता है। DFS stack या recursion से reachability और components खोजता है। Visited mark करने का समय अहम है; node को queue में डालते समय mark करने से duplicate enqueue घटता है।"),
        ("Cycle और topological order", "Directed cycle · indegree · DAG", "Dependency ordering के लिए topological sort तभी संभव है जब graph directed acyclic graph हो। Kahn algorithm में zero-indegree nodes queue में रखें और outgoing edges हटाएँ। Process हुए nodes की संख्या V से कम हो तो cycle है। यह course prerequisites और build tasks जैसे कामों में उपयोगी है।"),
        ("Weighted path की शुरुआत", "Nonnegative weights → Dijkstra · stale heap entries छोड़ें", "Weighted shortest path में algorithm चुनने से पहले weights देखें। Nonnegative weights पर Dijkstra उपयोगी है; हर बार सबसे कम tentative distance वाला node निकालें और पड़ोसियों को relax करें। Heap में पुरानी distance entry आ सकती है, इसलिए pop पर current best से तुलना करके stale entry छोड़ें।"),
    ]),
    ("11 · Dynamic programming", "DP", [
        ("DP कब पहचानें?", "Overlapping subproblems + reusable state", "Dynamic programming तब उपयोगी होती है जब समस्या के subproblems बार-बार आते हैं और उनका उत्तर reuse किया जा सकता है। पहले state को एक वाक्य में परिभाषित करें। फिर recurrence, base case और evaluation order तय करें। केवल recursion दिखने से समस्या DP नहीं बन जाती।"),
        ("Memoization बनाम tabulation", "Top-down cache · bottom-up table", "Memoization recursive solution के साथ computed states cache करती है। Tabulation छोटे states से बड़े states की ओर table भरती है। जिस state की जरूरत ही न पड़े, top-down उसे छोड़ सकता है; bottom-up में iteration order अधिक स्पष्ट हो सकता है। दोनों में state count और प्रति-state काम से complexity निकालें।"),
        ("Grid और one-dimensional DP", "dp[i] किसका उत्तर है? किन states पर निर्भर है?", "Grid paths में dp[row][col] तक पहुँचने के तरीकों की संख्या ऊपर और बाएँ से आ सकती है। शुरुआत, obstacles और boundaries के base cases स्पष्ट करें। यदि हर row केवल पिछली row पर निर्भर हो, memory कम की जा सकती है। Update order बदलने से dependency न टूटे।"),
        ("Knapsack और LIS की दिशा", "एक बार चुनना बनाम कई बार चुनना · constraints पढ़ें", "0/1 knapsack में item एक बार लिया जाता है, इसलिए compressed capacity को नीचे की ओर iterate करें। Unbounded version में दिशा अलग हो सकती है। LIS के O(n log n) तरीके में tails array वास्तविक subsequence नहीं, बल्कि न्यूनतम tail values रखता है। पहले सही variant पहचानें।"),
    ]),
    ("12 · Greedy और advanced patterns", "ADVANCED", [
        ("Greedy कब सही है?", "Local choice के साथ correctness argument चाहिए", "Greedy में हर कदम पर local best choice लेते हैं, लेकिन यह अपने आप global optimum नहीं देता। Exchange argument, cut property या problem का स्पष्ट proof चाहिए। Interval scheduling में finish time के अनुसार जल्दी खत्म होने वाली activity चुनने का कारण समझें।"),
        ("Monotonic stack और deque", "Next greater · window maximum · हर item सीमित बार", "Next greater element के लिए decreasing monotonic stack रखें। छोटा नया element पुराने candidates को resolve कर सकता है। Sliding window maximum के लिए deque से छोटे candidates हटाएँ और बाहर निकल चुके indices निकालें। हर index सीमित बार जुड़ता और हटता है, इसलिए कुल काम linear है।"),
        ("Union-Find", "find · union · path compression · component count", "Disjoint Set Union अलग connected components को track करता है। Find representative देता है, union दो sets मिलाता है। Path compression और union by size साथ रखें। Kruskal MST में edge तभी लें जब endpoints के representatives अलग हों; इससे cycle नहीं बनेगी।"),
        ("Trie और bit basics", "Prefix search · XOR · bitwise operator का domain", "Trie common prefixes साझा करके prefix search और word dictionary में मदद करता है, पर memory खर्च गिनें। Bit manipulation में AND, OR, XOR और shift का अभ्यास करें। JavaScript के bitwise operators 32-bit conversion करते हैं; बड़े integer या अलग constraints में यह सीमा महत्वपूर्ण है।"),
    ]),
    ("13 · Interview problem solving", "INTERVIEWS", [
        ("पहले clarification", "Input range · duplicates · mutation · output contract", "Interview में code लिखने से पहले constraints, duplicates, empty input और output format पर clarification लें। बताएँ कि input mutate होगा या नहीं और कौन-सी assumptions हैं। फिर छोटा उदाहरण चलाएँ। इससे गलत algorithm पर जल्दी code लिखने के बजाय समस्या की सही परिभाषा मिलती है।"),
        ("Approach बोलकर दिखाएँ", "Brute force → bottleneck → pattern → invariant", "अपना brute-force तरीका पहले संक्षेप में बताइए, फिर उसकी complexity और bottleneck पहचानिए। उसके बाद बेहतर pattern प्रस्तावित करें और invariant समझाएँ। Interviewer को आपकी reasoning दिखाई देनी चाहिए। अगर hint मिले, तो नई दिशा को अपने शब्दों में दोहराकर पुष्टि करें।"),
        ("Implementation और tests", "साफ़ नाम · छोटे helpers · boundary tests", "Code लिखते समय variable names से भूमिका स्पष्ट रखें। Loop के बाद empty case, duplicates, smallest input और boundary conditions जाँचें। JavaScript में undefined access, off-by-one और numeric comparator जैसी आम गलतियाँ देखें। पहले चलने वाला सरल solution लिखें, फिर आवश्यकता पर optimize करें।"),
        ("Complexity और trade-off", "किस समय का? किस अतिरिक्त memory का? क्यों?", "अंत में time और space complexity को input variables के संदर्भ में समझाएँ। बताइए कि memory किस structure में रखी है और कौन-सी assumption average-case है। अगर बेहतर asymptotic समाधान नहीं है, तो यह भी साफ़ कहें। ईमानदार trade-off, बिना proof के complexity claim से बेहतर है।"),
    ]),
    ("14 · 30-दिन की अध्ययन योजना", "STUDY PLAN", [
        ("सप्ताह 1: बुनियाद", "JavaScript refresh · Big O · arrays · strings · hashing", "पहले सप्ताह में JavaScript syntax, arrays, strings, Map, Set और Big O पर ध्यान दें। हर दिन एक pattern पढ़ें और दो सवाल करें। गलतियों की छोटी log रखें: समस्या समझने में गलती, boundary bug, या complexity की गलत धारणा। सप्ताह के अंत में बिना notes के दो पुराने सवाल हल करें।"),
        ("सप्ताह 2: pointers और search", "Two pointers · sliding window · prefix sum · binary search", "दूसरे सप्ताह में two pointers, fixed और variable windows, prefix sums और binary search करें। हर pattern के लिए यह भी लिखें कि वह किन शर्तों पर लागू नहीं होता। उदाहरण के लिए negative values window की monotonicity तोड़ सकती हैं। हर दूसरे दिन पुराने सवालों का timed revision करें।"),
        ("सप्ताह 3: structures", "Recursion · linked list · stack · queue · trees · graphs", "तीसरे सप्ताह में recursion, linked lists, stack, queue, trees और graph traversal जोड़ें। एक traversal खुद implement करें और state को कागज पर trace करें। केवल solution देखने के बजाय पहले 20 मिनट प्रयास करें, फिर hint लें, और अंत में code बंद करके दोबारा लिखें।"),
        ("सप्ताह 4: DP और interviews", "DP · greedy · mixed sets · mock interview · revision", "चौथे सप्ताह में DP, greedy और mixed-pattern practice करें। तीन mock interviews रिकॉर्ड या मित्र के साथ करें। हर mock के बाद अपनी communication, edge cases और complexity explanation पर feedback लें। आखिरी दिनों में नए कठिन विषय शुरू करने के बजाय गलत हुए सवालों और core templates को revise करें।"),
    ]),
    ("15 · समापन और आगे का कदम", "NEXT STEPS", [
        ("सवालों की संख्या नहीं, सीख", "Pattern पहचानें · proof समझें · spaced revision करें", "कितने सवाल हल किए, यह उपयोगी metric है लेकिन पूरी कहानी नहीं। क्या आप pattern पहचान सकते हैं? क्या अपना approach समझा सकते हैं? क्या एक सप्ताह बाद सवाल दोबारा हल कर सकते हैं? इन्हीं checks से तैयारी मजबूत होती है। हर गलती को अगली बार के लिए स्पष्ट नियम में बदलें।"),
        ("अपनी DSA sheet बनाएँ", "Topic · pattern · problem · mistake · revisit date", "एक साधारण sheet रखें: topic, pattern, समस्या का नाम, अपनी गलती और अगली revision date। हर सवाल के पूरे code की जगह मुख्य insight लिखें। Revision पर पहले insight छिपाएँ और खुद हल करें। इस तरह आपकी personal sheet random question bank नहीं, सीखने का नक्शा बन जाएगी।"),
        ("अगले अभ्यास की चुनौती", "आज: Two Sum · कल: Longest unique substring", "अभी अभ्यास के लिए दो सवाल चुनें: Two Sum और longest substring without repeating characters। पहले बिना timer के reasoning लिखें, फिर JavaScript में implement करें। Map या sliding window क्यों चुना, यह बताइए। Complexity और empty input भी शामिल करें। उत्तर देखने से पहले कम से कम एक ठोस प्रयास करें।"),
        ("अंतिम checklist", "समझो · मॉडल बनाओ · code करो · test करो · revise करो", "आपका roadmap तैयार है। हर समस्या पर input समझें, सरल model बनाएँ, pattern चुनें, correctness का कारण दें, code और tests लिखें, फिर complexity बताएँ। अटकना सीखने का हिस्सा है; बिना सोचे समाधान याद करना नहीं। नियमित अभ्यास करें, अपनी गलतियों पर लौटें, और JavaScript में DSA को छोटे कदमों से मजबूत बनाएँ।"),
    ]),
]


def font(size: int, bold: bool = False):
    for base in FONT_PATHS:
        path = base
        if bold and base.endswith("segoeui.ttf"):
            path = base.replace("segoeui.ttf", "segoeuib.ttf")
        try:
            return ImageFont.truetype(path, size)
        except OSError:
            continue
    return ImageFont.load_default()


def wrap_text(draw: ImageDraw.ImageDraw, text: str, selected_font, width: int) -> list[str]:
    words = text.split()
    lines: list[str] = []
    current = ""
    for word in words:
        candidate = f"{current} {word}".strip()
        if draw.textbbox((0, 0), candidate, font=selected_font)[2] <= width:
            current = candidate
        else:
            if current:
                lines.append(current)
            current = word
    if current:
        lines.append(current)
    return lines


def make_slide(chapter_no: int, chapter: str, topic: str, beat_no: int,
               title: str, body: str, index: int) -> Image.Image:
    image = Image.new("RGB", (WIDTH, HEIGHT), BG)
    draw = ImageDraw.Draw(image)
    draw.rounded_rectangle((50, 42, 1230, 678), 28, fill=PANEL, outline=(42, 67, 93), width=2)
    draw.text((88, 70), "JAVASCRIPT  ×  DSA ROADMAP", font=font(20, True), fill=CYAN)
    draw.text((88, 110), f"भाग {chapter_no:02d}  ·  {chapter}", font=font(21), fill=MUTED)
    title_font = font(42, True)
    title_lines = wrap_text(draw, title, title_font, 1060)
    title_y = 158
    for line in title_lines[:2]:
        draw.text((88, title_y), line, font=title_font, fill=WHITE)
        title_y += 52
    body_top = max(258, title_y + 15)
    draw.rounded_rectangle((88, body_top, 1192, body_top + 172), 18, fill=(11, 23, 40))
    body_font = font(29)
    body_lines = wrap_text(draw, body, body_font, 1020)
    body_y = body_top + 28
    for line in body_lines[:4]:
        draw.text((116, body_y), line, font=body_font, fill=WHITE)
        body_y += 39

    labels = ["समझें", "पैटर्न", "कोड", "टेस्ट"]
    active = (beat_no - 1) % len(labels)
    for item, label in enumerate(labels):
        x = 112 + item * 268
        color = CYAN if item == active else (89, 113, 140)
        draw.rounded_rectangle((x, 480, x + 224, 531), 14, fill=(21, 43, 62), outline=color, width=2)
        draw.text((x + 25, 490), label, font=font(20, True), fill=color)
    draw.text((112, 558), f"आज का फोकस  /  {topic}", font=font(20, True), fill=GOLD)
    draw.text((112, 606), "समझाएँ → उदाहरण चलाएँ → complexity जाँचें", font=font(19), fill=GREEN)
    draw.line((88, 646, 1192, 646), fill=(42, 67, 93), width=1)
    draw.text((88, 655), "1 HOUR  ·  HINDI  ·  JAVASCRIPT", font=font(14), fill=(133, 157, 184))
    draw.text((1080, 653), f"{index:02d} / 60", font=font(16, True), fill=CYAN)
    return image


def build_slides() -> list[dict[str, object]]:
    FRAMES.mkdir(exist_ok=True)
    outline: list[dict[str, object]] = []
    index = 0
    for chapter_no, (chapter, topic, beats) in enumerate(CHAPTERS, 1):
        for beat_no, (title, body, narration) in enumerate(beats, 1):
            index += 1
            image = make_slide(chapter_no, chapter, topic, beat_no, title, body, index)
            image.save(FRAMES / f"slide_{index:02d}.png")
            outline.append({
                "slide": index,
                "start": f"{index - 1:02d}:00",
                "duration_seconds": 60,
                "chapter": chapter,
                "topic": topic,
                "title": title,
                "on_slide": body,
                "narration_hi": narration,
            })
    if index != 60:
        raise ValueError(f"Expected 60 roadmap scenes, got {index}.")
    OUTLINE_PATH.write_text(json.dumps(outline, ensure_ascii=False, indent=2), encoding="utf-8")
    TRANSCRIPT_PATH.write_text(
        "\n\n".join(f"{row['start']} — {row['title']}\n{row['narration_hi']}" for row in outline),
        encoding="utf-8",
    )
    return outline


async def synthesize(outline: list[dict[str, object]]) -> list[Path]:
    VOICE_DIR.mkdir(exist_ok=True)
    semaphore = asyncio.Semaphore(3)

    async def create_clip(index: int, narration: str) -> Path:
        path = VOICE_DIR / f"voice_{index:02d}.mp3"
        if not path.exists():
            async with semaphore:
                await edge_tts.Communicate(
                    text=narration, voice=VOICE, rate="-5%", volume="+0%"
                ).save(str(path))
        return path

    return await asyncio.gather(*(
        create_clip(index, str(row["narration_hi"]))
        for index, row in enumerate(outline, 1)
    ))


def render(voice_files: list[Path], ffmpeg: str) -> None:
    entries = ["ffconcat version 1.0"]
    for index in range(1, 61):
        entries.extend([f"file 'slide_{index:02d}.png'", "duration 60"])
    entries.append("file 'slide_60.png'")
    concat_path = FRAMES / "motion.ffconcat"
    concat_path.write_text("\n".join(entries) + "\n", encoding="utf-8")

    command = [
        ffmpeg, "-y", "-hide_banner", "-loglevel", "warning", "-safe", "0",
        "-f", "concat", "-i", str(concat_path),
    ]
    for path in voice_files:
        command.extend(["-i", str(path)])
    filters: list[str] = []
    audio_labels: list[str] = []
    for index in range(60):
        filters.append(
            f"[{index + 1}:a]aresample=48000,apad=whole_dur=60,"
            f"atrim=duration=60,asetpts=PTS-STARTPTS[a{index}]"
        )
        audio_labels.append(f"[a{index}]")
    filters.append(f"{''.join(audio_labels)}concat=n=60:v=0:a=1[aout]")
    motion = (
        "zoompan=z='min(zoom+0.00029,1.07)':"
        "x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':"
        "d=240:s=1280x720:fps=4,format=yuv420p"
    )
    command.extend([
        "-filter_complex", ";".join(filters) + ";[0:v]" + motion + "[vout]",
        "-map", "[vout]", "-map", "[aout]",
        "-c:v", "libx264", "-preset", "ultrafast", "-crf", "23", "-r", "4",
        "-c:a", "aac", "-b:a", "96k", "-t", "3600", "-movflags", "+faststart",
        str(OUTPUT),
    ])
    subprocess.run(command, cwd=FRAMES, check=True)


def main() -> None:
    ffmpeg = shutil.which("ffmpeg")
    if not ffmpeg:
        try:
            import imageio_ffmpeg
            ffmpeg = imageio_ffmpeg.get_ffmpeg_exe()
        except (ImportError, AttributeError) as error:
            raise SystemExit("Install video-requirements.txt to provide FFmpeg.") from error
    outline = build_slides()
    clips = asyncio.run(synthesize(outline))
    render(clips, ffmpeg)
    print(f"Created {OUTPUT} (60 scenes, Hindi narration, 01:00:00 target).")


if __name__ == "__main__":
    main()
