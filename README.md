# A1 Photography GTA website

Website for A1 Photography GTA: headshots at the client's home or office, based in Mississauga.
Plain HTML, CSS and JavaScript. No build step: open `index.html` in a browser to see it.

## Files

| File | What it holds |
| --- | --- |
| `index.html` | Home page |
| `packages.html` | Packages, prices and the "Not sure which package?" finder |
| `teams.html` | Team Day and its price calculator |
| `passport-photos.html` | Passport photos at home: rules, price and the "Ask about a visit" form |
| `work.html` | Portfolio (shows a "coming soon" note until photos are added) |
| `prepare.html` | How a session goes and what to wear |
| `faq.html` | Questions |
| `book.html` | Booking form |
| `404.html` | Page shown for a broken link |
| `assets/style.css` | Colours, gradients, fonts, layout and animations |
| `assets/site.js` | Packages and prices, Team Day maths, portfolio list, booking form, page effects |
| `assets/settings.js` | Reads the live settings from the owner's hub |
| `assets/photos/` | Portfolio photos (see the README inside) |
| `assets/favicon.svg` | Browser tab icon |
| `CNAME` | The web address GitHub Pages should use |

Every page repeats the same header, menu and footer. To change a menu link or the footer, change it on every page.
Colours live at the top of `assets/style.css`: `--grad-btn` is the button gradient and `--grad-text` the gradient on headline words.

## Guide pages

- `at-home-headshots.html`: At-home headshots
- `headshot-prices-mississauga.html`: Headshot prices in Mississauga
- `realtor-headshots.html`: Realtor headshots

Their look and tools are in `assets/guides.css` and `assets/guides.js`. Other photographers' prices are typed in twice and dated, in the page's table and in `OTHERS` at the top of `assets/guides.js`. Read them again every few months and change the date. A1's own prices follow the hub. If you change `PACKAGES` or the first photos in `assets/site.js`, change the copies written in `index.html`, `packages.html` and `work.html` too.

## Common changes

**After changing any file in `assets/`, run `node tools/stamp.mjs`.** It updates the short code after each script and style address in the pages (`site.js?v=1a2b3c4d`), so a returning visitor never sees a new page with an old script.

**Use the hub for prices, January pricing, the Team Day rate and the extra photo price.** The "Admin login" link at the bottom of every page opens it, and it's private to the owner's Claude account. The hub saves to a public Google Sheet, and `assets/settings.js` reads it when a page opens. If the sheet can't be read, the page uses the values in `assets/site.js`, so keep those close to the hub's. Add `?check=settings` to a page's address to see at the bottom whether it's connected. Page titles and Google descriptions still mention $49 and $75: change those in the `.html` files after a price change.

For everything else, open `assets/site.js`:

- **Prices and what's included:** the `PACKAGES` list. The `jan` part of a package is the January deal (Starter gets 4 photos, Personal Brand is $159). After `januaryPricingUntil` (Jan 10, 2027) the page switches to the regular prices by itself.
- **Team Day:** `teamRate`, `teamMinimum`, `teamMorningMax` (how many people the calculator goes up to, one morning) and `teamMax` (the most the booking form takes).
- **Portfolio:** the `PHOTOS` list. The first photo replaces the studio drawing on the home page, the first four appear in "Recent work" on the home page, and all of them show on `work.html`.

The package finder ("Not sure which package?") suggests exactly one package. Its rules are in `suggest()` in `site.js`.

## Photo check, outfit planner and Team Day plan

- **Photo check (`photo-check.html`)** runs on the visitor's own device. The photo is never uploaded. The measuring is in `assets/photo-metrics.js` and the wording and limits are in `judge()` in `assets/photo-check.js`.
- **Outfit planner (`prepare.html`)** is in `assets/wear.js`. The people are drawings from `assets/figure.js`.
- **Team Day plan (`team-plan.html`)** uses the Team Day rate from the hub. For a plan made for one office, send `team-plan.html?for=Office%20Name&people=8&via=office`.
- **How people found the site:** each booking request ends with a "Website note" that names the site or shared link the person came from and the pages they opened. It's made in `assets/share.js` and is only sent with a request.

## Passport photo page

- The price isn't in the hub. It's typed in `passport-photos.html`: search for "data-first" and for each dollar amount, and change the form, the price box, the top of the page and the block for Google together.
- The photo rules were checked on December 30, 2026 against canada.ca. Check them again every few months, then change the date on the page.
- Never put the studio's street address on this page. It goes on the back of one print only.
- `assets/passport.css` and `assets/passport.js` belong to this page only. The form sends through the same key as the booking form.

## Being found on Google

- Each page's `<title>` and description (top of the `.html` file) are what Google usually shows in results.
- `sitemap.xml` lists the pages for Google and `robots.txt` points to it. If you add or remove a page, change `sitemap.xml` too, and give a new page its own `<link rel="canonical">` address.
- The block near the top of `index.html` that starts with `application/ld+json` tells Google the business name, phone, area and price. Keep it the same as the page and the Google Business Profile. Don't add reviews or a street address there.
- `assets/icon-192.png` is the small icon Google can show beside the site.

## Getting booking requests by email

Every request can be emailed to contact@alimalikbusiness.ca the moment someone presses the button, through Web3Forms (free plan: 250 requests a month, no card needed).

1. Go to web3forms.com and find the box that creates an access key.
2. Enter contact@alimalikbusiness.ca and press the button.
3. Open the email Web3Forms sends and copy the access key.
4. Paste it between the quotes of `web3formsKey` near the top of `assets/site.js`, and do the same in the other site. One key works for both sites.
5. Send yourself a test request from the live page and check that the email arrives (look in spam the first time).

To send Nayalash a copy of every request too, he makes his own free key the same way with nayalash@alimalikbusiness.ca, and you paste it into `copyKey`. Your key decides what the visitor sees; his copy is extra. The "Send by email" fallback already copies him through `copyEmail`.

The key is safe to have in the page. Until it is filled in, or if Web3Forms is ever down, the form falls back to "Send by email" and "Send by text" buttons that open the visitor's own email or text app.

Backup option: a free Formspree form (50 requests a month). Paste its form address into `formEndpoint` and leave `web3formsKey` empty.

## Putting it online

The repository is public, so GitHub Pages hosts the site for free. Anyone can read these files, which hold only what the live site already shows.

1. Settings → Pages → Source: "Deploy from a branch", branch `main`, folder `/ (root)`.
2. Settings → Pages → Custom domain: `photos.alimalikbusiness.ca`.
3. At Porkbun, DNS for alimalikbusiness.ca, add a record: type `CNAME`, host `photos`, answer `alimalik04-max.github.io`.
4. When the DNS check in Pages turns green, tick "Enforce HTTPS".

This doesn't touch your Google Workspace email records.

## Before going live

- The site has no client photos yet. The drawing of the studio stands in for now. Add photos only with each person's written yes.
- Check the FAQ line "Will you put my photos online? Only if you say yes." matches how you work.
- Check the referral line: a free extra edited photo when someone they referred books.
