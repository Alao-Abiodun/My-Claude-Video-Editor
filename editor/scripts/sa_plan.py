"""Merged edit plan for "AI Sales-Assistant-HubSpot-chat".
KEEP: ordered voice pieces (src, start, end) on the ORIGINAL clips. I = intro video, B = build video.
Everything not kept is listed as a cut (see cuts())."""
import json, os
SA = '/tmp/claude-0/s/453725175505/scratchpad/sa'
KEEP = [
 # 1 Hook
 ('I', 5.8, 16.4), ('B', 244.5, 254.4),
 # 2 What I built + company
 ('B', 4.7, 34.4), ('B', 37.5, 41.6), ('B', 42.9, 46.6), ('B', 47.2, 52.6), ('B', 54.8, 73.9), ('B', 77.7, 88.4),
 # 3 Why a generic bot fails
 ('B', 216.0, 229.4), ('B', 230.9, 233.5), ('B', 234.8, 238.6), ('B', 240.2, 243.6),
 # 4 The analogy
 ('B', 255.0, 269.2),
 # 5 The flow map (intro)
 ('I', 2.0, 4.7), ('I', 17.4, 20.4), ('I', 23.9, 36.2), ('I', 37.1, 53.8), ('I', 70.8, 82.4), ('I', 83.4, 90.0),
 ('I', 94.9, 98.4), ('I', 100.2, 112.3), ('I', 113.5, 124.4),
 # 6 Build: workflow 1 + what RAG is
 ('B', 270.2, 273.7), ('B', 274.5, 276.5), ('B', 283.9, 291.2),
 ('B', 292.3, 303.1), ('B', 303.5, 310.6), ('B', 315.9, 324.3), ('B', 324.6, 333.9),
 ('B', 340.4, 365.0), ('B', 371.8, 376.2), ('B', 379.9, 382.8), ('B', 393.1, 394.0), ('B', 395.2, 397.4),
 ('B', 406.6, 415.9), ('B', 420.9, 426.2), ('B', 426.4, 446.0), ('B', 446.6, 454.9),
 # 7 Build: workflow 2 retrieval
 ('B', 455.6, 467.0), ('B', 475.2, 478.2), ('B', 481.2, 483.0), ('B', 487.4, 503.2), ('B', 504.3, 511.5),
 ('B', 512.5, 523.4), ('B', 523.6, 533.2), ('B', 537.9, 548.9), ('B', 550.0, 559.9), ('B', 560.6, 562.6),
 # 8 Build: the agent
 ('B', 563.9, 568.9), ('B', 569.9, 572.9), ('B', 575.9, 576.5), ('B', 580.0, 586.5), ('B', 588.6, 597.6),
 ('B', 598.5, 602.6), ('B', 607.5, 612.3), ('B', 617.7, 621.5), ('B', 621.8, 631.1), ('B', 633.5, 638.6),
 ('B', 640.1, 643.6), ('B', 644.4, 647.2), ('B', 649.0, 662.9), ('B', 663.2, 673.4),
 # 9 Result: live answers, Slack log, escalation
 ('B', 89.3, 91.4), ('B', 99.0, 105.3), ('B', 120.5, 123.9), ('B', 130.5, 131.9), ('B', 141.8, 145.2), ('B', 150.0, 160.1),
 ('B', 678.3, 681.6), ('B', 685.0, 689.5), ('B', 689.8, 692.9), ('B', 693.6, 705.6), ('B', 705.7, 716.5),
 ('B', 744.5, 765.9),
 # 10 CTA
 ('B', 776.7, 786.2),
]
# the ~2:15 highlight cut (Instagram, Facebook Reel, Twitter): hook -> analogy -> map in one pass -> live answer -> human hand-off -> CTA
KEEP_SHORT = [
 ('I', 5.8, 16.4), ('B', 244.5, 254.4),
 ('B', 47.2, 52.6), ('B', 54.8, 73.9),
 ('B', 255.0, 269.2),
 ('I', 2.0, 4.7), ('I', 17.4, 20.4), ('I', 23.9, 36.2), ('I', 37.1, 46.0), ('I', 70.8, 82.4), ('I', 94.9, 98.4), ('I', 100.2, 112.3),
 ('B', 120.5, 123.9), ('B', 130.5, 131.9), ('B', 150.0, 160.1),
 ('B', 750.7, 765.9),
 ('B', 776.7, 786.2),
]
CUTS_OF = {'full': None, 'short': None}
def keep(cut='full'): return KEEP if cut == 'full' else KEEP_SHORT
# reasons for the bigger removed stretches (source start time -> reason)
WHY = {
 ('I',0.0):'Moved: this line opens the flow-map scene instead', ('I',2.0):'Moved: opens the flow-map scene',
 ('I',20.4):'3.5 s pause', ('I',53.8):'Repeats the line before ("same model as indexing", said three times)',
 ('I',90.0):'False start ("the AI agents would be the ones who, so after it has...")', ('I',98.4):'1.9 s pause',
 ('I',124.4):'End of clip',
 ('B',0.0):'"Hi everyone": the video opens on the hook instead', ('B',34.4):'Garbled start of sentence', ('B',41.6):'1.3 s pause',
 ('B',46.6):'Pause', ('B',52.6):'2 s pause', ('B',73.9):'"So this is what I\'m going to walk you through and they are"', ('B',88.4):'"basically" + pause',
 ('B',91.4):'False start ("So here is, I\'m going to have a live review on chatbots")', ('B',105.3):'Fumbling while opening the preview + dead air',
 ('B',123.9):'Retake ("in the growth") + 6 s of typing', ('B',131.9):'Dead air + "So here I\'m accessing the question"', ('B',145.2):'5 s wait for the reply (sped through on screen)',
 ('B',160.1):'Walk-through of the run that the build section explains again in full (question, reply, edit node, escalate, Slack)',
 ('B',229.4):'"so it\'s actually so"', ('B',233.5):'Stumble ("it\'s and")', ('B',238.6):'"or what"', ('B',243.6):'Moved: this sentence is the hook',
 ('B',254.4):'', ('B',269.2):'Pause', ('B',273.7):'False start ("So I\'m going to")', ('B',276.5):'Repeats "here is our first workflow"',
 ('B',303.1):'Pause', ('B',310.6):'Repeats the line before ("retrieve the data before it writes anything for you")', ('B',324.3):'',
 ('B',333.9):'Repeats the line before ("write the answer based on the retrieved context, not its own memory")',
 ('B',365.0):'Unclear sentence ("so part of that chunks then we have so it\'s going to chuck into three weights")',
 ('B',376.2):'Said twice ("not going to have like a whole document")', ('B',382.8):'Contradicts the next line ("chunk each of those files into five"); the correct count (5 × 4 = 20) is kept',
 ('B',394.0):'Stumble ("retrieve, a")', ('B',397.4):'Muddled retake ("into five into five")', ('B',415.9):'Repeats "four item blocks"',
 ('B',426.2):'', ('B',446.0):'Pause', ('B',454.9):'', ('B',467.0):'"so here it comes in so the message comes in so yeah we get our event data"',
 ('B',478.2):'Repeats ("so once we extract the conversation")', ('B',483.0):'Stumble ("once you know what is the actual what is the message that was sent")',
 ('B',503.2):'"so so"', ('B',511.5):'', ('B',523.4):'', ('B',533.2):'Repeats ("once it gets into the Pinecone vector store it\'s going to now")',
 ('B',548.9):'Pause', ('B',559.9):'', ('B',562.6):'Pause', ('B',568.9):'', ('B',572.9):'2.5 s pause', ('B',576.5):'False start ("so here we don\'t just have so")',
 ('B',586.5):'"so why"', ('B',597.6):'', ('B',602.6):'Said twice ("it makes a decision from it, and it\'s not just so")', ('B',612.3):'"And the instruction is actually working on that, answering the question" (said more clearly next)',
 ('B',631.1):'Repeats ("so here is the content that was fetched")', ('B',638.6):'Pause', ('B',643.6):'', ('B',647.2):'"so here we have we said"', ('B',662.9):'',
 ('B',673.4):'Moved: the live answer and Slack log are shown in the Result section', ('B',681.6):'Repeated "how long" + typing',
 ('B',692.9):'Pause', ('B',716.5):'Recap of the flow map already covered ("that is how this pipeline works... answer only from the context")',
 ('B',765.9):'"So basically how this is how this workflow works and I hope we understand what I\'ve explained"',
 ('B',786.2):'"let me know and I will see you in the next one, bye" (replaced by the CTA card)',
}
LEN = {'I': 126.06, 'B': 791.27}

def words(src):
    n = 'intro' if src == 'I' else 'build'
    f = f'{SA}/{n}_al.json'
    return json.load(open(f if os.path.exists(f) else f'{SA}/{n}_whisper.json'))

def kept_words(cut='full'):
    W = {s: words(s) for s in 'IB'}; out = []
    for i, (s, a, b) in enumerate(keep(cut)):
        ws = [w for w in W[s] if w['s'] >= a - 0.05 and w['s'] < b - 0.02]
        out.append((i, s, a, b, ws))
    return out

def duration(speed=1.2, cut='full'):
    T = 0; prev = None
    for i, s, a, b, ws in kept_words(cut):
        if prev is not None: T += 0.12
        for j, w in enumerate(ws):
            if j: T += min(max(0, w['s'] - ws[j-1]['e']), 0.25)
            T += w['e'] - w['s']
        prev = i
    return T / speed

def timeline(speed=1.2):
    """(piece index, src, src_time) -> merged time estimate (before the real VO is built)."""
    T = 0; M = []
    for i, s, a, b, ws in kept_words():
        if M: T += 0.12
        for j, w in enumerate(ws):
            if j: T += min(max(0, w['s'] - ws[j-1]['e']), 0.25)
            M.append((s, w['s'], T / speed)); T += w['e'] - w['s']
    return M, T / speed

def cuts():
    """Removed stretches per source video, >= 0.6 s, with the words in them."""
    W = {s: words(s) for s in 'IB'}; res = []
    for s in 'IB':
        ks = sorted((a, b) for x, a, b in KEEP if x == s)
        t = 0.0; gaps = []
        for a, b in ks:
            if a - t >= 0.6: gaps.append((t, a))
            t = max(t, b)
        if LEN[s] - t >= 0.6: gaps.append((t, LEN[s]))
        for a, b in gaps:
            txt = ' '.join(w['w'] for w in W[s] if a <= w['s'] < b - 0.02)
            why = WHY.get((s, round(a, 1)), None)
            if why is None or why == '': why = 'Pause / dead air' if not txt else 'Filler or stumble'
            res.append((s, a, b, txt, why))
    return res

if __name__ == '__main__':
    M, T = timeline()
    print('short est', round(duration(cut='short'), 1))
    print('pieces', len(KEEP), 'est final', round(T, 1), 's =', f'{int(T//60)}:{int(T%60):02d}')
    for s, a, b, txt, why in cuts(): print(s, f'{a:6.1f}-{b:6.1f}', why, '|', txt[:90])
