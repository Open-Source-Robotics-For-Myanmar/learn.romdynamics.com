# ROM Dynamics Learn

Static student course website for **learn.romdynamics.com**. Uses the same no-build HTML/CSS/JavaScript structure as `amr.romdynamics.com`, with the white/blue visual design, sidebar, engineering artwork, course cards and outlines from `01_student_landing_webapp`.

မြန်မာလို ပြင်ဆင်အသုံးပြုရန်: [README-MM.md](README-MM.md)

## Preview

Open `public/index.html` directly, or run:

```sh
python3 -m http.server 8080 --directory public
```

Open `http://localhost:8080`. No package installation, Flutter/Docker build, backend, database, environment variables or API keys are required. The font and SVG artwork are local.

## Included behavior

- All 27 original course/diploma records, their fees, availability and 2,622 lesson titles from the original Markdown catalogue.
- Responsive sidebar/menu, course search, category filters, course details and expandable outlines.
- Multiple learning formats and fee bases (course, month or module) remain intact.
- Fixed rate **1 PCD = 5,000 MMK**. Each fee displays `fee / 5000` PCD with the same fee basis. This is informational; the site does not credit a wallet.
- My Wallet has no balance or transactions. Visitors are directed to Telegram to check their balance.
- Enrollment opens an owner-supplied Google Form for student details and payment screenshots; Google Forms can save responses in a linked Google Sheet.
- No admin, signup, signin, user profile, authentication, payment verification or automatic course access. Staff confirm enrollment and supply access separately.
- No tracking, cookies, local storage, remote scripts or API calls. The site does not collect or store student information.

## Finish the contact and enrollment setup

Edit **`public/data/site.js`**, the single source of editable content. It is a classic script (`window.SITE_DATA = { ... };`) so direct file previews work.

| Setting | Purpose |
| --- | --- |
| `contacts.telegram` | Actual public Telegram contact URL, e.g. `https://t.me/YOUR_CONTACT` |
| `contacts.facebook` | Facebook Page URL; currently the ROMROBOTS page from the AMR reference project |
| `enrollment.googleFormUrl` | Published responder URL from Google Forms (`https://docs.google.com/forms/.../viewform` or `https://forms.gle/...`) |
| `enrollment.prefill` | Optional Google Form field IDs to prefill course, learning format and amount |
| `coin.mmkPerCoin` | Fixed conversion rate, currently `5000` as requested |
| `courses` | Course titles, summaries, availability, fees and nested outlines |
| `meta`, `brand` | Browser metadata and displayed brand |

**Telegram and Google Form URLs are intentionally blank because they have not been provided.** Their locations show an unavailable notice instead of fabricated links. The payment page directs visitors to contact staff before paying. Add the real URLs before launch. The Facebook link is inherited from the AMR reference; confirm it is the intended enrollment page.

Update fallback SEO metadata in `public/index.html` as well if changing the brand. All site data is public: never add credentials, private sheet edit URLs, student details or payment screenshots.

### Google Form → Google Sheet

1. Create a Google Form for enrollment. Suggested required fields: name, phone or Telegram username, email for course access, course, learning format, amount paid, payment method, payment date/reference, and **payment screenshot** (File upload; images only; choose a reasonable size limit).
2. Put confirmed payment instructions and recipient details in the form description. Keep those details up to date. Ask students to confirm availability before paying.
3. Under **Responses**, choose **Link to Sheets** and create/select a private response spreadsheet. Uploaded files are managed by Google Drive; the sheet contains links to the uploads. Do not publish the response sheet or screenshot folder.
4. Publish/share the responder form and allow your intended students to respond. Test with a student account outside your organization. Google's file-upload question requires a Google sign-in; no ROM Dynamics account is needed. If a student cannot use Google, direct them to the contact channels for staff assistance.
5. Paste the responder link into `enrollment.googleFormUrl`. The site opens it in a new tab; it never embeds the private sheet.
6. Make a test submission including an image. Confirm that the response, screenshot link and staff access all work before accepting real payments.

Google instructions: [Create Google Forms and save responses in Sheets](https://support.google.com/docs/answer/6281888?hl=en), [Question types, including file uploads](https://support.google.com/docs/answer/7322334?hl=en).

### Optional form prefilling

For a full `docs.google.com/forms/.../viewform` URL, use Google Forms' **Pre-fill form** option to enter sample values for course, mode and amount. Copy the generated link and take its `entry.123456` field keys. Set:

```js
"prefill": {
  "courseEntry": "entry.123456",
  "modeEntry": "entry.234567",
  "amountEntry": "entry.345678"
}
```

These are examples; use the actual field IDs. Course and mode values must match any dropdown choices in the form. Full URLs support prefilling; `forms.gle` short links open normally without prefilling. With no IDs, the visitor fills in the fields manually and can use **Copy enrollment summary**. File uploads always happen in Google Forms. Form values can be edited by respondents; staff must compare submissions and receipts to the official course fee before approval.

## Edit courses

Modify objects in `courses` inside `public/data/site.js`. Keep each `slug` unique and stable for shared links. Each course has:

```js
{
  "slug": "example-course",
  "course_id": "028",
  "title": "Example Course",
  "category": "Robotics",
  "duration": "2 months",
  "summary": "What students will learn.",
  "availability": "contact_to_confirm",
  "fees": [{ "mode": "Online Recording", "amount": 100000, "basis": "course" }],
  "outline": {
    "total_videos": 2,
    "sections": [{ "title": "Introduction", "videos": ["Welcome", "Getting started"], "children": [] }]
  }
}
```

`temporarily_closed`, `coming_soon` and `not_opening` omit the payment CTA and show the original availability status. Use `contact_to_confirm` for courses whose schedules must be confirmed. An empty fee list shows a contact prompt. Outline nodes can have nested `children` and video title lists; these are curriculum titles, not playable videos or public course files. Keep `total_videos` consistent with the outline.

Routes use hashes, e.g. `/#course/robotics-engineering` and `/#payment/robotics-engineering`. These links reload correctly on static hosting without server rewrites. Search and selected fees live only in memory and reset on reload.

## Cloudflare Pages

Connect this directory as its own Git repository in **Workers & Pages → Create application → Pages → Import an existing Git repository**:

| Setting | Value |
| --- | --- |
| Framework preset | None |
| Build command | `exit 0` |
| Build output directory | `public` |
| Root directory | Repository root |
| Environment variables | None |

After deploying, open the Pages project's **Custom domains → Set up a custom domain** and add **learn.romdynamics.com**. Let Cloudflare create the DNS record when the zone is managed there; for external DNS, add the CNAME requested by Cloudflare. Associate the domain with the Pages project before manually configuring DNS.

For an existing Pages project, a manual deployment is also possible:

```sh
npx wrangler pages deploy public --project-name rom-learn
```

`wrangler.jsonc` is a **Pages** configuration (`pages_build_output_dir`). Choose the actual project name if different. Do not use the AMR reference's Workers deploy command for this Pages configuration.

Deployment settings follow [Cloudflare's static HTML guide](https://developers.cloudflare.com/pages/framework-guides/deploy-anything/) and [custom domain guide](https://developers.cloudflare.com/pages/configuration/custom-domains/). Implementation alone does not deploy the site, create a GitHub repository, create the Google Form/Sheet, or change DNS.

## Fix: “Missing entry-point to Worker script or to assets directory”

This error comes from the Workers command `npx wrangler deploy`. The default `wrangler.jsonc` belongs to Pages. Keep that configuration for the requested Pages deployment.

If continuing with your existing **Workers** Git integration, set its deploy command to:

```sh
npx wrangler deploy --config wrangler.workers.jsonc
```

Use the repository root as the root directory and leave the build command empty (or use `exit 0`). The separate Workers config points to `./public`; no Worker script is needed for this static site. Ensure the config's `name` matches the Worker project name shown in Cloudflare. After pushing this file, retry the deployment. For a Worker, attach `learn.romdynamics.com` under the Worker's **Settings → Domains & Routes** rather than Pages custom domains.

To use **Pages** as originally requested, create/select a Pages project and use the Pages settings and `wrangler pages deploy` command above. A Workers project and a Pages project use different deployment commands.

Reference: [Cloudflare Workers static assets](https://developers.cloudflare.com/workers/static-assets/).

## Files and verification

`public/index.html` is the shell; `public/script.js` handles rendering and interactions; `public/styles.css` contains the Flutter-inspired design; `public/data/site.js` contains all course and contact content. `public/_headers` adds Cloudflare security headers and ensures the content file is revalidated. DM Sans is copied from the reference with its SIL Open Font License.

Before launch, check a phone and desktop, search/filter, course details and outline expansion, all learning formats and their MMK/PCD values, closed courses, back navigation, menu keyboard navigation, real contact links, and a real Google Form submission with a screenshot. Existing files were browser-checked at widths from 320 to 1920px, including direct `file://` preview. End-to-end submission requires the real form.
