# HeyDhafra

[Open the app](https://heydhafra.com/app/) · [Watch the demo (70 seconds)](https://raw.githubusercontent.com/drhodl-eth/HeyDhafra/main/evidence/demo.mp4) · [Pitch deck](evidence/HeyDhafra.pdf) · [Pilot confirmation](evidence/partnership.md)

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

The screenshots and video come from a demo on 19 December. The purchase is fictional. A product match cannot establish who sold the box or whether the producer attended the festival.

## Changes since Milestone 3

Two people tested the earlier version independently, each playing a returning visitor. Both reached a producer’s contact page, tried voice, saved a business and reported that the guide remembered details in a new chat.

| What the visitor tried | What I changed after their feedback |
| --- | --- |
| The first tester entered “Freeze-Dried Turkey Brown Figs, 25 g” from a label. They found [Ghanayem Farm](https://ghanayem.ae/products/organic-freeze-dried-figs) and wanted to compare similar products and plan a visit. | **Explore Liwa** now lets visitors compare six products from two producers. **Map** opens Google Maps for the farm, Liwa Dates Factory and Tel Moreeb. Visitors should check access with the producer. |
| The second tester started with a box of dates. Follow-up questions brought out the filling and packaging. They wanted to reorder a saved item more easily. | Visitors can now save individual products under each business and reopen a WhatsApp draft with the item already named. |

The second tester did not name the seller in their feedback. The Liwa Dates Factory result above comes from a separate run. Neither tester has tried the revised flow yet.

[Liwa Adventure Tours & Safari](evidence/partnership.md) also joined the free pilot. Ask `Who offers a desert safari in Liwa?` or select **Liwa Adventures** in **Explore Liwa**. **Ask on WhatsApp** opens the operator’s preferred booking channel with questions about availability, price and pickup.

## How far can a clue take you?

Try each example in a new conversation. These are results from checks on 15 December. The wording can vary.

- **A specific label.** “Freeze-Dried Turkey Brown Figs, 25 g” led to Ghanayem Farm. The variety and weight match its listing.
- **Only a colour.** A blue box with no other details gave no seller card. The [early storyboard](storyboard.md) used a fictional box. Colour alone cannot identify a producer in the live directory.
- **A missing product.** A request for a honey seller returned no match. There is no honey listing.
- **A photo.** Try [this unlabelled box](public/dates.jpg). The guide should ask for another clue.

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

Both testers reached a seller’s contact page. To measure local impact, I would ask participating businesses for aggregate counts of HeyDhafra enquiries that led to repeat orders or bookings. Sales remain unmeasured.

## AI and data

Codex assisted with development and testing. OpenAI image generation produced the illustrations. Claude Haiku 5.5 interprets clues. [The guide](guide.js) filters returned IDs against the directory, and [the interface](Discovery.jsx) gets contact links from those records. Fish Audio handles transcription and speech.

Chat history, saves and trip notes stay in this browser. Up to six short notes, the current note, recent messages, saved IDs and the current resized photo are sent to Anthropic. A day in the journal means the day the visitor shared the detail. Remove notes from Trip journal or delete their source conversations. Fish Audio transcribes microphone clips, then synthesizes replies with Sarah in English and Noura in Arabic. The live session alternates between listening and speaking. Use the microphone for dictation, or the speaker on a reply to play it. Microphone capture requires permission and a secure browser context such as localhost or HTTPS. Photos are omitted from saved history.

## Run locally

The live app runs on Cloudflare Workers with a SQLite-backed Durable Object for shared usage limits. The browser converts microphone clips to mono PCM for the hosted version. The local server below uses FFmpeg.

With Node.js 24 and FFmpeg installed, run the following from the repository root.

```sh
npm ci
npm test
npm run build
npm start
```

Open [the local app](http://127.0.0.1:4187/app/). The local server accepts loopback requests only. Without keys you can browse the directory and save businesses. Use the [live demo](https://heydhafra.com/app/) to try AI and voice without configuring your own credentials.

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
