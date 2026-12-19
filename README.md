# HeyDhafra

**[Try HeyDhafra](https://heydhafra.com/app/)** · [70-second demo](https://raw.githubusercontent.com/drhodl-eth/HeyDhafra/main/evidence/demo.mp4) · [Pitch deck](evidence/HeyDhafra.pdf) · [Pilot confirmation](evidence/partnership.md) · [Website](https://heydhafra.com/) · [Tester feedback](#what-two-independent-testers-found) · [Storyboard](storyboard.md)

Tatweer Hackathon Edition 2 · Track 2 Community · Final submission

A visitor gets home from Liwa and wants to buy the same gift again. They remember the dates and the box. They never saved the seller’s name. How can a small producer in Al Dhafra hear from this customer again?

HeyDhafra is a personal AI guide to Al Dhafra. Visitors can type, speak or share a photo. The guide asks for a distinguishing detail when needed, checks a local directory, explains a likely match and links to the producer’s own contact page.

## Changes since Milestone 3

- A tester wanted to compare products. Open **Explore Liwa**, then **Compare dates & figs**. Six choices from two producers show differences in variety, packaging and filling. An ambiguous dates query also offers comparison.
- A tester wanted an easier way to reorder. Save a specific item, reopen **Saved** and choose **Order again via WhatsApp**. The draft asks the seller about that item. Only the visitor can send it.
- A tester asked for help with routes. **Map** opens Google Maps for [Ghanayem](https://ghanayem.ae/pages/contact), [Liwa Dates Factory](https://liwadates.com/contact-us/) and Tel Moreeb. Confirm access with the business before visiting.
- Liwa Adventure Tours & Safari agreed to a [free pilot](evidence/partnership.md). Ask **Who offers a desert safari in Liwa?** and open the operator's card. It uses the booking channel the operator confirmed.

The [walkthrough](evidence/demo.mp4) uses screen captures from a separate demonstration on 19 December. The two testers described below tried the earlier version. No follow-up test of the changes with those testers has taken place yet.

## Try the working prototype

[Open HeyDhafra](https://heydhafra.com/app/) on a phone or in a desktop browser. No installation or account is required.

1. Start with “I bought dates in Liwa. Can you help me find the producer?”
2. When the guide asks for a clue, add “They were freeze-dried Barhi dates in a 25 g pack.”
3. Compare the explanation with the [producer’s listing](https://ghanayem.ae/products/dates). Open **Contact producer** to see how to reach the business. There is no need to submit the form.
4. Save the result, refresh the page and open **Saved** to find it again.

### Reproduce the December 15 checks

Use a new conversation for each row. The following are separate technical checks of the live app. The two independent testers’ accounts appear below. Wording can vary between runs.

| Try this | Observed result |
| --- | --- |
| Ask who sells “Freeze-Dried Turkey Brown Figs, 25 g”. | Ghanayem Farm, with the variety and pack size explained. |
| Start with “I bought a box of dates in Liwa.” Then add “They were stuffed with nuts in a custom leather gift box.” | A clarifying question first, then a Liwa Dates Factory card with a contact link. |
| Describe only a blue box of dates and say you have no more details. | No seller card. The earlier storyboard used fictional packaging. The working directory cannot verify a seller from box colour alone. |
| Ask who sold you honey in Liwa. | No seller card. The directory has no honey listing. |

A photo can also provide clues. Try attaching [the sample box](public/dates.jpg) without naming a seller. The image has no identifying label. A follow-up question is appropriate.

This is a simulated purchase using public information from [Ghanayem Farm](https://ghanayem.ae/) and [Liwa Dates Factory](https://liwadates.com/). Neither seller’s presence at the festival has been confirmed. The test measures whether a visitor can reach the intended business. It does not establish that a repeat sale took place.

## What two independent testers found

**Both testers reported opening a producer’s contact page without starting with a seller’s name.** Two people outside the team independently used the working app. Each received a different simulated purchase scenario and gave written feedback.

| Task | What happened | What mattered to the tester |
| --- | --- | --- |
| Reorder a snack from a fragment of the label | The tester entered “Freeze-Dried Turkey Brown Figs, 25 g”, identified Ghanayem Farm and opened its contact page. | The product description matched the label closely enough for the tester to trust the suggestion. They wanted to compare similar products. |
| Find the seller of a gift from memory | The tester began with a box of dates. Questions about filling and packaging prompted the two details in the scenario, nuts and a custom leather box. The tester opened the suggested seller’s contact page. | The tester valued being asked before the guide suggested a seller. They wanted an easier way to reorder a saved discovery. |

### How to check the evidence

- **Label search.** Compare the first result with [Ghanayem’s 25 g fig listing](https://ghanayem.ae/products/organic-freeze-dried-figs) and [the farm’s contact page](https://ghanayem.ae/pages/contact).
- **Gift search.** A separate technical run returned Liwa Dates Factory. Its [leather gift box](https://liwadates.com/product/leather-box/) and [stuffed dates](https://liwadates.com/product-category/dates/stuffed-dates/) explain the suggestion. The second tester did not report a business name, so the identity of their result remains unconfirmed.

### What the feedback changes

Both testers tried voice, saved a business and reported that a new conversation retained relevant context. Finding a business still leaves a customer with a practical question. Which item should I order again?

In the next test, visitors will choose a product, return later and try to contact the right seller. I will measure correct choices and time to reach the enquiry draft. A link click alone cannot establish an order.

## Alternatives and limits

[Google Lens](https://search.google/ways-to-search/lens/) can search using an image. [Google Maps](https://support.google.com/maps/answer/7280933) lets visitors save places. A visitor who remembers only a filling or a box can also try a general web search. HeyDhafra asks for a distinguishing clue, checks a small Al Dhafra directory and connects the likely match to a saved product and a draft enquiry. It works with English and Arabic input. A match is only as good as the directory. A missing seller or a common product can leave the question unresolved.

## Operating the pilot

I maintain the directory and check products against seller pages. A new operator can confirm a contact route without installing software. The pilot is free to businesses. The app limits estimated provider spend to $5 per day for the guide and $2 for voice, or up to $210 over 30 days at those limits. These are budget settings, not measured costs. Hosting, domain renewal and time spent maintaining listings are separate. Directory browsing and saving still work without AI.

Before expanding, I would ask participating businesses for aggregate counts of relevant enquiries and resulting orders. That would show whether visitors reconnect after a trip. A local tourism sponsor could fund a larger directory if those results justify it. No sponsor or sales figures are claimed.

## How it runs

The live app runs on Cloudflare Workers with a SQLite-backed Durable Object for shared usage limits. The browser converts microphone clips to mono PCM for the hosted version. The local server below uses FFmpeg.

### Run locally

With Node.js 24 and FFmpeg installed, run the following from the repository root.

```sh
npm ci
npm test
npm run build
npm start
```

Open [the local app](http://127.0.0.1:4187/app/). The local server accepts loopback requests only. Without keys you can browse the directory and save businesses. Use the [live demo](https://heydhafra.com/app/) to try AI and voice without configuring your own credentials.

Use only credentials and limits authorised for this project. Configure server environment variables outside version control. Generic keys are ignored. The minimum enabled global daily allowance is 5 US cents for Anthropic or 1 US cent for Fish. Blank values keep a provider off.

- Anthropic: `HEYDHAFRA_ANTHROPIC_API_KEY` and `HEYDHAFRA_ANTHROPIC_DAILY_CENTS` (US cents). Set a separate workspace spend limit in Claude Console. For standard Claude Haiku 5.5 pricing the local ledger reserves 100,000 input tokens and 420 output tokens per turn ($0.01021), then settles from the reported usage. Missing usage leaves the reservation in place. This estimate assumes the standard short-context rate of $0.10 and $0.50 per million tokens respectively. Recheck [pricing](https://platform.claude.com/docs/en/about-claude/pricing) before changing models or rates.
- Fish Audio uses `HEYDHAFRA_FISH_API_KEY` or an explicitly selected private `HEYDHAFRA_FISH_KEY_FILE` containing FISH_AUDIO_API_KEY. Set `HEYDHAFRA_FISH_DAILY_CENTS` in US cents. This local allowance applies only to requests from this application. It charges every synthesis attempt, including fallback, at the conservative list rate of $50 per million UTF-8 bytes. Transcription is capped at 24 seconds server-side and charged at $0.36 per hour, rounded up to whole seconds. Check [Fish Audio pricing](https://fish.audio/app/developers/) when rates change. Legacy count-only configurations use HEYDHAFRA_FISH_DAILY_REQUESTS when the cents setting is absent.

The local SQLite ledger in .usage.sqlite persists across restarts. Keep this file private. It stores usage, timestamps, pseudonymous session and IP digests, and a signing secret. The HttpOnly cookie lasts 24 hours. Each provider reserves its own allowance before each outgoing attempt. A session can consume up to 25% of its daily allowance, an IP up to 50%, rounded down. Days follow Dubai time. All providers together allow 12, 24 and 30 attempts per rolling minute per session, IP and server respectively. Concurrency limits for inbound operations are 1, 2 and 3. Localhost clients share the same loopback IP. Forwarded headers are ignored. Before serving behind a proxy, configure a trusted client address source and HTTPS cookies. Distributed instances must share one atomic ledger.

The directory in [catalog.js](catalog.js) links to two producers and two visitor resources. The purchase scenario is simulated using public listings. Images are AI illustrations. No seller participation, partnership or package colour is implied.

Chat history, saves and trip notes stay in this browser. Up to six short notes, the current note, recent messages, saved IDs and the current resized photo are sent to Anthropic. A day in the journal means the day the visitor shared the detail. Remove notes from Trip journal or delete their source conversations. Fish Audio transcribes microphone clips, then synthesizes replies with Sarah in English and Noura in Arabic. The live session alternates between listening and speaking. Use the microphone for dictation, or the speaker on a reply to play it. Microphone capture requires permission and a secure browser context such as localhost or HTTPS. Photos are omitted from saved history.

## Tools

Codex assisted with implementation and tests. OpenAI image generation produced the illustrations. Claude Haiku 5.5 interprets text and photo clues using the directory in [catalog.js](catalog.js). [The guide](guide.js) only returns known directory IDs for cards. The app gets contact links from those records. Fish Audio handles speech recognition and synthesis.

[Guide tests](guide.test.js) use scripted provider responses to check how the app handles clarification, result cards, saved IDs and unsupported requests. They run offline without credentials. Use the live scenarios above to evaluate the model’s actual recommendations.

Explore Al Dhafra. Stay connected with HeyDhafra.

## License

MIT. See [LICENSE](LICENSE).
