# Anni Clothing Store

Use this file as the project handoff. Read it before making changes and update it when you complete work, verify a result, or record a decision.

## Current stack

- Frontend in `frontend/` uses React 19, JavaScript (JSX), and CSS. Vite builds and serves it locally, and Oxlint checks the code.
- Backend in `backend/` uses Python, Django, and Django REST Framework. Simple JWT provides API token authentication.
- Django currently uses SQLite through `backend/config/settings.py`.

## Decisions

| Date | Status | Decision or recommendation |
| --- | --- | --- |
| 2026-12-03 | Accepted | Use PostgreSQL for the production store. SQLite allows only one writer per database file at a time. The current Django configuration still uses SQLite. PostgreSQL setup and migration are pending. |
| 2026-12-03 | Accepted | Use GoDaddy for hosting, with a one-month term and low upfront cost. The plan purchase is pending confirmation of the checkout term and price. |
| 2026-12-03 | Recommended | Start with GoDaddy Self-Managed Linux VPS with 1 vCPU and 2 GB RAM for a budget launch. The 2 vCPU and 4 GB RAM plan offers more headroom for traffic spikes. Target about 1,000 visitors per day and verify peak traffic with a load test. Use Razorpay Standard Checkout and consider Shiprocket for shipping. |

## Work history

| Date | Work | Result |
| --- | --- | --- |
| Before this log | Initial repository commit `6efa34b` | Created the Anni Clothing Store project. |
| 2026-12-03 | Reviewed the frontend manifest and backend configuration | Identified the current stack and documented it above. |
| 2026-12-03 | Reviewed SQLite for high-traffic use | Recorded the production database recommendation above. Django still uses SQLite. |
| 2026-12-03 | Created `AGENTS.md` | Added a shared record for project decisions, work, and changes. An existing local change to `frontend/package-lock.json` was present before this file was added. |
| 2026-12-03 | Confirmed the production database and reviewed hosting | Recorded PostgreSQL, first-month server sizing, and payment and shipping recommendations. |
| 2026-12-03 | Confirmed GoDaddy preference and checked India pricing | Verified the public VPS plans and their three-year promotional terms. A one-month checkout total remains unverified. |

| 2026-12-03 | Implemented the storefront and catalog admin | Added campaign imagery, search and filters, size selection, local cart and wishlist, customer sessions, and staff product management. Vite build, Oxlint, Django checks, and three integration tests passed. |
| 2026-12-03 | Applied Anni Clothing branding and expanded customer pages | Used the supplied logo, added Motion-enhanced sign-in, registration and account screens, saved profile updates via Django sessions, and added staff-managed Men, Women, Boys and Girls collections with a combined Kids view. See `HOODUI.md` for setup and pending checkout and production work. |

| 2026-12-03 | Made customer sign-in visible in the header | Added a labeled Sign in button on desktop and mobile. It becomes My account after sign-in. Frontend build and lint passed. |

| 2026-12-03 | Updated header colors | Changed the Sign in button to cobalt and the After Hours banner to deep navy. Frontend build passed. |

| 2026-12-03 | Refined the header account button | Made Sign in more compact and switched to a theme-aware outline. |

| 2026-12-03 | Tightened the mobile layout | Reduced banner height and spacing around header actions, hero buttons, filters, collection cards, and account controls. |

| 2026-12-03 | Expanded the Anni demo catalog | Added one illustrated sample per collection and enabled quick price editing in the product list. Documented staff access to product and customer management. |

| 2026-12-03 | Expanded the storefront and customer sign-in | Added New Arrivals, an editorial lookbook, shopping help, a top theme toggle, and full bag and favourites pages. Added locally encoded campaign videos with pause controls and reduced-motion stills. Customer sessions now require a single-use email OTP after the password. See `HOODUI.md` for SMTP setup. |

| 2026-12-03 | Updated the homepage fashion video | Replaced the hero's photo animation with a trimmed Kolkata street-fashion clip featuring a woman and man in traditional clothing. Added a matching poster and recorded the footage credit in `HOODUI.md`. |

| 2026-12-03 | Switched the hero to hoodies and T-shirts | Edited two free-for-commercial-use PikWizard motion clips into one silent hero loop. Added a matching poster and credited both sources in `HOODUI.md`. |

| 2026-12-03 | Made the hero video product-focused | Added a labeled hoodie and T-shirt shot using catalog images, a matching still, and direct shop links for both categories. |

| 2026-12-03 | Extended the hero campaign | Added licensed group hoodie footage and a product shot with ANNI branding on both garments. |

| 2026-12-03 | Added kidswear footage and tracked garment branding | The longer hero campaign includes boys and girls in casual clothing and ANNI lettering composited onto the models' garments. Source credits are in `HOODUI.md`. |

| 2026-12-03 | Removed logos and product cards from the homepage campaign | Replaced the branded print overlay and closing product still with a logo-free edit; the selected local ending shows Indian children in T-shirts in a studio. Other footage features hoodies, T-shirts, and sweatshirts. The original hero assets remain unchanged. Updated `frontend/src/App.jsx`, added `frontend/scripts/render_campaign.py` and campaign media, and documented the local-footage limitation in `HOODUI.md`. `ANNI-PRINT-REDESIGN.diff` records the changes for rollback. |

| 2026-12-03 | Reverted the Kolkata walking scene from the lookbook | Restored the original still-based loop in `frontend/public/anni-lookbook-loop.mp4` and removed the temporary renderer and rollback copy at the user's request. Updated `HOODUI.md`; no street-walking couple remains in the lookbook video. |

| 2026-12-04 | Updated the homepage streetwear video | Replaced the closing studio scene with a South Asian girl running in a yellow hoodie. Added a T-shirt walking shot in an Indian lane and a South Asian man in a hoodie on a sidewalk. Updated the renderer and footage credits. |

| 2026-12-04 | Revised the homepage video cast | Removed the mixed-cast group scenes and used individual streetwear and kidswear shots. Added a licensed clip of an Indian girl reading in a green T-shirt. |

| 2026-12-04 | Updated the lookbook with walking footage | Replaced the still-based lookbook loop at its existing URL with side-by-side walking clips and composited dark-red ANNI wordmarks onto the featured garments. |

| 2026-12-04 | Changed the lookbook to a single scene | Replaced the split screen with an animated sequence of an Indian couple walking together in a sage hoodie and grey T-shirt. Dark-red ANNI lettering is part of the generated garment imagery. |

| 2026-12-04 | Added Midnight and Ember themes and revised the lookbook motion | Added a persistent theme selector and applied palettes to text, surfaces, actions, accents, and badges. Rebuilt the animated lookbook with distinct arm, torso, and head motion. |

| 2026-12-04 | Refined the lookbook pace | Increased the walk cycle from 1.33 to 2 seconds, updated motion interpolation, and framed the shot around the garments and upper-body movement. |

| 2026-12-04 | Reduced the header logo | Set a more compact logo size in the header on desktop and mobile. |

## How to maintain this log

- Record each decision with its date, status, and reason. Update its status when it is accepted, implemented, or superseded.
- For each completed task, record the outcome, important files changed, checks run and their results, and any remaining work. Link to a commit or issue when available.
- Use Git for line-by-line history. Keep this file focused on what changed and why.
