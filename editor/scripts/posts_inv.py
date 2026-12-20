"""Captions for the Inventory Forecaster videos -> posts/inventory-forecaster-posts.md + posts/inventory/index.html"""
import json, re

N = 'Smart E-commerce Inventory Forecaster'
SETS = [
 {'id': 'organic', 'name': 'Organic posts',
  'desc': 'One per platform, written to sound like you talking, each built on a real detail from the build so it adds something the video does not say.',
  'files': f'Files in your Drive folder: {N}-[platform].mp4'},
 {'id': 'ads', 'name': 'Paid ads',
  'desc': 'Two variants to A/B test. Use the same copy for the 9:16 and 4:5 ad videos; set the button to "Book now".',
  'files': f'Files: {N}-ads-9x16.mp4 (Reels, Stories, TikTok) · {N}-ads-4x5.mp4 (Facebook and Instagram feed)'},
]

P = [
{'set': 'organic', 'id': 'instagram', 'name': 'Instagram', 'limit': 2200,
 'angle': 'The blanket it flagged even with 60 in stock, told the way you would tell a friend',
 'use': f'Reel: {N}-instagram.mp4',
 'blocks': [('Caption', """While I was testing this, it told me to reorder a blanket the shop still had 60 of. My first thought was that I'd broken something.

I hadn't. The supplier takes 25 days to deliver and the shop likes to keep 10 days of extra stock, so the order really did need to go in that week. I wouldn't have caught that just by looking at the stock count.

That's pretty much why I built it. Every morning at 6 it goes through the last 90 days of Shopify sales, checks how long each supplier takes, and flags anything that needs ordering in the next 7 days. Then it sends the team one message on Slack.

Built with Shopify, n8n, Google Sheets, Groq and Slack.

If you'd like something like this for your store, the link to book a free call is in my bio.

#inventorymanagement #shopifystore #smallbusinesstips #aiautomation #n8n #ecommercebusiness""")]},

{'set': 'organic', 'id': 'tiktok', 'name': 'TikTok', 'limit': 2200,
 'angle': 'Casual caption about the candle, with the working in the pinned comment',
 'use': f'{N}-tiktok.mp4',
 'blocks': [('Caption', """made this for shopify stores and it told me to reorder a candle that still had 22 days of stock 😅 it was right though, explained in the comments

#smallbusiness #shopify #ecommercetips #aiautomation #n8n #inventory"""),
            ('Pinned comment', """so the supplier takes 12 days to deliver and the shop keeps 5 days spare. that's 17 days. 22 - 17 = 5, so the order had to go in within 5 days. it checks every product like this at 6am and messages the team on slack""")]},

{'set': 'organic', 'id': 'facebook-reel', 'name': 'Facebook Reel', 'limit': 63206,
 'angle': 'Talking to shop owners about how they decide when to reorder',
 'use': f'Reel: {N}-facebook-reel.mp4',
 'blocks': [('Post', """If you run an online shop, you've probably looked at your stock, thought "that'll last a while", and then watched it sell out on a busy weekend. I've seen it happen to a few store owners, so I built something to help with it.

It records every Shopify order on its own. Then each morning it looks at how fast each product is selling and how long each supplier takes to deliver, works out the last safe day to reorder, and sends the team a Slack message with just the products that need attention.

When I tested it, it checked 7 products and flagged 3. Nobody had to go through the spreadsheet to find them.

If you'd like this set up for your shop, send me a message and we can have a free call about how it would work for your store.""")]},

{'set': 'organic', 'id': 'facebook-group', 'name': 'Facebook group', 'limit': 63206,
 'angle': 'Sharing the full build with the group, with timestamps and what surprised you',
 'use': f'{N}-facebook-group.mp4 (7:15, the full build)',
 'blocks': [('Post', """Hi everyone. I recorded the full build of my stock forecaster, start to finish, about 7 minutes. Sharing it here in case it helps anyone who still restocks from a spreadsheet.

Short version: it tells your team what to reorder before it runs out, and it takes into account suppliers who are slow to deliver.

If you want to skip around:
0:00 why restocking by eye goes wrong
0:37 workflow 1: Shopify orders logged to a Google Sheet automatically
1:01 a live test order, start to finish
1:54 workflow 2: the 6 AM forecast (90 days of sales, lead times, safety stock)
3:22 why the AI's answer is checked before anything is saved
3:56 what you get for each product: stock-out date, buy-by date, confidence
4:11 workflow 3: the sheet highlights itself and the Slack alert goes out
5:59 the alert in Slack
6:34 what changes for the team

A couple of things surprised me while testing:

1. It flagged a throw blanket that still had about six weeks of stock. The supplier takes 25 days, so the order actually needed to go in that same week. I'd have missed it.

2. My test order was for a product that wasn't in the sheet yet. The first workflow added it by itself and marked it for review, so new products don't get left out of the forecast.

Happy to answer questions about any part of it in the comments. Also curious, what do you all use for stock right now? A spreadsheet, an app, or just memory?""")]},

{'set': 'organic', 'id': 'x', 'name': 'X / Twitter', 'limit': 280, 'x': True,
 'angle': 'A short thread that starts with what happened in testing',
 'use': f'{N}-twitter.mp4 on the first post (2:15, under the 2:20 limit)',
 'blocks': [('Post 1 (attach the video)', """Built a stock forecaster for Shopify stores, and one of the first things it did was tell me to reorder a candle that still had 22 days of stock.

Felt early to me. It wasn't. How it works below 👇"""),
            ('Reply 2', """The supplier needs 12 days to deliver and the shop keeps 5 days spare. So out of those 22 days, there were really only 5 left to place the order.

It does that sum for every product at 6am, before anyone opens the sheet."""),
            ('Reply 3', """The setup: n8n logs every Shopify order into a Google Sheet. At 6am another workflow pulls 90 days of sales, Groq works out when each product runs out and when to buy, the answer gets checked, and the team gets one Slack alert."""),
            ('Reply 4', """The part I like most is that it explains itself. Every product comes with a line like "85 units on hand will last about 22 days", so you can check the maths instead of just trusting it."""),
            ('Reply 5', """I set this up for small Shopify stores. If you want it on yours, send me a DM.""")]},

{'set': 'organic', 'id': 'linkedin', 'name': 'LinkedIn', 'limit': 3000,
 'angle': 'What you built and why the explanations matter, in your own voice',
 'use': f'{N}-linkedin.mp4 (captions burned in)',
 'blocks': [('Post', """I've been building a stock forecasting system for small online stores, and I wanted to share how it works.

The thing I cared most about was that every prediction comes with a plain explanation the team can check. For a soy candle in the demo, it wrote: "At a daily velocity of 3.89 units, 85 units on hand will last about 22 days." If the numbers look off, anyone can see why.

Here's how it fits together:

1. An n8n workflow splits every Shopify order into product lines and logs them to Google Sheets, so nobody has to type anything.

2. Each morning a second workflow pulls 90 days of sales, works out how fast each product sells, and adds the supplier's lead time and a safety buffer.

3. Groq gives back three things per product (when it will run out, when to buy, and how confident it is) plus the short explanation.

4. That answer is checked before it goes into the sheet, so a bad result can't turn into a bad order.

5. A third workflow highlights anything due in the next 7 days and sends one Slack alert to the team.

In the demo it checked 7 products and 3 needed action. One was a throw blanket that still had six weeks of stock, but its supplier takes 25 days, so it had to be ordered that week. That's the kind of reorder that's easy to miss when you only look at what's running low.

I'd like to hear how others handle this. Is reordering in your business a system, or does it live in someone's head?

#Ecommerce #InventoryManagement #AIAutomation #n8n #Operations"""),
            ('First comment (optional)', """If you'd like this for your store, you can book a free call here: [your booking link]""")]},

{'set': 'ads', 'id': 'ad-a', 'name': 'Ad variant A · the sell-out', 'limit': 2200,
 'angle': 'Starts from an experience most store owners have had, then the offer',
 'use': 'ads-9x16.mp4 and ads-4x5.mp4 · button: Book now',
 'blocks': [('Primary text', """If you run a Shopify store, you've probably had a best-seller sell out at the worst time.

We set up a simple AI system that checks your stock every morning. It looks at how fast each product sells and how long your suppliers take, then tells your team what to reorder and by when.

You don't need to dig through spreadsheets. We build it, and your team gets the alerts on Slack."""),
            ('Headline', 'Know what to reorder, and when'),
            ('Description', 'Free call. We build it for you.')]},

{'set': 'ads', 'id': 'ad-b', 'name': 'Ad variant B · the guesswork', 'limit': 2200,
 'angle': 'Names how most small shops reorder today, then the fix',
 'use': 'ads-9x16.mp4 and ads-4x5.mp4 · button: Book now',
 'blocks': [('Primary text', """A lot of small shops still reorder by checking the spreadsheet and making a rough guess.

We set up an AI that does the sum for you: how fast each product is selling, how long your supplier takes, and the last safe day to place the order. Your team gets a Slack message every morning with what needs ordering.

Book a free call and we'll show you how it would work for your store."""),
            ('Headline', 'Stop restocking by guesswork'),
            ('Description', 'Built for Shopify stores')]},
]

# ---------- markdown ----------
md = ['# Social posts: Smart E-commerce Inventory Forecaster', '', 'Copy page: https://claude.ai/artifact/Jab9NuQaU6xVHFavFdqNHp', '',
      'Before posting, replace **[your booking link]** with your real link.', '']
for s in SETS:
    md += [f'# {s["name"]}', '', s['desc'], '', s['files'], '', '---', '']
    for p in [p for p in P if p['set'] == s['id']]:
        md += [f'## {p["name"]} ({p["use"]})', '', f'*Angle: {p["angle"]}*', '']
        for lab, t in p['blocks']:
            md += [f'**{lab}:**', '', t, '']
        md += ['---', '']
open('/home/user/My-Claude-Video-Editor/posts/inventory-forecaster-posts.md', 'w').write('\n'.join(md))

# ---------- copy page: reuse the last page's layout and script ----------
tpl = open('/home/user/My-Claude-Video-Editor/posts/page/index.html').read()
data = 'const SETS=' + json.dumps(SETS, ensure_ascii=False) + ';\nconst P=' + json.dumps(
    [{**{k: v for k, v in p.items() if k != 'blocks'}, 'blocks': [{'lab': l, 'text': t} for l, t in p['blocks']]} for p in P],
    ensure_ascii=False).replace('</', '<\\/') + ';\n'
i, j = tpl.index('const SETS=['), tpl.index('const esc=')
html = tpl[:i] + data + tpl[j:]
html = re.sub(r'<title>.*?</title>', '<title>Inventory Forecaster social posts</title>', html)
html = re.sub(r'<meta name="claude:search" content=".*?">',
              '<meta name="claude:search" content="Copy-ready social captions for an AI stock forecasting video (Shopify, n8n, Groq, Slack): one card per platform for Instagram, TikTok, Facebook Reel, Facebook group, X thread and LinkedIn, plus two A/B paid-ad variants. Each card has a Copy button and a character count against the platform limit. Dark navy caption kit with orange accents and a vertical video cover.">', html)
html = re.sub(r'<header class="top">.*?</header>', '''<header class="top">
  <div>
    <h1>Captions for the Inventory Forecaster videos</h1>
    <p>Each platform gets its own angle, so none of them just repeats the video. Press Copy, then paste it straight into the app.</p>
    <p>Before posting, replace <b>[your booking link]</b> with your real link.</p>
  </div>
  <img src="cover.jpg" alt="Reel frame: Selling out of your best product, with a SOLD OUT stamp">
</header>''', html, flags=re.S)
open('/home/user/My-Claude-Video-Editor/posts/inventory/index.html', 'w').write(html)

# ---------- length check ----------
def xlen(s):
    s = re.sub(r'https?://\S+', 'x' * 23, s); n = 0
    for ch in s:
        c = ord(ch); n += 1 if (c <= 0x10ff or 0x2000 <= c <= 0x200d or 0x2010 <= c <= 0x201f or 0x2032 <= c <= 0x2037) else 2
    return n
for p in P:
    for lab, t in p['blocks']:
        n = xlen(t) if p.get('x') else len(t)
        print(f"{p['name']:28} {lab:28} {n:5} / {p['limit']}{'  OVER' if n > p['limit'] else ''}")
