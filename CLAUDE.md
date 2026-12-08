# Sales Funnel Marketing website (salesfunnelmarketing.us)

The live site is the `sfm-deploy-v3/` folder. Netlify publishes it on every push to `main`.
Files at the repo root are old copies and are not deployed.

## Blog posts: title tag rule (set Nov 28, 2026)

Every new `sfm-blog-*.html` post's `<title>` must:

- Be 60 characters or fewer, counting spaces and the ending.
- End in ` | SFM` when it fits, never ` | Sales Funnel Marketing` (too long, Google cuts it off).
- Lead with the literal search question, same words as the H1.
- Be at least 30 characters.

If the question plus ` | SFM` runs over 60, shorten the question for the title only
(keep the full question as the H1), or drop the ` | SFM` ending.

Examples:
- `How Do I Add Chapters to YouTube Videos? | SFM` (46)
- `Facebook Ad Account Disabled? How to Get It Back` (48, no ending needed)

Check before you push:

```
python3 -c "import re,sys;t=re.search(r'<title>(.*?)</title>',open(sys.argv[1]).read(),re.S).group(1);print(len(t),t)" sfm-deploy-v3/sfm-blog-YOUR-SLUG.html
```

The `og:title` and `twitter:title` can stay longer. Only the `<title>` tag has the limit.

## Daily blog post: topic queue (set Dec 7, 2026)

Pick each day's topic from `BLOG-QUEUE.md` at the repo root: take the first unchecked question, follow its note, and check it off (date + slug) in the same commit as the post. Only go back to choosing your own topics once every question there is checked. Still check `ls sfm-deploy-v3/sfm-blog-*.html` first so you never duplicate a post.

## Money pages for the internal link in each post

Link with clean URLs (no `.html`) and descriptive anchor text.

| Post topic | Link to |
|---|---|
| Pricing or cost | `/sfm-pricing` |
| Social media in Toledo | `/sfm-social-media-marketing-toledo` |
| Roofing | `/sfm-roofing` |
| HVAC | `/sfm-hvac` |
| Home builders | `/sfm-homebuilders` |
| Lawyers, law firms | `/sfm-attorneys` |
| Medical, med spa | `/sfm-healthcare` |
| Dental | `/sfm-dental` |
| Salons | `/sfm-salon` |
| Plumbing, electricians, landscaping, chiropractic, financial | `/sfm-industry-plumbing`, `/sfm-industry-electricians`, `/sfm-industry-landscaping`, `/sfm-industry-chiropractic`, `/sfm-industry-financial` |
| A town (Toledo, Perrysburg, Maumee, Bowling Green) | `/sfm-city-toledo`, `/sfm-city-perrysburg`, `/sfm-city-maumee`, `/sfm-city-bowling-green` |
| Anything else | `/sfm-services` |

Don't link to the other city pages: they're hidden from Google (noindex).

## Keep these on every page

Tracking and widgets stay as they are: Google Tag Manager, the GA4 tags (`G-CDLWCX753N` and `G-41WDXQSBD3`), `sfm-tracking.js`, the Meta Pixel and the GoHighLevel chat widget.
