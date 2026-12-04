# Anni Clothing local setup

Anni Clothing uses the existing Vite and React storefront and Django backend. The catalog is stored in Django, and the storefront includes a sample catalog for frontend-only preview. Order placement and payments are disabled in the current checkout.

From the repository root on Windows, start the backend in one terminal.

```powershell
Set-Location backend
.\.venv\Scripts\python.exe manage.py migrate
.\.venv\Scripts\python.exe manage.py loaddata hoodui_demo anni_demo_products
.\.venv\Scripts\python.exe manage.py createsuperuser
.\.venv\Scripts\python.exe manage.py runserver
```

Load the demo fixtures once into a development database. Re-running them replaces the matching sample records. Create administrator credentials only for staff who need access. In a separate terminal:

```powershell
Set-Location frontend
npm.cmd ci
npm.cmd run dev
```

Open http://localhost:5173 for Anni Clothing and http://127.0.0.1:8000/admin/ for staff product management. The storefront has dedicated pages at `/#sign-in`, `/#sign-up`, and `/#account`. Publish catalog items in the admin to display them on the storefront. Assign each product to Men, Women, Boys, Girls, or All collections. Kids combines Boys and Girls. Supply an HTTPS image URL for new products and set stock for each size you sell.

## Customer sign-in codes

On each storefront sign-in, enter the username and password, then the six-digit email code. The code expires after five minutes and can only be used once. After five wrong codes, start a new sign-in. Without SMTP configured, Django writes local development messages to its runserver terminal.

To deliver real email, configure `DJANGO_EMAIL_HOST`, `DJANGO_EMAIL_PORT` (defaults to 587 with TLS), `DJANGO_EMAIL_USER`, `DJANGO_EMAIL_PASSWORD`, and `DJANGO_FROM_EMAIL` using your deployment's secret settings. Staff sign in through the separate Django admin.

## Launch requirements

In Django admin, **Accounts → Products** manages titles, SKUs, collection, category, images, size stock, price, order on the storefront, and publication. **Authentication and Authorization → Users** lists customers created through the storefront sign-up page. Authorized staff can edit account details, deactivate accounts, and use Django’s password-change form. Existing passwords are stored as hashes. Storefront sign-up creates a regular customer account. Admin access requires a staff account with the appropriate permissions.

Implement persistent orders and stock reservations, verified Razorpay payment and refund processing, customer order history, courier tracking, and returns before selling. Use deployment-managed secrets, PostgreSQL, HTTPS, secure cookies, a shared rate-limit store, and a same-origin reverse proxy for storefront API requests. The Vite development proxy and Django development server are for local work. Configure the production hosts, TLS and firewall and verify staff authentication, accessibility, and performance on the deployed site.

## Generated campaign photography

The hero uses individual shots rather than mixed-cast group scenes. It shows a woman in a hoodie, a woman in a T-shirt walking through a lane in India, an Indian man in a black T-shirt, a boy walking in a grey hoodie, and an Indian girl reading in a green T-shirt. The PikWizard clips are AI-generated and list free commercial use. [India street footage, cottonbro studio on Pexels](https://www.pexels.com/video/a-woman-walking-down-a-street-in-india-4443764/) · [Pexels license](https://www.pexels.com/license/) · [Girl reading, PikWizard](https://pikwizard.com/video/vertical-video-indian-girl-reading-paperback-at-home-mouthing-text-focused-learning/b858ca6d7fc197b97b30d1a0ee664fcd/)

The homepage hero uses `frontend/public/anni-indian-streetwear-campaign.mp4` and its matching first-frame poster. `frontend/scripts/render_campaign.py` assembles the footage and controls framing per shot. Rendering requires Python 3, OpenCV, and the local FFmpeg and source clips under `frontend/node_modules/.anni-video-tools/`. [Boy in a grey hoodie, PikWizard](https://pikwizard.com/video/vertical-video-young-south-asian-boy-walking-garden-path-holding-cap-in-gray-hoodie/21dcc3824fdc46f31d8151109510375d/)

Four Anni sample-product images were generated with the built-in image generator as a catalog contact sheet showing a navy polo, sage hoodie, rust tee, and lavender sweatshirt, then saved as individual `anni-*.jpg` assets in `frontend/public/`.

The lookbook is a silent animation made from four motion frames created with the built-in image generator. The prompt specifies an Indian couple walking together in a stone lane with alternating arm swing, shoulder rotation, and slight head turns. The woman wears a sage hoodie and the man a grey T-shirt, with dark-red ANNI wordmarks printed into both garments. The published assets are `frontend/public/anni-lookbook-loop.mp4` and `frontend/public/anni-lookbook-couple-poster.jpg`.

The homepage hero combines two AI-generated PikWizard stock clips with a labeled shot of the Anni sample hoodie and T-shirt from the catalog. Both stock clips are listed as free for commercial use. The hero and lookbook have pause controls and use still images for reduced-motion or data-saving preferences. [Hoodie clip](https://pikwizard.com/video/woman-in-hoodie-walking-toward-camera-on-waterfront-promenade-as-man-passing-at-sunset/726cb94cecc8b2d9b9e677dae159e066/) · [T-shirt clip](https://pikwizard.com/video/ai-generated-young-man-wearing-t-shirt-shifting-from-serious-stare-to-smile-outdoors/d5635f8dc23cbd1aada7324ffdf2cff6/) · [PikWizard video licensing summary](https://pikwizard.com/video/)

The built-in image generator created the JPEGs in `frontend/public/`. The campaign prompt specified a black oversized hoodie in a dark parking garage, cobalt backlighting, and negative space for copy. The catalog prompt specified front-view studio photography of a black hoodie, grey oversized tee, charcoal crewneck, and blue-black varsity jacket. Replace these illustrative images with photos of the merchandise before selling.

## Build prompt

> Build HoodUI as an India-first streetwear store for T-shirts, sweatshirts, hoodies, jackets, and future collections. Use original editorial imagery, a responsive dark and light design, and familiar shopping patterns for discovery, product selection, one-page checkout, and order tracking. Inspect the existing React and Django repository before migrating infrastructure. If migrating, keep one solo-maintainable Next.js App Router and TypeScript application with Tailwind and shadcn/ui, PostgreSQL, Cloudinary, and one authentication provider. Use Razorpay as the sole payment gateway and keep infrastructure free of AWS, Kubernetes, and microservices.
>
> Connect the storefront to a staff-only operations dashboard with product media, variants, SKU inventory, categories, merchandising, orders, analytics, customers, discounts, and returns. Give customers a private panel for addresses, orders, tracking, return requests, and wishlist. Implement verified signup, sign-in, password recovery, optional OAuth, and staff MFA. Enforce authorization and ownership on the server, CSRF protection, rate limits, secure cookies, TLS, audit logging, safe image uploads, and backup verification.
>
> Build Razorpay Standard Checkout using server-calculated integer paise totals and transactionally reserved stock. Verify checkout and webhook signatures, confirm capture and amount before fulfillment, and make retries, event replay, reservation expiry, and refunds safe. Protect payment and customer data from shared caching. Add crawlable product URLs and metadata, sitemap, structured data, WCAG 2.2 AA checks, and measured checkout and mobile storefront performance. Use reduced-motion-compatible animations and lazy-load 3D or video. Launch the core flow first, then add loyalty, personalization, AI features, and the installable PWA. Report test results and deployment dependencies before calling a phase complete.
