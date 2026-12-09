# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users
Wedding guests of Rajat & Nimisha: both families, including older relatives who open a WhatsApp link on an Android phone, and friends flying into Goa. Their jobs: feel personally invited, check the schedule, dress code and directions (often again the night before), and reply by 10 January 2027.

## Product Purpose
The wedding website for Rajat & Nimisha, Goa, Friday 26 and Saturday 27 February 2027 (Dallas Beach Resort, Ashvem, North Goa). Success: every guest replies (yes or no) by the deadline, arrives at the right event in the right clothes, and remembers the invitation.

## Positioning
An invitation that plays like a short film shot in Goa: a slate claps, the camera walks through the palms to a card on the sand, and the schedule arrives as call sheets.

## Operating Context
Shared as a link over WhatsApp. Read mostly on phones, often more than once. Replies go to a Google Sheet through an Apps Script web app (VITE_RSVP_SHEET_URL).

## Capabilities and Constraints
- Vite + vanilla JS + GSAP/ScrollTrigger + Lenis, deployed to GitHub Pages at /nimraj/. Nothing is pushed until the user says so.
- Content lives in src/content.js. Unconfirmed facts stay null/TBC and render as such.
- Open: the couple's story and photos, hotel/stay details, Baraat venue and some times, a contact person and number, the deployed RSVP URL.

## Brand Commitments
Binding client brief: Sosh Media "Visual Direction v2" (Draft 2, Nov 2026).
- Three ingredients only: golden light, cotton paper, the film set.
- Seven colours: Shell #F6F1EA (about 55%), Dune #D9B68E, Palm Night #1E2218, Lagoon #7FA3A3 (monogram/illustration only), Tide #23697C (buttons), Driftwood #7A5A3D (labels), Blush #D9A1A6 (petals, the heart).
- No gold foil or metallic effects anywhere.
- Type: Bodoni Moda (display), Newsreader 300 (body), Courier Prime (scene numbers, times, buttons, labels).
- Nine scenes: slate · palm path to the card on the sand, lifted by hands · the invitation with a countdown "until Take 1" · The Cast · call sheets · Location · RSVP "Confirm your call time" · end credits. Plus an FAQ.
- One loose watercolour motif per screen (hummingbird, tulips, lily, palm frond, jasmine); watercolour RN monogram.
- Motion: rise 24px with blur-to-sharp, a palm shadow drifting on a 10 s loop, crossfades; nothing slides or bounces; easing cubic-bezier(.22,1,.36,1).

## Evidence on Hand
Photographs and watercolours from the direction in public/img/take and public/img/open. The couple's own photos and story are not here yet: never present stand-in photos as the couple.

## Product Principles
- The film is for the first visit; the facts are for the fifth. Schedule, place and reply must be one tap away on a phone.
- Film language in headings and props; plain words on anything a guest taps.
- A guest who can't come must be able to say so.
- Nothing invented: unconfirmed details show as "to be confirmed".

## Accessibility & Inclusion
Older relatives on older Android phones: large tap targets, 12 px minimum labels, AA contrast, reduced-motion and still versions, works on slow connections.
