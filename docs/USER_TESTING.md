# User testing plan

The goal is 10 to 20 real passengers over two weeks. I want to learn whether people can find their route, whether they trust the fare, and whether they bother to report one.

## Who

- People who take a minibus taxi at least twice a week.
- At least half who prefer isiZulu, and a mix of ages and phones.
- Best if several of them use the same routes. A fare needs three phones before the app stops calling it "few reports", so 15 people on 5 routes teaches me more than 15 people on 15 routes.
- The loaded routes are for Cape Town. Testers anywhere else start with "Add a route".

## Before they start

Tell each person what is stored (the list is on the "About and privacy" page), that taking part is voluntary, and that they can delete their reports. Adults only. Do not ask for reports while they are travelling or somewhere it is not safe to take out a phone.

Message for WhatsApp, English:

> Hi! I built a small app that shows what passengers pay for taxis. Could you try it for two weeks and tell me what is confusing? It is free, there is no sign-up, and it does not ask for your name or number. Taking part is up to you, and you can stop at any time.

isiZulu (have a first-language speaker check it first):

> Sawubona! Ngakhe uhlelo olukhombisa ukuthi abagibeli bakhokha malini etekisini. Ungaluzama amasonto amabili bese ungitshela ukuthi yini engacacile? Lumahhala, alikho ukubhalisa, futhi alubuzi igama noma inombolo yakho. Ukubamba iqhaza kukuwe, futhi ungayeka noma nini.

## Tasks to watch (10 minutes each, 5 people)

Say nothing while they try. Write down where they stop or go back.

1. Find the fare for the taxi you took last.
2. Tell the app what you paid.
3. Your friend asks what that taxi costs. Send it to them.
4. Change the language.

| Person | Phone | Language | Task 1 | Task 2 | Task 3 | Task 4 | Notes |
| ------ | ----- | -------- | ------ | ------ | ------ | ------ | ----- |
| P1     |       |          |        |        |        |        |       |

Use P1, P2 and so on. Do not write names in this file.

## Questions afterwards

1. What do you think the big number means? (Ubona ukuthi le nombolo enkulu isho ukuthini?)
2. Would you believe it? Why? (Ungayikholwa? Ngobani?)
3. Which words sounded strange? (Yimaphi amagama azwakale engajwayelekile?)
4. When would you open this again? (Ungaphinde uluvule nini?)

## What I will measure

`make stats` gives the number of phones that reported, how many came back on another day, the routes covered and the language split. It does not count people who only looked, so I ask about that.

| Question                    | Target                                     | Result |
| --------------------------- | ------------------------------------------ | ------ |
| Do people report?           | 10 or more phones                          |        |
| Do they come back?          | 4 or more phones on two days or more       |        |
| Is a fare ever trustworthy? | 3 or more routes with at least 3 phones    |        |
| Is it usable without help?  | 4 of 5 people finish tasks 1 and 2 unaided |        |
