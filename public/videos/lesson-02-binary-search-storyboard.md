# Lesson 02 — Binary Search: Har baar aadha search

**Format:** Hinglish story lesson · 6–7 minutes · 16:9  
**Audience:** DSA beginners who have finished Lesson 01  
**Visual language:** warm classroom, simple array tiles, one highlighted range, JavaScript code on screen  
**Learning goal:** recognize when binary search applies, preserve the search-range invariant, and implement an inclusive-bound search safely.

## Scene 1 — The shelf (0:00–0:35)

**Visual:** Aarav stands in front of a shelf of numbered books, arranged from 2 to 26. Bittoo asks for book 18. Aarav begins at the left and checks every book; Bittoo points out that the numbers are already sorted.

**Narration:**  
Bittoo ko shelf par number 18 ki book chahiye. Aarav ek-ek book check karna shuru karta hai. Par shelf sorted hai: 2, 4, 7, 10, 15, 18, 22, 26. Kya hum har book check kiye bina answer dhoondh sakte hain? Haan. Sorted order humein har comparison ke baad aadhi possibilities hataane deta hai. Isi idea ka naam hai Binary Search.

**On-screen text:** `Sorted data → compare middle → discard half`

## Scene 2 — The one rule (0:35–1:20)

**Visual:** The eight numbers appear in tiles. Brackets mark the current candidate range. The middle is highlighted. A stamp appears: “Sorted hona zaroori hai.”

**Narration:**  
Binary Search tab use hota hai jab candidates kisi order mein hon, ya answer ko yes/no test se check karne par result monotonic ho. Aaj sorted array par target dhoondhte hain. Har step mein ek range rakhenge jisme answer ho sakta hai. Middle check karenge. Target chhota hua to right half hatao; bada hua to left half hatao. Range ko kabhi answer ke bina chhota nahi karna.

**On-screen text:** `Invariant: if target exists, it is inside [left, right]`

## Scene 3 — Walk the example (1:20–2:35)

**Visual:** Array `[2, 4, 7, 10, 15, 18, 22, 26]`, target `18`. Each comparison dims the discarded half.

**Narration:**  
Left zero, right seven. Middle index three; value ten. Ten, eighteen se chhota hai, aur array sorted hai. Isliye index three aur uske left ke sab values bhi chhote honge. Unhe hatao; left banega four. Ab middle index five hai, value eighteen. Target mil gaya—index five. Sirf do comparisons lage. Agar 26 values hoti, to bhi lagbhag paanch checks mein answer mil sakta tha.

**On-screen trace:**

| Step | left | mid | right | value | decision |
|---|---:|---:|---:|---:|---|
| 1 | 0 | 3 | 7 | 10 | `10 < 18`, move left to 4 |
| 2 | 4 | 5 | 7 | 18 | found at index 5 |

## Scene 4 — JavaScript implementation (2:35–4:00)

**Visual:** Code appears line by line. The active line follows the narration. After each update, the range brackets animate inward.

```js
function binarySearch(nums, target) {
  let left = 0;
  let right = nums.length - 1;

  while (left <= right) {
    const mid = left + Math.floor((right - left) / 2);

    if (nums[mid] === target) return mid;
    if (nums[mid] < target) left = mid + 1;
    else right = mid - 1;
  }

  return -1;
}
```

**Narration:**  
Hum inclusive range use kar rahe hain: left aur right dono possible candidates hain. Isliye loop tab tak chalega jab tak left, right se bada nahi ho jaata. Mid nikaalne ke liye left plus half the remaining distance use ki. Equal mila to index return. Middle chhota hai to left, mid plus one. Warna right, mid minus one. Agar range khatam ho gayi, target nahi hai—minus one.

**On-screen text:** `Inclusive bounds: [left, right]` · `Always move past mid`

## Scene 5 — Three bugs to avoid (4:00–4:55)

**Visual:** Three quick split screens: unsorted books, pointers stuck on `mid`, and a range that accidentally skips one tile.

**Narration:**  
Teen common mistakes. Pehla: unsorted array par binary search lagana—comparison humein half discard karne ki permission nahi deta. Doosra: left ko mid ya right ko mid set karna; loop atak sakta hai. Inclusive bounds mein mid plus one ya mid minus one karo. Teesra: loop condition aur bounds mix karna. Agar `left <= right` use karte ho, initial right last index hota hai. Ek convention chuno aur poore function mein wahi rakho.

## Scene 6 — Complexity and recognition (4:55–5:45)

**Visual:** A large search range halves repeatedly: 16 → 8 → 4 → 2 → 1. A small complexity card appears.

**Narration:**  
Har comparison ke baad range aadhi ho jaati hai. Isliye time complexity O of log n hai, aur iterative version extra space O of one use karta hai. Problem mein “sorted”, “first position”, “minimum feasible value”, ya “largest valid capacity” jaise clues dekho. Kabhi array sorted nahi hota, lekin answer space par feasibility monotonic hoti hai. Wahan bhi binary search on answer kaam kar sakta hai.

**On-screen text:** `Time: O(log n)` · `Extra space: O(1)`

## Scene 7 — Try it (5:45–6:20)

**Visual:** New array `[1, 3, 5, 7, 9, 11, 13]`; target `8`. Pause timer for three seconds, then show the answer.

**Narration:**  
Ab tumhari baari. Sorted array hai 1, 3, 5, 7, 9, 11, 13. Target 8 dhoondo. Answer index nahi milega, kyunki 8 present nahi hai. Function ko minus one return karna chahiye. Ab isi function ko editor mein run karo, phir target 9 try karo. Ek absent target aur ek present target test karna boundary bugs pakadne ka simple tareeka hai.

**End card:** `Next: first occurrence in a sorted array` · `Open the JavaScript practice editor`

## Production notes

- Keep the array and `[left, right]` bracket visible during the whole walkthrough.
- Dim discarded values instead of removing them, so the halving logic stays clear.
- Show the full JavaScript function in the practice segment; reveal it in sync with narration.
- Use a Hindi/Hinglish narrator. Preserve code terms such as `left`, `right`, `mid`, and “invariant” in English.
- Add captions for every spoken line and keep the on-screen copy short.
- Suggested poster title: **BINARY SEARCH** / **Har baar aadha search**.
