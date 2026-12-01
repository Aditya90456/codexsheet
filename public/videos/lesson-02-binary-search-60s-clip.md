# Lesson 02 clip — Binary Search in 60 seconds

**Format:** 60-second Hinglish voice-over · 9:16 or 16:9 · kinetic array animation

## Voice-over and shot list

**0:00–0:07 — Hook**  
**Visual:** An unsorted row of books flips into sorted order. Highlight `2, 4, 7, 10, 15, 18, 22, 26`; target badge: `18`.  
**Narration:** “Sorted array mein target dhoondhna hai? Har element check mat karo. Beech se shuru karo.”

**0:07–0:20 — Halve the range**  
**Visual:** Highlight middle value `10`; dim `2, 4, 7, 10`. Move `left` to index 4; highlight `18`.  
**Narration:** “Middle ten hai, target eighteen. Sorted order ke kaaran left side ke saare numbers chhote hain—poora half hata do. Ab middle eighteen hai. Target mil gaya!”

**0:20–0:43 — Code**  
**Visual:** Reveal the loop in three beats; highlight the active line and animate the bounds.

```js
let left = 0, right = nums.length - 1;
while (left <= right) {
  const mid = left + Math.floor((right - left) / 2);
  if (nums[mid] === target) return mid;
  if (nums[mid] < target) left = mid + 1;
  else right = mid - 1;
}
return -1;
```

**Narration:** “Range ko left aur right se track karo. Chhota mila to left, mid plus one. Bada mila to right, mid minus one. Range khatam—target nahi mila, return minus one.”

**0:43–0:53 — Big idea**  
**Visual:** `32 → 16 → 8 → 4 → 2 → 1`; complexity card.  
**Narration:** “Har step mein search aadha hota hai: time O of log n. Lekin yaad rakho—array sorted hona chahiye.”

**0:53–1:00 — CTA**  
**Visual:** Target `8` in `[1, 3, 5, 7, 9, 11, 13]`; show `-1`, then course editor button.  
**Narration:** “Ab target eight try karo. Answer? Minus one. Open the editor and try it yourself.”

## Render notes

- Keep the narration conversational and quick; leave a short pause after the hook and before the answer.
- Keep all code identifiers in English and caption every spoken line.
- Use a friendly Hinglish narrator, clean green-and-cream palette, no background music under code explanation.
- End card: **Binary Search · Try it in the JavaScript editor**.
