# Palo: mascot concept for PayPal

Palo is built from the double-layered geometry of PayPal's twin-P mark and the stacked silhouette of cards inside a digital wallet, taking its name from the human half of PayPal. By pairing a solid Ink Black foreground slab with an offset Action Blue twin on two grounded feet, the character embodies money moving forward steadily between two sides without ever getting in the way.

## Anatomy

- Silhouette: A flat, architectural dome-topped monolith in Ink Black backed by an identical Action Blue layer offset slightly up and to the right, standing on two short, flat-bottomed, outward-pointing rounded feet with no arms, neck, or outer outline.
- Face: Two vertical Canvas White pill-shaped eye cutouts centered in the upper third of the black foreground body; Palo never gets pupils, eyelids, eyebrows, a mouth, cheeks, or props.
- Proportions: Height-to-width sits at roughly 4:3, with the semicircular crown spanning the top third, the rear blue layer revealing about 10% of body width along the top-right edge, the eyes occupying a quarter of total height, and sturdy feet forming the bottom 15%.
- Colors: Strictly three flat brand tokens with zero gradients, shadows, or grain: Ink Black (#000000) for the main body and feet, Action Blue (#0066ff) for the offset rear layer, and Canvas White (#ffffff) for the eye cutouts, always placed on Canvas White (#ffffff) or Soft Tint (#f5f5f5) surfaces.

## Forms

- **Avatar** (20 to 32 px): Marks Palo-assisted help triggers, wallet tour tips, and compact UI attributions using only the twin-layer domed head and eyes with the feet cropped off.
- **Companion** (48 to 72 px): Anchors empty wallet states, first-run onboarding prompts, and completed transfer headers in full standing silhouette beside concise copy.
- **Spot** (96 to 144 px): Acknowledges consumer milestones such as unlocked cash-back tiers, savings goals, or delivered packages inside airy editorial cards.
- **Standee** (180 to 260 px): Serves as a calm architectural focal point on top-of-funnel consumer campaigns and developer quick-start landing pages without crowding the headline or CTA.

## States

- **Ready**: Default resting state on wallet onboarding cards, helper entry points, and developer portal headers.. Both white eye pills sit tall and centered in the upper third, feet plant evenly on a flat baseline, and the Action Blue rear layer holds its standard 10% up-and-right offset. (mascot/states/1-ready.png)
- **Sending**: Momentary state immediately after a user sends money, splits a pool, or taps to pay.. The black body tilts 6 degrees forward to the right with both eyes shifted half an eye-width right, the trailing left foot lifts slightly off the baseline, and the Action Blue rear layer trails slightly further behind to show crisp forward momentum. (mascot/states/2-sending.png)
- **Checking**: Shown while tracking a package, pulling up merchant offers, or loading a fresh rewards summary.. Both white eyes slide toward the upper-right and shorten vertically by 15% while staying clean pills, the body stands straight on flat feet, and the Action Blue rear layer tightens to a 5% offset for steady focus. (mascot/states/3-checking.png)
- **Settled**: Shown once a payment lands, a direct deposit arrives, or cash back is credited to the wallet.. Both eyes compress vertically to half their resting height into calm horizontal white ovals, both feet anchor squarely on the baseline, and the Action Blue rear layer centers symmetrically above the dome like a thin crown rim. (mascot/states/4-settled.png)
- **Alert**: Used only for benign, actionable wallet nudges such as an incoming money request or an expiring card—never for errors or security blocks.. Both white eyes elongate vertically by 15%, the full figure lifts 6% above the baseline with toes angled slightly downward, and the Action Blue rear layer rises cleanly upward by 14%. (mascot/states/5-alert.png)
- **Waiting**: Shown on quiet empty states such as a fresh activity feed or an unstarted savings goal.. Both white eyes sit 10% lower in the face and slightly narrower than at rest, the body stands completely level on grounded feet, and the Action Blue rear layer tucks tightly against the right flank for an unobtrusive presence. (mascot/states/6-waiting.png)

## Rules

- Keep Palo completely off authentication, security-challenge, bot-block, error, and legal disclosure screens; high-trust system chrome stays strictly illustration-free.
- Never display more than one Palo per viewport or screen so the character stays rare and never competes with balances, merchant marks, or the single primary CTA.
- Enforce a strict minimum size of 20 px for the cropped Avatar form and 48 px for full standing figures so the Action Blue rim and white eyes remain crisp.
- Never overlap Palo with typography, numeric totals, or buttons, and protect a clear-space margin equal to at least half of Palo's body width on every side.
- Keep Palo locked to Ink Black (#000000), Action Blue (#0066ff), and Canvas White (#ffffff); never recolor the rear layer to merchant brand hues or add shadows, outlines, or textures.
- Never dress Palo in seasonal costumes, currency props, or speech bubbles; keep all meaning in the clean silhouette and the direct copy beside it.

## Motion

- Keep Palo completely still for at least 85% of its time on screen, triggering movement only in direct response to a user action or completed transaction state.
- Drive every state transition with PayPal's standard easing (cubic-bezier(0.2, 0, 0, 1)) at 150ms for eye blinks and glances and 250ms for body leans and rear-layer shifts.
- Blink symmetrically once every 5 to 7 seconds during active views by collapsing both white eye pills cleanly to 2px slits and returning to full height within 150ms.
- Never use continuous idle bouncing, rubbery squash-and-stretch, spinning, or confetti hops; Palo shifts crisply along clean axes and settles decisively back onto its feet.

## Scenes

- Peer-to-peer transfer confirmation: A 64 px Companion Palo transitions once from Sending to Settled above the confirmed transfer amount, then holds completely still so the receipt stays scannable.
- Empty savings or pool card: A 56 px Waiting Palo stands inside an airy Soft Tint (#f5f5f5) utility card beside a single short imperative headline and one clean Action Blue link to get started.
- Developer quick-start portal header: A 200 px Ready Standee anchors the open right margin beside concise API and SDK documentation copy, bringing steady warmth to technical surfaces without diluting clarity.
