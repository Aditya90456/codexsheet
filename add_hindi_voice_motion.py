"""Add a Hindi female voice track and slow camera motion to the DSA story MP4.

Install video-requirements.txt plus edge-tts, then run this file. It uses the
Microsoft Edge Hindi neural voice service (hi-IN-SwaraNeural). One narrated
beat is aligned to each one-minute slide, with the remaining time left as a
deliberate learner pause. FFmpeg renders a gentle Ken Burns zoom/pan at 4 fps.
"""

from __future__ import annotations

import asyncio
import json
import os
import shutil
import subprocess
from pathlib import Path

import edge_tts

ROOT = Path(__file__).resolve().parent
OUTLINE = ROOT / "advanced_dsa_story_outline.json"
CLIPS = ROOT / "advanced_dsa_voice_hi"
INPUT = ROOT / "advanced_dsa_story_1hr.mp4"
OUTPUT = ROOT / "advanced_dsa_story_1hr_hi_female_motion.mp4"
VOICE = "hi-IN-SwaraNeural"

# Aarav and Bittu's Hindi narration follows the same order as the 60 slide beats.
# Algorithm names remain familiar to learners; explanations and story are Hindi.
NARRATION_HI = [
    "आधी रात को Aarav और Bittu की रूट सेवा अचानक धीमी पड़ जाती है। तीन सवाल हैं: सबसे छोटा रास्ता, बदलता ट्रैफिक और बंद पुल। सुबह होने से पहले सुरक्षित रास्ते लौटाने हैं। घबराने के बजाय वे input और सीमाएँ लिखते हैं। क्या एक साझा graph model तीनों को समझा सकता है? पहले vertices और edges पहचानिए।",
    "हर चौराहा vertex है, हर सड़क edge है और सफ़र का समय उसका weight। पुल बंद होने पर edge हटती है। Bittu सलाह देता है कि algorithm चुनने से पहले output, constraints और negative weights की संभावना लिखें।",
    "दो लाख चौराहों पर हर जोड़ी जाँचना बहुत महँगा होगा। इसलिए Aarav vertices और edges की संख्या, graph की density और memory budget देखता है। बड़े input पर O of V squared स्वीकार करने से पहले सीमा जाँचें।",
    "आज हर optimization के साथ invariant, correctness का कारण और complexity बतानी है। Bittu कहता है: केवल तेज़ code पर्याप्त नहीं, यह भी साबित होना चाहिए कि कोई सुरक्षित रास्ता गलती से छूटा नहीं।",
    "यह कहानी बारह हिस्सों में आगे बढ़ेगी: shortest paths, SCC, spanning tree, flow, DP, range queries, strings और amortized analysis। Aarav incident सँभालेगा और Bittu data pipeline। हर चरण में algorithm को workload से मिलाइए।",
    "सड़क के सभी travel times nonnegative हैं, इसलिए Dijkstra उपयुक्त है। हर बार सबसे छोटी tentative दूरी वाले vertex को चुनें। यही greedy कदम सही रहता है क्योंकि किसी आगे के रास्ते से दूरी घट नहीं सकती।",
    "Adjacency list और min-heap के साथ improved distance को heap में डालें। पुरानी entry बाद में निकले तो उसे stale समझकर छोड़ दें। Aarav बताता है कि duplicate entries सही हैं, बशर्ते pop के समय दूरी जाँची जाए।",
    "Binary heap वाला Dijkstra लगभग O of V plus E times log V में चलता है और graph storage O of V plus E है। Sparse road network के लिए यह ठीक बैठता है। Dense graph हो तो representation फिर जाँचें।",
    "Bittu को rebate वाली सड़क मिलती है जिसका weight negative है। अब Dijkstra की settlement दलील टूटती है। Bellman–Ford edges को बार-बार relax करके negative edge सँभालता है और reachable negative cycle भी पहचानता है।",
    "Weights अगर सब एक जैसे हों तो BFS, शून्य या एक हों तो 0–1 BFS, nonnegative हों तो Dijkstra और negative हों तो Bellman–Ford सोचें। Aarav weight-domain को API contract में दर्ज करता है।",
    "Control room को छोटे hub graph में हर district से हर district की दूरी चाहिए। Floyd–Warshall हर intermediate vertex k की अनुमति देकर दूरी सुधारता है। इसकी लागत O of V cubed time और O of V squared memory है।",
    "Floyd–Warshall में k वाला loop बाहर रखें। हर k के बाद invariant यह है कि अब तक देखे गए intermediate vertices का उपयोग करके सर्वोत्तम दूरी मिल चुकी है। Bittu loop बदलने से पहले इसी अर्थ को समझता है।",
    "Graph sparse हो, negative edges हों और negative cycle न हो, तो Johnson उपयोगी है। Bellman–Ford potentials निकालता है, edges को reweight करता है और फिर हर source से Dijkstra चलाता है। यहाँ density निर्णायक है।",
    "सिर्फ दूरी नहीं, पूरा रास्ता भी लौटाना है। हर successful relaxation पर predecessor या next-hop update करें। Aarav अंत में route के edges जोड़कर देखता है कि उनका कुल weight reported distance से मेल खाता है।",
    "Unreachable pair की दूरी infinity रहती है। Negative cycle से प्रभावित pair की shortest path परिभाषित नहीं होती। Bittu disconnected graph, बराबर रास्ते और negative cycle के अलग-अलग उदाहरण बनाकर परिणाम जाँचता है।",
    "Directed roads में u से v पहुँचना, v से u लौटने की गारंटी नहीं देता। Strongly connected component में हर vertex से हर दूसरे vertex तक रास्ता होता है। Aarav map के एक-तरफ़ा districts पहचानता है।",
    "Kosaraju में पहले DFS finishing order लें, फिर graph उलटकर reverse finish order में DFS करें। Bittu पूछता है कि उलटा graph पुराने रास्ते की दिशा बदलकर components को अलग कैसे दिखाता है।",
    "Tarjan एक DFS में discovery index, low-link और stack से SCC निकालता है। समय O of V plus E है। Aarav low-link को गलती से हर visited neighbor का index नहीं मानता; edge के प्रकार पर ध्यान देना ज़रूरी है।",
    "हर SCC को एक node में contract करने पर condensation graph बनता है, और वह DAG होता है। अब Bittu देख सकता है कि rescue depot से कौन-से one-way regions तक पहुँचा जा सकता है।",
    "लंबी chain पर recursive DFS stack overflow कर सकती है। Iterative DFS लें और tree edges तथा back edges के नियम साफ़ रखें। Aarav दो लाख vertices वाली chain से implementation की गहराई जाँचता है।",
    "Shelters को न्यूनतम कुल लागत में जोड़ने के लिए spanning tree चाहिए। Tree हर vertex को जोड़ता है, cycle नहीं रखता और इसमें V minus one edges होते हैं। यह pairwise shortest route से अलग लक्ष्य है।",
    "Kruskal edges को बढ़ते weight में रखता है और तभी जोड़ता है जब endpoints अलग DSU components में हों। Aarav बताता है कि cycle बनाने वाली edge हटाने से सस्ता connecting tree पाने का रास्ता बचता है।",
    "DSU में path compression और union by size इस्तेमाल करें। Operations का amortized खर्च लगभग inverse Ackermann alpha of V है। Bittu parent pointers और component sizes को हर union के बाद trace करता है।",
    "Prim एक tree को बढ़ाते हुए सबसे सस्ती crossing edge चुनता है। Heap वाला Prim adjacency-list graph के लिए अच्छा हो सकता है। अब graph dense है, इसलिए Aarav दोनों तरीकों की practical लागत देखता है।",
    "Minimum spanning tree कुल connection cost घटाता है, लेकिन उसके रास्ते हर जोड़ी के shortest नहीं होते। Bittu चेतावनी देता है कि MST को route planner में डालना गलत सवाल का सही उत्तर होगा।",
    "हर सड़क की capacity तय करती है कि उस पर कितना rescue traffic गुजर सकता है। बीच के vertex पर आने और जाने वाला flow बराबर होना चाहिए। Aarav blocked bridge को capacity bottleneck बनाकर दिखाता है।",
    "Residual graph में forward edge बची हुई capacity बताती है और reverse edge पहले भेजे flow को वापस लेकर दूसरी दिशा में भेजने की अनुमति देती है। Bittu rerouting path का उदाहरण बनाकर इस ज़रूरी विचार को समझता है।",
    "Dinic में BFS level graph बनाता है, फिर DFS उसी graph में blocking flow भेजता है। Sink तक residual path न बचे तो प्रक्रिया रुकती है। Aarav मध्यम आकार के rescue network पर इसे चुनता है।",
    "Maximum flow का मान minimum cut की capacity के बराबर होता है। समाप्ति पर residual graph में source से reachable vertices cut दिखाते हैं। यह केवल उत्तर नहीं, algorithm की स्वतंत्र जाँच का प्रमाण भी है।",
    "सिर्फ flow value नहीं, किन edges पर कितना flow गया और कौन-सा cut सीमित कर रहा है, यह भी लौटाएँ। Bittu operations टीम को ऐसा certificate देता है जिसे वे स्वयं verify कर सकें।",
    "सीमित fuel और supplies बाँटने के लिए Aarav state साफ़ परिभाषित करता है: i सामान देखने के बाद fuel f पर सबसे अच्छा value। सही state DP की नींव है; अस्पष्ट state से गलत reuse होता है।",
    "0/1 knapsack में हर item केवल एक बार लिया जा सकता है। इसलिए capacity को नीचे की ओर update करें। Bittu एक item वाले छोटे उदाहरण से दिखाता है कि ऊपर की ओर loop उसी item को कई बार गिन सकता है।",
    "जब अगली row सिर्फ पिछली row पर निर्भर हो, DP को एक dimension तक घटा सकते हैं। इससे memory O of nW से O of W हो जाती है। Aarav space बचाते समय update order सुरक्षित रखता है।",
    "Dispatcher को चुनी गई supplies की सूची चाहिए, सिर्फ सर्वोत्तम value नहीं। Choices store करें या सुरक्षित तरीके से DP दोबारा चलाकर path निकालें। Bittu समाधान पुनर्निर्माण को output requirement का हिस्सा मानता है।",
    "O of nW pseudo-polynomial है: W की संख्यात्मक value छोटी हो तभी यह चलेगा। Capacity अगर एक अरब है तो यह व्यावहारिक नहीं। Aarav constraints पढ़े बिना DP चुनने से बचता है।",
    "Live dashboard में delay बदलता है और अलग-अलग interval का total चाहिए। Static prefix sum updates पर महँगा पड़ता है। Bittu पहले operation pattern पहचानता है: point update और range query दोनों बार-बार होंगे।",
    "Fenwick tree point add और prefix sum को O of log n में करता है। Lowbit बताता है कि अगला index कितनी दूर जाना है। Aarav one-based indexing का नियम लिखकर off-by-one गलती रोकता है।",
    "जब summary minimum और उसकी गिनती जैसी custom हो, segment tree उपयोगी है। हर parent अपने children की जानकारी जोड़ता है। Bittu merge operation की correctness और query की दिशा दोनों जाँचता है।",
    "Lazy propagation में range update को node पर लंबित रखते हैं और नीचे उतरते समय बच्चों तक पहुँचाते हैं। Aarav दो overlapping range additions करके फिर छोटा subrange query करता है।",
    "Segment tree summary को monoid की तरह सोचें: merge associative हो और identity value हो। Matrix product जैसे noncommutative operation में क्रम भी ज़रूरी है। Bittu left-to-right merge बनाए रखता है।",
    "हर reading के बाद अगली बड़ी congestion value ढूँढनी है। Monotonic stack इसे linear समय में करता है क्योंकि हर element एक बार push और एक बार pop होता है। Aarav इसी aggregate argument को गिनता है।",
    "Sliding window maximum के लिए deque में उम्मीदवारों को घटते क्रम में रखें और पुराने index निकालें। Bittu heap से तुलना करता है: heap में stale entries संभालने की अतिरिक्त जरूरत पड़ सकती है।",
    "Minimum fleet size खोजने के लिए answer पर binary search कर सकते हैं, यदि feasibility monotone हो। Aarav पहले ऐसा checker बनाता है जो बताए कि दी गई fleet deadline पूरी कर सकती है या नहीं।",
    "Parametric search में optimization को बार-बार yes/no सवाल में बदलते हैं। अधिक vehicles मिलने पर feasible उत्तर infeasible नहीं होना चाहिए। Bittu इसी monotonicity को प्रमाणित करके binary search सुरक्षित करता है।",
    "Loop लिखने से पहले तय करें कि lo infeasible है और hi feasible, या उल्टा। फिर midpoint overflow से बचाएँ और boundary test करें। Aarav अपने interval का अर्थ हर iteration में बनाए रखता है।",
    "Dispatcher को सड़क के नाम और command prefixes जल्दी खोजने हैं। Trie common prefixes साझा करता है। Aarav memory भी गिनता है, क्योंकि हर character के लिए dense child array बहुत बड़ा हो सकता है।",
    "Aho–Corasick एक ही text में कई patterns खोजता है। Trie के failure links prefix टूटने पर सही अगली जगह बताते हैं। Bittu हजारों alert phrases को radio logs की एक scan में खोजता है।",
    "KMP prefix function बताता है कि pattern का कितना हिस्सा text के suffix से फिर मिल सकता है। इसलिए text पीछे नहीं लौटता। Aarav repeated-prefix उदाहरण से fallback को step by step trace करता है।",
    "Rolling hash तेज़ है, पर collision की संभावना रहती है। Exact correctness चाहिए तो match को verify करें या KMP चुनें। Aarav alert detection के लिए deterministic उत्तर पसंद करता है।",
    "Alphabet बड़ा हो तो हर trie node पर सभी संभावित children रखना बेकार memory ले सकता है। Sparse map या compressed edges लें। Bittu allocation से पहले node count और प्रति-node खर्च का अनुमान लगाता है।",
    "Average case guarantee नहीं होता। Aarav attacker द्वारा नियंत्रित input और repeated updates का stress trace चलाता है। पहले तय करें कि worst case किसके हाथ में है, फिर data structure पर भरोसा करें।",
    "कुल काम जोड़कर operations की संख्या से भाग दें। Stack में हर item एक बार push और pop होता है, इसलिए पूरी sequence linear है। Bittu एक महँगे operation को अलग देखकर घबराता नहीं।",
    "Potential method पहले के सस्ते काम को भविष्य के खर्च के लिए जमा मानती है। Dynamic array resize में कभी copy महँगी है, लेकिन inserts के बीच जमा credit उसे चुका देता है। Aarav amortized लागत समझाता है।",
    "Hash table का expected O of one hashing और load factor की assumptions पर निर्भर है। Collisions बहुत हों तो operation linear हो सकता है। Bittu untrusted input पर randomized hashing और resize threshold पर विचार करता है।",
    "Big O दिशा बताता है, लेकिन allocation, cache locality और constants भी असर डालते हैं। Aarav समान workload में adjacency list और object-heavy edge records को profile करता है। माप के बिना optimization तय न करें।",
    "सुबह होने तक route लौट आया। Shortest path लागत बताता है, SCC mutual reachability, और MST कम कुल connection लागत। Aarav हर request के लिए सही graph सवाल चुनता है।",
    "Flow capacity का, DP choices का और range tree updates व queries का model है। Bittu हर algorithm को एक विशिष्ट operation pattern से जोड़ता है, केवल नाम याद नहीं करता।",
    "किसी भी समाधान से पहले assumptions, invariant, termination, complexity और failure cases बताइए। Aarav patch स्वीकारने से पहले Bittu से optimization की correctness समझाने को कहता है।",
    "हर incident पर लौटें: input size, density, weight domain, update frequency, memory और output requirement देखें। सही algorithm वही है जो इन सीमाओं में सही भी हो और समय पर चले भी।",
    "सूरज निकल आया। अगली बार Aarav और Bittu की तरह पहले model बनाएँ, invariant साबित करें, adversarial cases चलाएँ और फिर implementation मापें। अब अपनी पसंद का एक algorithm चुनकर उसका proof खुद लिखिए।",
]


async def synthesize(voice_dir: Path) -> list[Path]:
    outline = json.loads(OUTLINE.read_text(encoding="utf-8"))
    if len(outline) != 60 or len(NARRATION_HI) != 60:
        raise ValueError("Expected exactly 60 slide beats and 60 Hindi narration passages.")
    voice_dir.mkdir(exist_ok=True)
    sem = asyncio.Semaphore(3)

    async def one(i: int, text: str) -> Path:
        path = voice_dir / f"voice_{i:02d}.mp3"
        async with sem:
            await edge_tts.Communicate(text=text, voice=VOICE, rate="-8%", volume="+0%").save(str(path))
        return path

    return await asyncio.gather(*(one(i, t) for i, t in enumerate(NARRATION_HI, 1)))


def render(voice_files: list[Path], ffmpeg: str) -> None:
    frames_dir = ROOT / "advanced_dsa_frames"
    motion_list = frames_dir / "motion.ffconcat"
    entries = ["ffconcat version 1.0"]
    for i in range(1, 61):
        entries += [f"file 'slide_{i:02d}.png'", "duration 60"]
    motion_list.write_text("\n".join(entries) + "\n", encoding="utf-8")

    # Each 1-minute slide gets its own voice clip and a quiet reflection pause.
    # Audio filters pad each speech clip to exactly one minute, preserving the
    # original 60-minute lesson timing without rushing the Hindi narration.
    cmd = [ffmpeg, "-y", "-hide_banner", "-loglevel", "warning", "-safe", "0", "-f", "concat",
           "-i", str(motion_list)]
    for path in voice_files:
        cmd += ["-i", str(path)]
    filters = []
    labels = []
    for i in range(60):
        filters.append(f"[{i+1}:a]aresample=48000,apad=whole_dur=60,atrim=duration=60,asetpts=PTS-STARTPTS[a{i}]")
        labels.append(f"[a{i}]")
    filters.append(f"{''.join(labels)}concat=n=60:v=0:a=1[aout]")
    # Gentle Ken Burns motion: 4fps, 240 frames per slide, 60 slides total.
    motion = "zoompan=z='min(zoom+0.00029,1.07)':x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':d=240:s=1280x720:fps=4,format=yuv420p"
    cmd += ["-filter_complex", ";".join(filters) + ";[0:v]" + motion + "[vout]",
            "-map", "[vout]", "-map", "[aout]", "-c:v", "libx264", "-preset", "ultrafast",
            "-crf", "23", "-r", "4", "-c:a", "aac", "-b:a", "96k", "-t", "3600",
            "-movflags", "+faststart", str(OUTPUT)]
    subprocess.run(cmd, cwd=frames_dir, check=True)


def main():
    ffmpeg = shutil.which("ffmpeg")
    if not ffmpeg:
        try:
            import imageio_ffmpeg
            ffmpeg = imageio_ffmpeg.get_ffmpeg_exe()
        except (ImportError, AttributeError):
            raise SystemExit("FFmpeg not found. Install video-requirements.txt first.")
    clips = asyncio.run(synthesize(CLIPS))
    render(clips, ffmpeg)
    print(f"Created {OUTPUT} with Hindi female narration ({VOICE}) and animated slides.")


if __name__ == "__main__":
    main()
