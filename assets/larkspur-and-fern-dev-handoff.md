# Dev handoff: Larkspur & Fern

You are the developer (or AI coding assistant) making changes to the Larkspur & Fern website. Codestroller sent three realistic customers and an AI shopping agent through the live site in real browsers. This prompt says who the site is for, what got in their way, what to change and how to check it worked. It comes with 2 wireframes of better pages: Home, and Weddings & Events.

## Ground rules

- Keep the site's own design: its colours, fonts, components and tone. Take the wireframes' layout, order of sections and words, not their exact styling.
- Never invent business facts (prices, hours, addresses, names, quotes, reviews). Anything in [SQUARE BRACKETS] is a fact the site doesn't give yet: leave a clearly marked TODO for the owner.
- Work in the priority order below, one fix per change (or pull request), and explain each change in plain words.
- Keep it accessible: real <button> and <a href> elements, a visible label on every form field, tap targets at least 44px, body text at least 16px, visible focus outlines.
- Check every change at desktop width (1280px) and on a phone (390px wide), with no sideways scrolling.
- Start by reading the codebase and mapping each wireframe to the template that renders it. Say which files you will change before changing them.

## Who the site is for

1. Elena, couple planning a wedding (most valuable customer: serve her first)
   - Came to: find out roughly what wedding flowers cost, and how to start working with the shop.
   - Why she matters most: a wedding is the biggest order a florist takes, and a happy couple brings referrals for years.
   - How it went: grade D in 10 steps. No prices, ranges or examples anywhere; the only next step was a general contact form with no reply time.
2. Derek, last-minute anniversary buyer
   - Came to: find a bouquet he can have delivered today, and check same-day delivery is possible.
   - How it went: grade D in 10 steps. The 1pm cutoff was only in a collapsed FAQ on the delivery page; checkout showed the Seasonal Market Bouquet, not the Peony Garden he added, and the cart still read (0).
3. Maya, new neighbourhood resident
   - Came to: learn the shop's story and where it is before visiting.
   - How it went: grade A in 3 steps. Hours were only on the Contact page.
4. An AI agent shopping for someone (1 of 3 tasks finished)
   - Stuck: finding the Peony Garden's price and the same-day cutoff ("Shop now" led to a missing page; the cutoff sits in collapsed text). Stalled at step 10.
   - Stuck: ordering the Peony Garden for today (the cart held the $55 Seasonal Market Bouquet instead). Stalled at step 5.

## Fixes, in priority order

### Fix 1: Make the cart hold the bouquet that was chosen, and count it
- Priority: fix first, it stops customers from ordering.
- Derek and the AI agent both added the Peony Garden; the cart and checkout showed the Seasonal Market Bouquet, and the cart counter stayed at (0).
- Wireframe: Home ("Cart (1)" in the menu).
- Fixed when: adding any bouquet puts that bouquet, size and date in the cart, the counter goes up by one, and checkout shows the same item.

### Fix 2: Point "Shop now" and the 3 "#" links somewhere real
- The home page's "Shop now" on the Peony Garden led to a page that doesn't exist; 3 links point to "#" (S6).
- Fixed when: every link on the home and shop pages opens a real page.

### Fix 3: Give a starting price for wedding flowers, and a wedding enquiry form with a reply time
- Elena found no prices, ranges or examples, and only "email us" or a general contact form.
- Wireframe: Weddings & Events.
- Fixed when: the Weddings & Events page shows "Weddings typically start from $[SHOP'S PRICE]" near the top, and its form asks for date, venue, colours, guest count, budget, email and inspiration, shows a confirmation, and says when a designer replies.

### Fix 4: Show the 1pm same-day cutoff where people choose
- Derek found it only in a collapsed FAQ on the delivery page; the agent couldn't open it at all.
- Wireframe: Home ("Order by 1pm for same-day delivery, Mon–Sat" in the hero, and the delivery strip).
- Fixed when: the cutoff, the $15 delivery fee and the delivery area are visible, not collapsed, on the home page and every bouquet page.

### Fix 5: Put prices up front, and today's hours and directions on the home page
- Derek met "Sold out" and "Call to order" on 2 of 4 bouquets; Maya found hours only on Contact.
- Wireframe: Home ("Order for today" cards with prices, the info bar, "Come say hello").

### Fix 6: Quick wins from the measurements
- Darken the 5 faint text elements (S1). Label the 3 icon links and the icon buttons with no name (S2, agent check). Enlarge the small tap targets (S3, S4). Load the 2 head scripts without blocking the page (S5).
- Publish the shop's details and bouquet prices as structured data (schema.org Florist and Product), so assistants can read them.

## Wireframes

### Home
Purpose: a fast, trustworthy snapshot of the shop's story, location and hours, with prices and the same-day cutoff where people choose.
Sections, top to bottom:
1. Info bar: today's hours, 41 Hollis Street, (718) 555-0147
2. Menu: Shop, Weddings & Events, About, Contact, Cart (1)
3. Hero: "Ashby Heights' neighbourhood florist since 2014", the same-day cutoff, buttons "Shop bouquets" and "Plan a wedding"
4. "Order for today": Seasonal Market Bouquet from $55, Peony Garden from $85, Sympathy Lilies (call to order), each with "Add to cart"
5. Delivery strip: same-day before 1pm Mon–Sat; $15 delivery to Ashby Heights, Millbrook, Riverside Park, Old Town; or pick up in the shop
6. Story and "Come say hello" with hours and "Get directions"
7. Footer: visit, call or email, hours
Serves: Maya (hours and directions) and Derek (prices, cutoff, a cart that counts).

### Weddings & Events
Purpose: help a couple gauge rough cost and next steps without waiting on an email reply.
Sections, top to bottom:
1. Hero: "Wedding flowers that tell your story", "Weddings typically start from $[SHOP'S PRICE]", buttons "Tell us about your wedding" and "Call (718) 555-0147"
2. What we design: bouquets, boutonnieres, ceremony arches, centrepieces; corporate events too
3. "Tell us about your wedding" form: wedding date, venue, colours, guest count, budget, email, inspiration; "Send enquiry"; "A designer replies within [NUMBER] days."
Serves: Elena.
To fill in by the owner: [SHOP'S PRICE], [NUMBER] of days to reply.

## Acceptance checks

- [ ] Elena can see a starting wedding price and send a wedding enquiry in 3 steps or fewer from the home page, on desktop and on a phone (today she doesn't get a price).
- [ ] Derek can order the Peony Garden for delivery today in 5 steps or fewer, and the cart and checkout show the Peony Garden (today it takes 10 steps and the wrong bouquet).
- [ ] Maya can still learn the story, address and hours in 3 steps or fewer; the hours are on the home page.
- [ ] The 1pm cutoff is visible without opening anything, at 1280×800 and 390×844.
- [ ] An AI assistant reading only the page's accessibility tree can find the Peony Garden's price and the cutoff, and add it to the cart.
- [ ] Every button and link has a name; no link points to "#"; text passes the colour contrast minimum.
- [ ] Every [BRACKETED] placeholder is filled with a real fact from the owner or left as a visible TODO, never made up.

## When you're done

List what you changed for each fix and anything you left as a TODO for the owner. The owner can then run a new Codestroll to confirm the customers get through.
