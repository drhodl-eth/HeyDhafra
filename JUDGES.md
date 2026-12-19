# HeyDhafra | From a festival purchase to a repeat enquiry

[Open HeyDhafra](https://heydhafra.com/app/) · [Demo, 2 min 5 sec](https://heydhafra.com/demo/) · [Eight slides](evidence/HeyDhafra.pdf) · [Partner email](evidence/partnership.md)

**Tatweer 2026 · Track 2, Community.** A visitor remembers the gift but has forgotten the shop. Finding the seller again gives a small Liwa producer a chance at a second sale.

## Try the return visit

1. In the [live guide](https://heydhafra.com/app/), enter `I bought a box of dates in Liwa. Can you help me find the seller?` Look for a follow-up question. The first clue fits more than one listing.
2. Reply `Stuffed with nuts, in a custom leather gift box.` Liwa Dates Factory lists [nut fillings](https://liwadates.com/product-category/dates/stuffed-dates/) and [leather boxes](https://liwadates.com/product/leather-box/) separately. The clues suggest a seller. They cannot establish who sold that particular box.
3. Bookmark the result. Open **Saved** and choose **Dates stuffed with nuts**. Reload the page and reopen **Saved**. The seller and the item should still be together. **Order again via WhatsApp** prepares the enquiry. Stop before sending.

<p>
  <img src="evidence/match.png" width="44%" alt="A suggested seller with contact, map and source links." />
  <img src="evidence/saved.png" width="38%" alt="The saved seller and product with an option to prepare a repeat enquiry." />
</p>

**Without AI or a microphone**, tap the compass (**Explore Liwa**), expand **Compare dates & figs**, save an item and open **Saved**. Select **Source** to check the item when one product is saved for that seller.

## What you can verify

| Check | Observed in the hosted app on 19 December |
| --- | --- |
| Attach the [sample label](https://raw.githubusercontent.com/drhodl-eth/HeyDhafra/main/evidence/sample-label.jpg) with **+** and send it without typing. | The guide read Turkey Brown figs and 25 g, then suggested [Ghanayem Farm](https://ghanayem.ae/products/organic-freeze-dried-figs). The test image contains no business name. |
| An [unlabelled box](https://heydhafra.com/dates.jpg) or just the colour blue | The guide asked for another clue without showing a seller card. |
| A request for a honey seller | No seller card. The directory has no honey listing. |
| In Arabic, `اشتريت تموراً محشوة بالمكسرات في علبة جلدية في ليوا. من يبيعها؟` | The guide answered in Arabic and returned the same business ID as in English. |
| `Who offers a desert safari in Liwa?` | The [pilot partner](evidence/partnership.md) appeared with a WhatsApp draft asking about price, pickup and availability. |

These are developer checks with example inputs. Save either image above to try the photo test. Use **Settings > New conversation** between cases. Trip notes and bookmarks may carry over.

**Two people tested the prototype.** [Both testers](evidence/visitor-tests.md) reported reaching a producer’s contact page in a simulated purchase. One requested comparison and maps. The other wanted to reorder a gift. I added those features after the test. The revised flow awaits a retest.

**Live today.** The web app uses real AI calls, local storage and business links. The directory covers six items from two producers, Liwa Adventures, Tel Moreeb and Liwa International Festival. Only Liwa Adventures is a confirmed partner.

**Demo and limits.** The [film](https://heydhafra.com/demo/) ([MP4](evidence/demo.mp4)) uses a simulated purchase, edited timing, synthetic voices and actual guide responses. Images are illustrative. The app cannot confirm a stall, inventory or past purchase. Businesses handle orders and bookings.

## How the data moves

![A clue goes through the Worker to the guide. A checked directory ID returns to the browser. The visitor chooses the item and controls the WhatsApp draft.](evidence/data-flow.svg)

- [Directory](catalog.js) records contain a stable ID, English and Arabic names, a source and applicable contact links. Each product has an ID and two labels.
- [The guide](guide.js) sends Claude Haiku 5.5 the directory, recent context and an optional photo. A structured response carries a decision, text and IDs. Clarifications and unavailable results cannot display seller cards. [Fish Audio](fish.js) handles optional transcription and speech.
- [The browser](main.jsx) stores chats, journal notes and bookmarks locally. For example, `hd.saved` contains `"liwa"` and `hd.products` holds `{"liwa":["nuts"]}`. [The interface](Discovery.jsx) looks up the contact and product wording in the directory. The model does not supply the destination number.
- [The Worker](worker.js) uses a [shared usage ledger](cloudMeter.js) to limit calls. The ledger has no conversation content. [Processing and retention](README.md#ai-and-privacy).

## Where the approach differs

A [shopping or travel search](README.md#alternatives) can find similar gifts. Repeat the first search with “freeze-dried Barhi dates, 25 g” instead of the leather box. The suggestion changes from Liwa Dates Factory to [Ghanayem Farm](https://ghanayem.ae/products/dates). Saving that product links it to the farm for the next enquiry. [Tests cover ambiguous clues and contact routing](guide.test.js).

I check listings and [fund the pilot](README.md#running-the-pilot). The next measure is the share of HeyDhafra enquiries that lead to repeat orders or bookings. Each editable draft mentions HeyDhafra. I would ask businesses for monthly totals, without collecting customer identities. No sales have been measured.

## Run from the repository

Use Node.js 24 and FFmpeg. Run these commands from the repository root.

```sh
npm ci
npm test
npm run build
npm start
```

Open [the local guide](http://127.0.0.1:4187/app/). Without keys, choose **Browse the directory** or open the [local film](http://127.0.0.1:4187/demo/). Automated tests use scripted provider replies and require no credentials. Use the [hosted guide](https://heydhafra.com/app/) for live AI and voice or follow the [local configuration notes](README.md#run-locally).
