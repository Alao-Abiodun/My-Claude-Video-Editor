# AI Sales Assistant (HubSpot chat): social captions

## Instagram (2-min cut)
A customer asked a website chatbot about pricing and it made up a number. That's how you lose a deal.

So I built a sales assistant for a freight company that only answers from their own documents. It sits inside their HubSpot live chat. If the answer isn't in the docs, it doesn't guess. It sends the question to a real person on Slack.

Built with n8n, OpenAI, Pinecone and HubSpot.

Would you let a bot like this talk to your customers?

#aiautomation #n8n #hubspot #chatbot #smallbusiness #rag

## Facebook Reel (2-min cut)
Most chatbots will guess your prices if they don't know them. This one won't.

Before it replies, it reads the company's real price sheets and plan details. Ask it "what's in the Growth plan?" and you get the actual answer, not a made-up one. And when it's not sure, it hands the chat to a human.

Full build is on my page if you want to see how it's wired up.

#aiautomation #chatbot #hubspot #smallbusiness #salestips

## TikTok (full video)
Full build: an AI sales assistant inside HubSpot chat that answers from the company's real docs and pings a human when it isn't sure 👀 n8n + Pinecone + OpenAI. Stay for the Slack part.

#n8n #aiautomation #hubspot #chatbot #techtok

## Facebook group (full video)
Sharing a build I just finished for a freight company.

Their problem: the sales inbox was flooded with the same questions about pricing, plans and contract limits, and a normal chatbot would just guess the answers.

How it works:
1. Their documents sit in a Google Drive folder. On a schedule, n8n splits them into small chunks, turns them into embeddings with OpenAI and stores them in Pinecone.
2. When a customer types in HubSpot chat, a webhook fires. The question gets embedded and Pinecone returns the 5 closest chunks.
3. An AI agent writes the reply using only those chunks. It also returns an "escalate" flag.
4. If escalate is false, the answer goes back to the chat and gets logged in Slack. If it's true, a sales rep gets alerted on Slack with the full question.

The whole walkthrough is in the video. Happy to answer questions about any of the nodes.

#n8n #aiagents #rag #pinecone #openai #hubspot #automation

## Twitter / X thread (2-min cut on tweet 1)

**1/**
Generic chatbots guess prices when they don't know them. In sales, that's a lost deal.

So I built an AI sales assistant for a freight company that only answers from their own documents. Here's how it works 🧵

**2/**
It lives inside their HubSpot live chat. A customer asks "what's in the Growth plan?" and gets the real answer from the company's price sheet, not a made-up one.

**3/**
Step 1: their docs sit in a Google Drive folder. On a schedule, n8n splits them into small chunks, turns them into embeddings with OpenAI and stores them in Pinecone.

**4/**
Step 2: when a customer sends a message, a webhook fires. The question gets embedded the same way, and Pinecone returns the 5 closest chunks.

**5/**
Step 3: an AI agent writes the reply using only those chunks. It also returns one flag: escalate, true or false.

**6/**
False: the answer goes back to the chat and gets logged in Slack.

True: it doesn't guess. A sales rep gets a Slack alert with the full question.

**7/**
Stack: n8n, OpenAI, Pinecone, HubSpot, Slack.

Want something like this for your business? My DMs are open.

## LinkedIn (full video, captions on)
If your website chatbot doesn't know your pricing, it will probably make something up. For a sales team, that's a lost deal and a customer who stops trusting you.

I recently built an AI sales assistant for a freight visibility company to fix exactly that.

It lives in their HubSpot live chat and answers using only the company's own documents: plans, pricing, onboarding details. When a question isn't covered, it doesn't guess. It sends the full question to a sales rep on Slack so a person can step in.

Every answer is also logged, so the team can see what customers are asking and what the bot said.

Stack: n8n, OpenAI, Pinecone, HubSpot, Slack.

The video walks through the whole build, from the flow map to a live test.

If you'd like something like this for your business, send me a message and we can talk through it.

#AIAutomation #n8n #HubSpot #SalesOps #RAG
