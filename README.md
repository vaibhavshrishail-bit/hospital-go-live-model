# What changes at Sonder each time a hospital signs

An interactive page about running a hospital discharge company as its first hospitals go live. Move the signing dates or put in your own price, and it works out when cash arrives, what the work costs, when to hire, and when there are enough patients to test the savings claim.

Independent work built from public information. Not affiliated with Sonder Health, UMC, WellSky or CarePort.

| File | What's in it |
| --- | --- |
| `js/model.js` | All the math |
| `js/data.js` | All the text, and every number I assumed |
| `js/app.js` | The page |
| `agents/contract-intake/` | What I asked Claude to do with a hospital contract, and what came back |
| `docs/` | My CV and cover letter |
| `tools/preview.py` | Draws the picture that shows when the link is shared |
| `test/` | Checks on the math. Run `node --test` |

To open it on your computer, run `npx serve .` in this folder.

## Before you rely on it

- The hours are my estimates. The page shows what happens if they're 30% off.
- I assumed Sonder's operations lead runs go-lives first. You can switch that off.
- The starting price is what UMC pays CarePort. It isn't Sonder's.
- The contract is the version UMC's committee reviewed, not a signed copy.
- Nobody has checked every line of the contract list yet.

I built this with Claude.
