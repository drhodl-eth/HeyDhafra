# HeyDhafra

[Open the app](https://heydhafra.com/app/) · [Guide for judges](JUDGES.md) · [Watch the demo (2 min 5 sec)](https://heydhafra.com/demo/) · [Pitch deck](evidence/HeyDhafra.pdf) · [Pilot confirmation](evidence/partnership.md)

**Tatweer Hackathon, Edition 2 · Track 2 Community**

A visitor wants to buy the same gift they brought home from Liwa. They remember dates stuffed with nuts and a leather box. They have no idea who sold it. For a small producer in Al Dhafra, that missing name can cost a repeat order.

HeyDhafra helps visitors find the seller again. Describe a purchase in English or Arabic by text, voice or photo. The guide checks a local directory, explains which details fit and lets you contact the business directly.

## Try it without an account

1. [Open the guide](https://heydhafra.com/app/) and type `I bought a box of dates in Liwa. Can you help me find the seller?`
2. When asked for a detail, reply `Stuffed with nuts, in a custom leather gift box.` Look for **Liwa Dates Factory**. Its listings include both [stuffed dates](https://liwadates.com/product-category/dates/stuffed-dates/) and [leather boxes](https://liwadates.com/product/leather-box/).
3. Bookmark the producer. In **Saved**, choose **Dates stuffed with nuts** and tap **Order again via WhatsApp**. You can inspect the draft without sending it.

<p>
  <img src="evidence/match.png" width="44%" alt="The guide explains why Liwa Dates Factory fits both clues and links to the seller." />
  <img src="evidence/saved.png" width="38%" alt="The saved product includes a WhatsApp enquiry for dates stuffed with nuts." />
</p>

The [video](https://heydhafra.com/demo/) recreates a voice session using the app’s interface and actual guide responses to a simulated purchase. The timing is edited and Fish Audio supplies all three voices. The screenshots show a separate run. The live draft now mentions HeyDhafra so businesses can recognise referrals. A match cannot confirm a past purchase or festival attendance.

[Download the MP4](https://raw.githubusercontent.com/drhodl-eth/HeyDhafra/main/evidence/demo.mp4) · [English captions](evidence/HeyDhafra.en.srt) · Music by Ahjay Stelino, “Driving Ambition” from [Mixkit](https://mixkit.co/free-stock-music/instrument/strings/).

## Changes since Milestone 3

Two people independently tried simulated purchases as returning visitors. **Both reported reaching a producer’s contact page without knowing the seller’s name.** The first named Ghanayem Farm in writing. The second described the suggested seller without naming it.

| Starting clue | What the tester wanted next | What changed |
| --- | --- | --- |
| A partial fig label led to Ghanayem Farm. | Compare similar products and plan a visit. | **Explore Liwa** now compares six items and links to Google Maps. |
| Follow-up questions about a box of dates brought out the nut filling and leather packaging. | Reorder the same gift later. | **Saved** now keeps the product with the seller and opens a WhatsApp draft naming the item. |

[Read the test method, feedback excerpts and retest plan](evidence/visitor-tests.md). These findings describe the earlier prototype. The revised flow awaits a second test.

[Liwa Adventure Tours & Safari](evidence/partnership.md) also joined the free pilot. Ask `Who offers a desert safari in Liwa?` or select **Liwa Adventures** in **Explore Liwa**. **Ask on WhatsApp** opens the operator’s preferred booking channel with questions about availability, price and pickup.

## How far can a clue take you?

Choose **Settings > New conversation** for each example. Earlier notes can still influence the guide. These examples were checked again on 19 December. The wording can vary.

- **A specific label.** “Freeze-Dried Turkey Brown Figs, 25 g” led to Ghanayem Farm. The variety and weight match its listing.
- **Only a colour.** A blue box with no other details gave no seller card. The [early storyboard](storyboard.md) used a fictional box. Colour alone cannot identify a producer in the live directory.
- **A missing product.** A request for a honey seller returned no seller card. There is no honey listing.
- **Two images.** Attach the [sample label](evidence/sample-label.jpg) without typing. The guide read the variety and weight and suggested Ghanayem Farm. For the [unlabelled box](public/dates.jpg), it asked for another clue. Both images are examples.

## Alternatives

**A visitor wants to buy from the same Liwa producer again. A similar gift from another shop would miss the point.**

[Ask Abu Dhabi](https://visitabudhabi.ae/en/plan-your-trip/essential-info/ask-abu-dhabi/) helps visitors plan trips and save favourites. [Google Lens](https://search.google/ways-to-search/lens/) can search from a photo, and [Google Maps](https://support.google.com/maps/answer/7280933) can reopen a saved place. [ChatGPT](https://help.openai.com/en/articles/11128490-shopping-with-chatgpt-search) can find products, save them and show where to buy them. If the visitor knows the seller, [contacting the shop directly](https://liwadates.com/contact-us/) may be quickest.

HeyDhafra connects those steps when the name is missing. A visitor remembers nuts and a leather box. The guide explains why Liwa Dates Factory fits both clues. The visitor can check the listing, save the dates under that business and reopen a WhatsApp draft naming the item. The enquiry goes to the selected local seller only when the visitor sends it.

The pilot covers [two food producers](catalog.js). The guide can suggest a likely seller but cannot verify a past purchase. Liwa Adventures is the only confirmed pilot partner.

## Running the pilot

**The pilot is free for visitors and local businesses.** I cover the operating costs and check listings against each business’s own pages. Visitors contact the seller directly. HeyDhafra takes no commission. As the directory grows, I would ask each business to confirm its contact details and product changes before festival season.

### What usage costs today

The MVP uses one guide model, [Claude Haiku 5.5](https://platform.claude.com/docs/en/models/haiku-5-5/overview). Voice adds transcription and speech synthesis through Fish Audio. Visitors can already browse, compare, save and contact a business without calling either provider.

| Example for 1,000 requests across multiple days, one reply each | Estimated API budget (USD) |
| --- | ---: |
| Text only, assuming 3,000 input and 200 output tokens per request | $0.40 |
| Same model usage plus 10 seconds of speech input and 150 UTF-8 bytes of spoken output per reply | $8.90 |

These examples use [the app’s cost calculations](session.js) and [voice allowances](fish.js), with one synthesis attempt per reply. The voice example includes $1 for transcription and $7.50 reserved for synthesis. Actual bills depend on usage, language, retries and provider rates. Photos and longer conversations can increase input costs.

[Daily limits](worker.js) are $5 for the guide and $2 for voice across the pilot. At both limits the budget is $210 over 30 days, excluding hosting, the domain and time spent checking listings. [Session and IP limits](cloudMeter.js) restrict heavy use. If a budget runs out, visitors can still use **Explore Liwa** and **Saved**.

### What I would test next

Keep basic access free, with a limited allowance for a standard model. Test zero-price models for this tier, subject to availability and quality checks. For harder searches, let visitors choose a more capable model using prepaid credits. Show the maximum charge before each request, price voice separately and let visitors set a spending limit. The MVP has no model selector or paid plans.

Before charging, I would compare both models on the same English and Arabic clues, including cases where the seller is missing. I would measure correct matches, wrong referrals and cost per correct match. A paid option only makes sense if it improves results enough for visitors to choose it. I would test whether credit sales cover provider fees and subsidise free searches before expanding.

Both testers reported reaching a seller’s contact page. To measure local impact, I would ask each participating business for monthly totals of enquiries mentioning HeyDhafra and how many led to a repeat order or booking. Visitors can edit the draft, so some referrals may go uncounted. Sales remain unmeasured.

## AI and privacy

**No account is required. Your chat history, trip journal and saved items live in this browser.** HeyDhafra has no central archive of visitor conversations or staff dashboard for reading them. You can browse the directory, compare products and save favourites without sending a prompt to an AI provider.

### What happens when you ask the guide

| Feature | What leaves the browser |
| --- | --- |
| Text | The server receives up to 10 recent messages, up to six short journal notes, the current note, saved directory IDs and language. It sends this context and the date to Anthropic’s Claude Haiku 5.5, limiting each message to 800 characters and each note to 250. A new chat can draw on earlier notes. |
| Photo | The browser limits the attached image to 1,050 pixels on its longest side and sends a JPEG with the current question. The app keeps neither photo files nor audio clips in chat history. The conversation may still describe it. |
| Voice | With microphone permission, Fish Audio receives audio clips through the server for transcription. Submitted transcripts follow the same path as typed messages. Fish Audio also receives the text of replies you play aloud. |
| External links | Opening WhatsApp passes the destination number and draft to WhatsApp. You choose whether to send it to the business. Map and seller links open external services. |

**What the app stores on the server.** The [usage database](cloudMeter.js) stores counters, timestamps, a signing key and keyed hashes of session IDs and IP addresses for abuse prevention. It stores no chat text, trip notes, saved products, photos or audio. The [session cookie](session.js) lasts 24 hours. The server processes the IP address to enforce limits. These technical records are pseudonymous.

**Your controls.** Delete conversations in **History**, remove notes in **Trip journal** and remove bookmarks in **Saved**. Removing a note leaves the original chat intact. Clear site data to remove all local history on a shared device. Anyone using the same browser profile may otherwise see it.

Local deletion affects this browser. Hosting and AI providers apply their own retention policies. [Anthropic](https://privacy.claude.com/en/articles/7996866-how-long-do-you-store-my-organization-s-data) generally deletes API inputs and outputs within 30 days, subject to exceptions. See [Fish Audio’s privacy policy](https://fish.audio/privacy/) for voice processing.

### AI tools used

Claude interprets clues against the [local directory](catalog.js). [The guide](guide.js) filters the model’s suggested IDs, and [the interface](Discovery.jsx) takes contact links from directory records. Fish Audio handles transcription and speech and supplied the three demo voices. Codex assisted with implementation, testing, documentation and demo production. OpenAI image generation produced the illustrations.

[Guide tests](guide.test.js) check the context sent to Claude. [Usage tests](cloudMeter.test.js) check what the server writes to SQLite. Both run offline with synthetic data.

## Run locally

The live app runs on Cloudflare Workers with a SQLite-backed Durable Object for shared usage limits. The browser converts microphone clips to mono PCM for the hosted version. The local server below uses FFmpeg.

With Node.js 24 and FFmpeg installed, run the following from the repository root.

```sh
npm ci
npm test
npm run build
npm start
```

Open [the local app](http://127.0.0.1:4187/app/). The local server accepts loopback requests only. Without keys, **Browse the directory** opens the catalogue. You can compare, save and prepare enquiries, or [watch the local film](http://127.0.0.1:4187/demo/). Use the [live demo](https://heydhafra.com/app/) to try AI and voice without configuring your own credentials.

[Guide tests](guide.test.js) use scripted provider responses to check how the app handles clarification, result cards, saved IDs and unsupported requests. They run offline without credentials. Live responses can differ from these fixtures.

<details>
<summary>Optional provider configuration and usage limits</summary>

Use only credentials and limits authorised for this project. Configure server environment variables outside version control. Generic keys are ignored. The minimum enabled global daily allowance is 5 US cents for Anthropic or 1 US cent for Fish. Blank values keep a provider off.

- Anthropic: `HEYDHAFRA_ANTHROPIC_API_KEY` and `HEYDHAFRA_ANTHROPIC_DAILY_CENTS` (US cents). Set a separate workspace spend limit in Claude Console. For standard Claude Haiku 5.5 pricing the local ledger reserves 100,000 input tokens and 420 output tokens per turn ($0.01021), then settles from the reported usage. Missing usage leaves the reservation in place. This estimate assumes the standard short-context rate of $0.10 and $0.50 per million tokens respectively. Recheck [pricing](https://platform.claude.com/docs/en/about-claude/pricing) before changing models or rates.
- Fish Audio uses `HEYDHAFRA_FISH_API_KEY` or an explicitly selected private `HEYDHAFRA_FISH_KEY_FILE` containing FISH_AUDIO_API_KEY. Set `HEYDHAFRA_FISH_DAILY_CENTS` in US cents. This local allowance applies only to requests from this application. It charges every synthesis attempt, including fallback, using a local allowance of $50 per million UTF-8 bytes. Transcription is capped at 24 seconds server-side and budgeted at $0.36 per hour, rounded up to whole seconds. Check [Fish Audio pricing](https://fish.audio/app/developers/) when rates change. Legacy count-only configurations use HEYDHAFRA_FISH_DAILY_REQUESTS when the cents setting is absent.

The local SQLite ledger in .usage.sqlite persists across restarts. Keep this file private. It stores usage, timestamps, pseudonymous session and IP digests, and a signing secret. The HttpOnly cookie lasts 24 hours. Each provider reserves its own allowance before each outgoing attempt. A session can consume up to 25% of its daily allowance, an IP up to 50%, rounded down. Days follow Dubai time. All providers together allow 12, 24 and 30 attempts per rolling minute per session, IP and server respectively. Concurrency limits for inbound operations are 1, 2 and 3. Localhost clients share the same loopback IP. Forwarded headers are ignored. Before serving behind a proxy, configure a trusted client address source and HTTPS cookies. Distributed instances must share one atomic ledger.

</details>

## License

[MIT](LICENSE).
