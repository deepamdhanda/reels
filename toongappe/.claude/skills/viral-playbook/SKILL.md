---
name: viral-playbook
description: How this page's reels must be written and paced, learned from 5 viral reels in the niche. Use whenever writing a reel script, hook, beat sheet or caption for this folder.
---

# Viral playbook: Toongappe

## What the 5 reels have in common (5-8 bullets)

- **In Medias Res Cold Opens (0.0s instant punch):** None of the viral reels waste a single frame on title screens, channel logos, or greetings. They drop the viewer directly into a life-threatening crisis or screaming conflict (e.g., a giant python crushing a passenger bus, or a rich bully grabbing an old man by the collar).
- **High-Contrast Archetypes (Underdog vs. Tyrant/Monster):** Clear moral polarity that children and families understand instantly: arrogant rich guy vs. poor elder; terrifying predator (giant snake/witch) vs. protector savior (soldier/lion-deity).
- **Surreal Spectacle or Moral Consequence:** The premise leans heavily into impossible fantasy or extreme moral dilemmas ("Can delicious food steal a human's lifespan?", "Giant python coils over a moving bus").
- **Fast Problem-to-Intervention Arc:** The villain or threat dominates for exactly 4–8 seconds before an unstoppable protector arrives to restore justice.
- **The "Guilt-Trip" Subverted 4th-Wall CTA:** Viral hits here end with an emotional, high-empathy direct address where a beloved character cries or holds a button, saying nobody appreciated or subscribed to them despite doing good.
- **Vocal Urgency & Expressive Soundscapes:** Voiceover delivery is dramatic, theatrical, and loud, backed by immediate risers, monster hisses, or brass impact sound effects right at second 0.

## Hook formulas (4-6, each with a fill-in template and a ready Hinglish example for this niche)

### 1. The Impossible Consequence Hook
- **Template:** `Kya kabhi [ordinary happy thing] kisi [innocent person] ki [fatal/extreme consequence] chheen sakta hai? 😱`
- **Hinglish Example:** "Kya kabhi ek meetha mango kisi masoom bachhe ki bolne ki taaqat chheen sakta hai? 😱"

### 2. The Mid-Confrontation Screamer Hook
- **Template:** `[Arrogant dialogue from villain yelling at helpless character] + [Instant physical action]!`
- **Hinglish Example:** "Tu rokega mujhe is ped ko kaatne se? Chal hat buddhe! 😡"

### 3. The Surreal Highway Danger Hook
- **Template:** `[Everyday peaceful journey] ke beech achanak [colossal mythological creature/disaster] ne hamla bol diya!`
- **Hinglish Example:** "Pahadi raste par school bus jaa rahi thi, tabhi chat par 50 foot ka naagraj aakar baith gaya!"

### 4. The Sudden Village Crisis Hook
- **Template:** `[Village/Town] me achanak [essential survival resource] gayab ho jata hai, aur sabhi [victims] cheekhne lagte hain!`
- **Hinglish Example:** "Gaon ka sara paani ek hi raat me patthar ban gaya, aur pyaase janwar cheekhne lage!"

### 5. The Moral Pride Shatter Hook
- **Template:** `[Possession/Arrogance] ka ghamand ek hi jhatke me chaknachoor! 😱`
- **Hinglish Example:** "Jadui shaktiyon ka ghamand is shaitani raakshas ko ek pal me bhaari pad gaya! 😱"

## Structure (a timed beat sheet, 0-3 s, 3-10 s, ... to the end)

Total target duration: **22 to 30 seconds** (optimal completion rate for Remotion loops).

| Timestamp | Story Beat | Visual & Audio Action | Remotion Implementation |
|---|---|---|---|
| **0:00 – 0:03** | **Visual Shock Hook** | Monster coiled on bus / Bully shoving elder / Spooky mask sudden jump. High drama dialogue starts instantly. | Scale spring bounce on subject (`spring(frame, fps, {damping: 12})`), camera shake on hit, bold text pop. |
| **0:03 – 0:08** | **Escalation & Victim's Plea** | Victim cries or screams for help. Villain sneers or monster attacks closer. | Fast zoom-in cut (1.2x scale), high-frequency tension riser audio, red/dark vignette flicker. |
| **0:08 – 0:14** | **Hero Entry / Counter-Punch** | The savior appears (soldier, divine hero, smart kid). Threat challenged directly. | Whip pan / slide transition. Hero asset enters with sub-bass drop (`sound_impact.mp3`). |
| **0:14 – 0:19** | **The Beatdown / Resolution** | Threat is eliminated: Snake sliced/ripped apart, bully handcuffed, or mystery solved. | Flash white overlay (2 frames opacity 0.8), fast particle effect, heroic brass swell. |
| **0:19 – 0:25** | **The Emotional 4th-Wall CTA** | Camera cuts to tearful elder, wounded hero, or lion holding subscribe sign asking why viewers didn't like/subscribe. | Slow dolly zoom, sad violin or emotional flute, high-contrast subtitle at screen center. |

## Pacing and visuals (cuts, motion, on-screen text, colour, captions)

- **Cuts per 10 seconds:** 4 to 6 cuts (scene change or camera punch every 1.6 – 2.2 seconds). Static camera holds longer than 2.5s kill retention.
- **Motion & Dynamics:** Every Remotion frame must have active interpolation: subtle 2D layer parallax, Ken Burns zoom (`interpolate(frame, [0, 60], [1, 1.12])`), or jitter shakes during roar/impact scenes.
- **Color Grading:**
  - *Threat scenes:* High-contrast shadows, muted blues/desaturated backgrounds with hyper-saturated red/yellow highlights (red bus, giant yellow python, military camouflage).
  - *Hero scenes:* Warm golden aura rim lighting (`box-shadow` or drop-shadow filters) around the savior.
- **On-Screen Text & Subtitles:**
  - Font: Ultra-bold rounded sans-serif (e.g., Montserrat Black, Poppins ExtraBold, or Baloo 2).
  - Layout: Centered lower-third (y: 75% to 80%), 1–3 words per frame max.
  - Color palette: Bright yellow (`#FFE600`) or lime cyan with a thick 4px black stroke (`text-shadow` or CSS `-webkit-text-stroke`) and soft drop shadow.
  - Animation: Spring pop on emphasized emotion words ("CHAKNACHOOR", "AZGAR", "SHER", "BACHAO").

## Voice, music and length

- **Voiceover Style:**
  - High-energy Indian theatrical storyteller voice.
  - Delivery must match Hindi folklore drama: booming low pitch for villains, frantic rapid pace during danger, and a soft, trembling, melancholic tone for the closing CTA.
- **Audio Mix:**
  - *Layer 1 (Dialogue/VO):* Normalized to -1 dB, aggressive compression so words never get buried.
  - *Layer 2 (Foley/SFX):* Heavy punches, monster roars, siren drops, screeching brakes aligned to exact Remotion frame numbers.
  - *Layer 3 (BGM):* Cinematic Indian cinematic suspense percussion transitioning into emotional shehnai/violin at the final 5 seconds (-18 dB under dialogue).
- **Target Runtime:** 23–28 seconds. Never exceed 32 seconds for animated kids' shorts.

## Endings and CTAs that worked

Standard "Subscribe for more videos" fails. The two patterns generating 1M+ views are:

1. **The Sympathy Character Guilt-Trip (Direct 4th Wall):**
   - *Visual:* Tearful close-up of the victim or elderly character looking straight into the lens.
   - *Line:* "Itna sab kuch ho gaya, par aapne abhi tak Toongappe ko subscribe nahi kiya? Ek like toh banta hai na? 🥺"
2. **The Hero Trophy Reward:**
   - *Visual:* The savior (lion, superhero child, warrior) carries an oversized, gleaming 3D Golden YouTube Subscribe button while walking down the road.
   - *Line:* "Itne bahadur sher ne sabki jaan bachai, par kya aapne channel ko subscribe kiya?"

## Caption and hashtag pattern

- **Line 1 (Hook Title + Shock Emoji):** One short dramatic question or click-worthy statement in Hindi/Hinglish (e.g., `जंगल में शेर ने बचाई मासूमों की जान! 😱` or `लालच का ऐसा अंजाम कभी नहीं देखा होगा! 🐍`).
- **Line 2 (Call to Action / Link to Full Story):** `Subscribe to @toongappe for daily magical stories! ❤️`
- **Line 3 (Category Tags):** 5 to 7 high-traffic short tags combining moral niche and broad kids reach.
- **Standard Tag Block:**
  ```text
  #toongappe #hindikahaniya #moralstories #shorts #junglestory #animatedstories #chudailepisode #kahani
  ```

## 10 reel ideas in this style (each: title + its hook line)

1. **Title:** School Bus Par Bhoot Ka Hamla
   - **Hook Line:** "Pahadi mod par bacchon ki school bus ruki, aur achanak chhat se ulti latki chudail jhaankne lagi! 😱"
2. **Title:** Lalchi Halwai Ka Bhaari Nuksan
   - **Hook Line:** "Is dukandar ne mithaai me zehar mila diya, par agle hi pal uske sath jo hua..."
3. **Title:** Chhote Sonu Ne Bachaya Sher Ka Baccha
   - **Hook Line:** "Gusse me pagal shikari bandook taan chuka tha, tabhi 7 saal ka Sonu beech me kood pada!"
4. **Title:** Jadui Matka Aur Garib Kisaan
   - **Hook Line:** "Kisaan ne jaise hi kuan khoda, andar se nikla aag ugalta hua vishaal daanav!"
5. **Title:** Naag Mani Ka Ghamand Chaknachoor
   - **Hook Line:** "Mani chura kar chor bhaag hi raha tha ki 100 saanpo ne rasta gher liya!"
6. **Title:** Jungle Me Bhalu Ki Bus Driver Giri
   - **Hook Line:** "Driver behosh ho gaya aur khai ki taraf badhti bus ka steering ek bhalu ne thaam liya!"
7. **Title:** Boodhe Baba Ka Asli Roop
   - **Hook Line:** "Ghamandi ladke ne bhikhari par gadi chadhani chahi, par buddhe ke haath lagte hi car hawa me ud gayi!"
8. **Title:** Raat Ke 12 Baje Chhat Par Kaun Tha?
   - **Hook Line:** "Ghar ki chhat se ajeeb paanv ki aawaz aayi, aur jab Rohan ne upar dekha toh hosh udd gaye!"
9. **Title:** Sone Ka Anda Dene Wali Chidiya Ka Badla
   - **Hook Line:** "Lalchi zamindar ne chidiya ka ghosla toda, par subah uthte hi uske saare khet koyla ban gaye!"
10. **Title:** Hanuman Ji Ke Bhakt Par Shaitani Hamla
    - **Hook Line:** "Shaitan ne mandir me ghuskar ghanti bajai, tabhi achanak vishalkay gada aasman se barsi!"

## Do not

- **Do NOT use slow narrative exposition:** Never open with "Ek baar ki baat hai ek gaon me..." — retention drops below 30% by second 2. Start at the disaster point.
- **Do NOT show static talking heads without motion:** Never leave 2D animated mouths flapping in a locked frame; always apply continuous zoom, background drift, or camera tremor.
- **Do NOT write quiet or apologetic endings:** Never fade to black silently. The transition into the CTA must hit high emotional intensity.
- **Do NOT clutter with small multi-line paragraphs:** Subtitles must never show more than 4 words at a time on screen.
- **Do NOT mix low-energy acoustic elevator music:** Always use dramatic cinematic strings, tribal war drums, or high-octane folklore percussion.

## The reference reels

- [Reel 1: @ssoftoons_hindi (42K views)](https://www.instagram.com/reel/Dd8yFzYGAUM/) — Copy: The bizarre high-stakes rhetorical mystery hook ("Can tasty food rob your entire lifespan?").
- [Reel 2: @ssoftoons_hindi (9.5K views)](https://www.instagram.com/reel/DeJ4vgmgvTG/) — Copy: Escalating an everyday domestic shortage into an urgent village-wide community crisis.
- [Reel 3: @AI FUNDAAZ (1.6M views)](https://www.youtube.com/shorts/zGG3DGE35dU) — Copy: The mid-shove street confrontation cold open and the tearful elderly 4th-wall subscribe plea.
- [Reel 4: @Mythic Realms (1.5M views)](https://www.youtube.com/shorts/Ju2xgFCJ_7A) — Copy: Hyper-surreal spectacle opener (giant python wrapping a passenger bus) and the heroic savior holding a physical gold 3D subscribe plate.
- [Reel 5: @Ayodhya Rawat (321K views)](https://www.youtube.com/shorts/Vk2cFDZRm8U) — Copy: Instant jump-scare atmospheric dread using swaying creepy mask imagery with eerie audio stingers.