# TANA Sports Club: website concepts

Two website concepts for **TANA Sports Club**, the padel and pickleball community of **TANA Activewear Sdn Bhd** (2-27-28 M City, Jalan Ampang, Kuala Lumpur). The club has **814 members and 63 games hosted on Reclub**; the label behind it makes women's activewear for the court and the studio.

**Live:** https://23f3000111.github.io/tana-sports-club-concepts/

| | Concept | Folder | Look and motion |
|---|---|---|---|
| A | Grounded | `site-a-grounded/` | Serious style, after **Active-X** and **Unwind**. A members' club: white space, the crest's maroon and gold used finely, one serif family (Newsreader) from headline to text. The hero line is the club's own, "Everything starts from the ground", beside a TANA player crouched on a padel court drawn in gold lines that trace themselves as the page loads. Then three ways in (Active-X's feature cards), the club with its numbers (Unwind), the two sports with court plans drawn to scale and every session, membership plans, the join form, the five TANA sets, reviews, posts from Instagram, questions, and a contact block with the map. One maroon band: the footer. Calm motion. |
| B | Rally | `site-b-rally/` | Fun style, after **Bonanza** and **Scoop**, with **RAIL's header animation**: TANA swing tags, one per set and colourway, slide along a brass rail one after another, trail as they travel and swing into place. Point at a tag to swing it, click to open that set in that colour. Colours from TANA's own range and the courts (Velvet Powder pink, Belgian Blue, Espresso, padel-court blue, ball yellow, the lilac of the purple courts). Fraunces, soft and wonky. Next games as court cards, a scroll-filled statement, Scoop's "pick a flavour" as a game picker, numbers, stacked looks with colour dots, club passes, score-card reviews, colour-tinted moments, a ball-yellow FAQ, contact tiles and a giant TANA wordmark that bounces. Bouncy motion. |

`index.html` at the root is a chooser that links to both.

## The brief, point by point

1. **Professional and clean, white majority, fine maroon and gold.** Both pages are white first. Maroon `#5B1729` (A) and `#6E1930` (B) and gold `#B08A4E` (A) and `#D29A3C` (B) are sampled from the TANA Sports Club crest. A keeps colour to type, fine lines and one maroon footer; B adds the brand's own colourways because the brief asks for the fun one to be colourful and popping.
2. **The functions.**
   - **Chatbot that collects data, MyIndustrialRealtors style**: "Ace". A lead gate first (name, WhatsApp number, optional email, what you're here for, consent, "Prefer WhatsApp? Chat with us directly"), then free text with quick replies, and step-by-step flows that collect what the club needs: find a game by sport and level, join the community, apply for membership, find a size from three measurements, order a TANA set (set, colour, size, then WhatsApp), and partnership enquiries. Every lead, sign-up, application, question and transcript goes to the club desk.
   - **Game sign-up on Reclub**: every "Book" button opens the TANA Sports Club page on Reclub in a new tab, and the next real game (Monday Competitive Padel, Mon 7 Dec, RM45) links to its own Reclub page. "How booking works" explains the Reclub list, the payment QR in the group chat and the house rules.
   - **Community sign-up and membership**: a join form (sport, level, when you play, how you heard, consent) that suggests a first game and hands over to Reclub and WhatsApp; three tiers (Community free, Club Member, Team TANA) with an application form.
   - **Social media**: both Instagram accounts, Reclub and WhatsApp in the footer, the header and the chat; the "From the club" posts open the original Instagram posts.
3. **Serif, well balanced, room to breathe.** A uses Newsreader (optical sizes: a display cut for headlines, a text cut for reading). B uses Fraunces (soft and wonky at display sizes, calm at text sizes). Generous line height, measured line lengths, about 80 to 90 px between sections.
4. **A clear navigation bar with buttons.** Logo left, six links, and on the right a WhatsApp button, "Join the club" and "Book a game". A's bar is fixed white; B's is Scoop's floating pill.
5. **Motion.** A: one load sequence (headline lines rise, the court draws, the player fades in), quiet reveals, smooth scrolling, nothing loops. B: the rail, words that pop, cards that spring and tilt, a game picker that stretches open, colour dots that bounce the photo, a footer wordmark that drops in and squashes when pointed at. Reduced motion turns it all off in both.
6. **Reviews section.** A: Unwind's testimonial grid. B: score cards after Scoop's receipts. Both have a working "Write a review" form; reviews wait on the club desk until approved, then go up.
7. **"Book your game with TANA Sports Club", pickleball and padel, linked to Reclub.** A section of that name in both: A with a padel court and a pickleball court drawn to scale and every session; B as the game picker. Both link to the Reclub club page.

## Also fixed from the website audit (tanaactivewear.com scored 49)

| Audit finding | In both concepts |
|---|---|
| No WhatsApp link | A WhatsApp button in the header, WhatsApp in the chat, contact, footer and every order |
| No call button | `tel:+60148114803` in the footer and the chat |
| No enquiry form | The join form, the membership form, the review form and the chat |
| No directions | Directions open inside the page (Cave by PP Club, The Hood, the TANA office) with Google Maps and Waze hand-offs |
| No reviews | The review section with its form and approval |
| No SSM number | A place for it in the footer ("SSM no. to add") |
| 13.2 s to show the main content, 55.1 MB home page | The first screen downloads about 0.9 MB (A) and 1.2 MB (B): WebP images sized for the screen, lazy-loaded below the fold, self-hosted fonts |
| No meta description | Both pages carry one (the pitch pages are set to noindex) |

## What is real and what to confirm

**Real, from TANA's own material:**
- The crest (cut from the club's Reclub avatar), the club text ("everything starts from the ground", "more women participation, with the support of men"), 814 members, 63 activities, organisers Fee Fazlin (founder) and Yai.
- Session formats, fees, times, venues and house rules from the club's 2026 Reclub listings and Instagram: Monday Competitive Padel (RM45, the next game is live on Reclub), Friday Social Padel (RM60), Sunday Pickleball Nights (RM25), Intermediate Full-Set Padel at The Hood (RM55), the Social Americano, Sunday mornings at Pickle World, the May Social Gathering, the Merdeka Padel Weekend and the Tatler Padel Series day.
- The five TANA sets with their real prices, colours, sizes, stock notes, benefits, fabric and care; TANA's two size charts; delivery fees and times, exchanges, returns and payment methods (tanaactivewear.com).
- Phone +60 14-811 4803, tanaactivewear@gmail.com, support@tanaactivewear.com, the M City address, both Instagram accounts.
- Photos: TANA Activewear's own product shoot and the club's Instagram posts.

**To confirm with the client:**
- **Which sessions run now.** Only Monday Competitive Padel is listed as upcoming on Reclub; the Friday, Sunday and full-set nights are shown as the club's regular formats from its 2026 listings.
- **Membership.** TANA has a free community on Reclub and gives regulars priority today. Club Member (RM39 a month) and Team TANA (RM89 a month) and their perks are proposals.
- **Reviews.** There are no public reviews yet: TANA has no Google Business listing and Reclub has no review feature. The review cards are labelled samples that show the layout; the form collects real ones. Worth asking members in the Reclub group chat for five or six reviews, and setting up a Google Business listing for TANA Activewear.
- **Phone number.** The website footer uses +60 14-811 4803; its contact page shows +60 17-224 4803 as the hotline. The concepts use the first.
- **SSM registration number** for the footer.
- **The chat's name, Ace**, is a suggestion.

## What is not connected yet

- **Sign-ups, applications, reviews and chats live in the visitor's browser** (`localStorage`, keys starting `tana.`). GitHub Pages cannot receive them. To go live, post the same records from `TS.desk.add()` to an inbox, a sheet or a small backend.
- **Bookings stay on Reclub.** The site links to the club page and the next meet; it does not read Reclub's schedule. A live schedule would need Reclub's data or a short weekly update.
- **Orders go to WhatsApp or to tanaactivewear.com**: there is no cart on these pages.

## Run locally

```bash
python -m http.server 8796     # then open http://127.0.0.1:8796/
```

The build and test tools are kept out of the repository. They include a browser test at 1366 x 633 that clicks through both concepts like a visitor (hero fit, Reclub links, the next game, a session card and its neighbours, directions, the rail, the game picker, the look colours, a TANA set with colour, size and WhatsApp order, the size finder, joining, membership, writing a review and approving it on the desk, the FAQ, the chat with a game found, a membership application, a size and a partnership question, reduced motion and phone width): 99 checks, all passing.
