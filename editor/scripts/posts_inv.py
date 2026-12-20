"""Captions for the Inventory Forecaster videos -> posts/inventory-forecaster-posts.md + posts/inventory/index.html"""
import json, re

N = 'Smart E-commerce Inventory Forecaster'
SETS = [
 {'id': 'organic', 'name': 'Organic posts',
  'desc': 'One per platform, each with its own angle, built on details from the build (the candle maths, the slow-supplier blanket, the AI showing its working) so the caption adds something the video does not say.',
  'files': f'Files in your Drive folder: {N}-[platform].mp4'},
 {'id': 'ads', 'name': 'Paid ads',
  'desc': 'Two variants to A/B test. Use the same copy for the 9:16 and 4:5 ad videos; set the button to "Book now".',
  'files': f'Files: {N}-ads-9x16.mp4 (Reels, Stories, TikTok) · {N}-ads-4x5.mp4 (Facebook and Instagram feed)'},
]

P = [
{'set': 'organic', 'id': 'instagram', 'name': 'Instagram', 'limit': 2200,
 'angle': 'The slow-supplier blind spot: a product with plenty of stock that still has to be ordered now',
 'use': f'Reel: {N}-instagram.mp4',
 'blocks': [('Caption', """60 throw blankets in stock. Enough to last until October.

My system still told the team to reorder them this week.

The supplier takes 25 days to deliver, and the shop keeps 10 days of buffer on top. Count back from October and the last safe order date had already arrived.

That's the stockout nobody sees coming. You look at the shelf, and the shelf looks fine.

So I built something that does the counting. Every morning at 6 it reads 90 days of Shopify sales, checks how long each supplier takes, and highlights anything that has to be ordered within the next 7 days. Then it sends the team one Slack message, before anyone has opened a spreadsheet.

Built with Shopify, n8n, Google Sheets, Groq AI and Slack.

Which product in your shop has the slowest supplier? That's the one to watch.

Want this running in your store? Book a free call through the link in my bio.

#inventorymanagement #shopifystore #smallbusinesstips #aiautomation #n8n #ecommercebusiness""")]},

{'set': 'organic', 'id': 'tiktok', 'name': 'TikTok', 'limit': 2200,
 'angle': 'A one-line mystery in the caption, solved in the pinned comment',
 'use': f'{N}-tiktok.mp4',
 'blocks': [('Caption', """the candle had 22 days of stock left. the AI said order it within 5. maths in the comments 🕯️

#smallbusiness #shopify #ecommercetips #aiautomation #n8n #inventory"""),
            ('Pinned comment', """supplier takes 12 days to deliver + 5 days of safety buffer = 17 days. 22 − 17 = 5 days left to order. it does this for every product at 6am, then messages the team on slack""")]},

{'set': 'organic', 'id': 'facebook-reel', 'name': 'Facebook Reel', 'limit': 63206,
 'angle': 'Plain English for shop owners: the reorder decision you make in your head',
 'use': f'Reel: {N}-facebook-reel.mp4',
 'blocks': [('Post', """Quick question for shop owners: how do you decide when to reorder?

For most small stores it's a glance at the spreadsheet, a sum in your head, and a hope that the supplier turns up on time. It works most weeks. Then one busy weekend your best-seller sells out, and you spend the next fortnight saying sorry to customers.

I built something that takes that job off your plate.

Every Shopify order gets recorded on its own. Each morning, an AI looks at how fast every product is selling and how long each supplier takes, works out the last safe day to reorder, and sends your team a Slack message listing only the products that need attention.

In this demo it checked 7 products and flagged 3. Nobody had to go looking for them.

If you'd like this set up for your shop, send me a message and I'll show you how it would fit your store. The call is free.""")]},

{'set': 'organic', 'id': 'facebook-group', 'name': 'Facebook group', 'limit': 63206,
 'angle': 'A chapter guide to the full 7-minute build, plus two things testing turned up',
 'use': f'{N}-facebook-group.mp4 (7:15, the full build)',
 'blocks': [('Post', """I've put the full build of my AI stock forecaster on video: 7 minutes, nothing skipped. If you sell physical products and restock from a spreadsheet, it might save you a sold-out weekend.

What it does, in one line: it tells your team what to reorder before it runs out, and it allows for slow suppliers.

Where to jump in:
0:00 why restocking by eye goes wrong
0:37 workflow 1: Shopify orders logged to a Google Sheet automatically
1:01 a live test order, start to finish
1:54 workflow 2: the 6 AM forecast (90 days of sales, lead times, safety stock)
3:22 why the AI's answer is checked before anything is saved
3:56 what you get for each product: stock-out date, buy-by date, confidence
4:11 workflow 3: the sheet highlights itself and the Slack alert goes out
5:59 the alert in Slack
6:34 what changes for the team

Two things testing turned up that I didn't expect:

1. A throw blanket with six weeks of stock was flagged as urgent. Its supplier takes 25 days, so the safe order date fell in the same week. If you only watch what's running low, you miss that one every time.

2. My test order was for a product that wasn't in the catalogue yet. The first workflow added it by itself and marked it for review, so new products don't slip past the forecast.

Ask me about any of the steps in the comments. And I'm curious: what are you using for stock right now? A spreadsheet, an app, or memory?""")]},

{'set': 'organic', 'id': 'x', 'name': 'X / Twitter', 'limit': 280, 'x': True,
 'angle': 'A maths quiz thread: readers work out the reorder date, then see the system do it',
 'use': f'{N}-twitter.mp4 on the first post (2:15, under the 2:20 limit)',
 'blocks': [('Post 1 (attach the video)', """Store owner maths quiz:

85 candles in stock. You sell about 3.89 a day. Your supplier needs 12 days to deliver, and you keep 5 days of buffer.

When do you place the order?

Answer, and how I automated it, below 👇"""),
            ('Reply 2', """Answer: within 5 days.

85 ÷ 3.89 ≈ 22 days until you're out.
22 − 12 days delivery − 5 days buffer = 5.

My system did that sum at 6 AM, for every product, without anyone opening the sheet."""),
            ('Reply 3', """How it's wired:

→ n8n logs every Shopify order line to Google Sheets
→ a 6 AM job pulls 90 days of sales and works out daily velocity
→ Groq AI returns a stock-out date, buy-by date and confidence
→ the output is validated, written back, and Slack gets one alert"""),
            ('Reply 4', """My favourite part: it shows its working.

Every forecast comes with a sentence like "At a daily velocity of 3.89 units, 85 units on hand will last about 22 days."

So you can check the AI's maths instead of trusting it blindly."""),
            ('Reply 5', """I built this for small Shopify stores. If you want it running on yours, my DMs are open.""")]},

{'set': 'organic', 'id': 'linkedin', 'name': 'LinkedIn', 'limit': 3000,
 'angle': 'An AI that has to show its working, opened with its own sentence',
 'use': f'{N}-linkedin.mp4 (captions burned in)',
 'blocks': [('Post', """"At a daily velocity of 3.89 units, 85 units on hand will last about 22 days."

I didn't write that sentence. An AI did, at 6 AM, about a soy candle.

I've built a stock forecasting system for small e-commerce stores, and the design choice I care about most isn't the model. It's that every prediction has to explain itself.

How it works:

1. An n8n workflow splits every Shopify order into product lines and logs them to Google Sheets. Nobody types anything.

2. Each morning a second workflow pulls 90 days of sales, works out how fast every product moves, and adds each supplier's lead time and the safety buffer.

3. Groq returns three answers per product (when it will run out, when to buy, and how confident it is), plus a plain-English reason.

4. That output is validated before it touches the sheet, so a bad answer can't quietly turn into a bad order.

5. A third workflow highlights anything due within 7 days and posts one Slack alert to the team.

In the demo, 7 products were checked and 3 needed action. One of them, a throw blanket, still had six weeks of stock. It made the list because its supplier takes 25 days.

That's the reorder people miss when they restock by looking at what's low.

If your reorder process lives in someone's head, I'd like to hear how you handle it today.

#Ecommerce #InventoryManagement #AIAutomation #n8n #Operations"""),
            ('First comment (optional)', """Want this running on your store? Book a free call: [your booking link]""")]},

{'set': 'ads', 'id': 'ad-a', 'name': 'Ad variant A · the pain', 'limit': 2200,
 'angle': 'Leads with the moment of loss, then the done-for-you offer',
 'use': 'ads-9x16.mp4 and ads-4x5.mp4 · button: Book now',
 'blocks': [('Primary text', """Your best-seller won't run out on a quiet Tuesday. It'll run out in your busiest week.

We set up an AI stock forecaster for your Shopify store. Every morning it checks how fast each product sells and how long your suppliers take, then tells your team exactly what to reorder and when.

No spreadsheets to dig through. We build it, you get the alerts."""),
            ('Headline', 'Reorder before you run out'),
            ('Description', 'Free call. We build it for you.')]},

{'set': 'ads', 'id': 'ad-b', 'name': 'Ad variant B · the sum', 'limit': 2200,
 'angle': 'Makes the reader do the maths, then shows the system already did it',
 'use': 'ads-9x16.mp4 and ads-4x5.mp4 · button: Book now',
 'blocks': [('Primary text', """85 in stock. Selling about 4 a day. Supplier takes 12 days.
Would you have reordered this week?

Our AI forecaster does that sum for every product, every morning, and sends your team a Slack alert before stock gets tight. Book a free call and we'll set it up for your store."""),
            ('Headline', 'Stop restocking by guesswork'),
            ('Description', 'Built for Shopify stores')]},
]

# ---------- markdown ----------
md = ['# Social posts: Smart E-commerce Inventory Forecaster', '', 'Copy page: COPY_PAGE_URL', '',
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
