# Next steps for me

## Before showing it to anyone

- [ ] Have a first-language isiZulu speaker read `messages/zu.json` and the isiZulu in `docs/USER_TESTING.md`. The translations were drafted without one. Look closely at the words for route (umzila), report (umbiko) and typical fare (imali evamile), and at locatives such as "e-Khayelitsha", which are built from a template and will not always be natural.
- [ ] Read the code and the README, and change anything I would not say or cannot explain.
- [ ] Capture the screenshots listed in `docs/screenshots/README.md` and add two or three to the README.

## To deploy (accounts needed: GitHub, MongoDB Atlas, Vercel)

- [ ] Follow `docs/DEPLOYMENT.md`. Secrets go in Vercel's settings, never in the repository.
- [ ] Do the checks in step 4 on a real Android phone, and on an iPhone if I can.
- [ ] Add the live link to the README and the GitHub page.

## With real users

- [ ] Recruit 10 to 20 people with `docs/USER_TESTING.md`.
- [ ] After two weeks, run `make stats` and fill in the results tables there and in the README.

## Could not be verified

- Nothing was deployed. The Vercel and Atlas steps were written from documentation and search results, not tried. Check the free tier limits and regions when signing up.
- Offline mode was tested in desktop Chrome with a phone-sized window, not on a real phone, and not in Safari.
- Reuse terms for the City's data: its [terms of use](https://www.capetown.gov.za/General/Terms-of-use-open-data) and open data policy encourage use by the public, but I found no named licence and no wording on redistribution. The full file is not committed, only 13 sample features for tests. If in doubt, ask city.maps@capetown.gov.za.
- The City does not say how old the route data is. Some routes may no longer run.
- The 80% taxi figure in the README comes from the Stats SA 2020 travel survey, seen in search results. The PDF could not be opened here, so check it before quoting it.
