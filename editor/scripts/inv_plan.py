"""Edit plan for the Inventory Forecaster reel: which source words each cut keeps.
Times are source seconds (aligned word starts). A word is kept when its start lies in a keep range.
usage: python3 scripts/inv_plan.py <aligned.json>  -> src/inv/plan.json (+ prints each cut's script)"""
import json, sys
A = json.load(open(sys.argv[1]))
END = 698.05
# removed from the full cut (start, end, what, why) — the list the user checks
CUTS = [
 (0.0, 4.6, '"Hi everyone, so basically"', 'Greeting + filler: opens straight on your first real line'),
 (21.6, 28.05, '"So basically now we have, so let\'s assume for a particular store,"', 'False start'),
 (40.5, 44.2, '"So here meet our AI inventory forecaster."', 'Said twice; the fuller second take is kept'),
 (97.5, 104.5, '"So once a customer order from the Shopify store is going to take into n8n and then it\'s going to log the data."', 'Repeats the explanation just given'),
 (111.9, 121.9, '3 s silence + "So we have, I\'m…"', 'Dead air + false start'),
 (123.9, 127.1, '"Let\'s see what kind of product I want to add. I want to add this."', 'Thinking aloud while clicking'),
 (132.0, 137.45, '3.5 s silence + "So once I add the product, I want to call it,"', 'Dead air + retake'),
 (139.8, 151.2, '"Once I mark as paid." + 7 s silence', 'False start + dead air'),
 (153.7, 171.3, '"So I\'m going to create an order now. So execute this workflow and create an order." + silences', 'Said three times; one clean take kept'),
 (176.0, 181.4, '4 s silence + "So, all right."', 'Dead air + filler'),
 (183.4, 184.75, '"It takes in the order that we want."', 'Repeated in the next sentence'),
 (270.0, 282.1, '"So this AI is going to just predict when this particular product is going to run out of stock and when it should be reordered…"', 'Restates the sentence before it'),
 (289.2, 292.0, '"not to not to allow our"', 'Stumble: now "and also not to lose any product…"'),
 (296.2, 299.9, '"So this is how this second workflow does."', 'Filler recap'),
 (364.6, 369.7, '5 s silence while it runs', 'Dead air'),
 (403.5, 406.0, '"So here is the details."', 'Said twice'),
 (419.5, 422.0, '"We also have low for this and we also have low for this."', 'Repetition'),
 (425.9, 427.8, '"and at velocity of so"', 'Stumble'),
 (435.2, 438.2, '"So what does this third workflow does is that."', 'False start'),
 (470.2, 478.9, '"They don\'t have to look at the highlighted product and then they are able to know this particular product is going out of stock and is not going to."', 'Muddled retake; the next sentence says it cleanly'),
 (511.4, 514.5, '"So this is the third workflow and that is how it\'s going to work."', 'Filler recap'),
 (548.0, 554.1, '"So once you buy basically by the predicted by divided you\'ll be using that to predict."', 'Garbled sentence; the filter is shown on screen'),
 (584.5, 587.1, '"So basically that is why we have these three items."', 'Repeats the line before'),
 (607.1, 611.0, '"So these are the SKU entering the restock windows."', 'Repeats the line before'),
 (617.0, 617.9, '"So here now"', 'False start'),
 (670.0, 681.2, '"So here is this workflow and I hope we got what I\'ve explained and I will see in the next one."', 'Outro: replaced by the CTA'),
 (698.0, 700.0, '"Bye."', 'Tail'),
]
def complement(cuts, a=0.0, b=END):
    out, t = [], a
    for x, y, *_ in sorted(cuts):
        if x > t: out.append([t, x])
        t = max(t, y)
    if t < b: out.append([t, b])
    return out
SHORT = [[4.6, 21.5], [28.05, 36.1], [36.2, 40.3], [50.3, 62.8], [64.2, 69.6], [231.0, 236.2], [262.0, 269.7],
         [440.4, 443.9], [453.1, 458.3], [601.6, 607.0], [634.05, 636.7], [645.6, 650.9], [657.3, 660.65], [662.1, 664.7], [691.0, 697.95]]
MID = sorted(SHORT + [[44.2, 49.3], [69.9, 74.7], [108.0, 112.0], [171.3, 176.1], [194.5, 199.8], [241.5, 248.0], [352.9, 358.2],
                      [407.4, 415.7], [478.9, 486.4], [587.1, 599.3]])
# paid-ad cut (30-45 s): pain -> the system -> what it predicts -> the alert -> results -> book a call
AD = [[4.6, 21.5], [36.2, 40.3], [262.0, 269.7], [601.6, 607.0], [645.6, 650.9], [657.3, 660.65], [662.1, 664.7], [691.0, 696.95]]
plan = {'full': complement(CUTS), 'mid': MID, 'short': SHORT, 'ad': AD, 'cuts': [list(c) for c in CUTS]}
json.dump(plan, open('src/inv/plan.json', 'w'), indent=1)
for k in ('ad', 'short', 'mid', 'full'):
    ws = [w for w in A if any(a <= w['s'] < b for a, b in plan[k])]
    print(f'== {k}: {len(ws)} words, ~{sum(w["e"] - w["s"] for w in ws):.0f}s of word audio')
    if k != 'full':
        for a, b in plan[k]: print('   ', ' '.join(w['w'] for w in A if a <= w['s'] < b))
