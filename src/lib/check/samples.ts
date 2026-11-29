// The drafts the Inspector starts from: one with a claim only the company can allow, and one that is off only in
// colors, font and tone, which a rewrite settles on its own. Kept apart from the component so a test can read them.

/** Off-brand and making a claim, so a person decides. */
export const claimSample = (name: string) => `<section style="background:#ff2d95;color:#ffffff;font-family:'Comic Sans MS';padding:32px;border-radius:0">
  <h1 style="font-size:40px;margin:0">Revolutionize your workflow with ${name}!!!</h1>
  <p>The best AI on the market. Sign up now and 10x everything.</p>
  <a style="display:inline-block;background:#39ff14;color:#000000;padding:12px 20px;text-decoration:none">BUY NOW</a>
</section>`;

/** Off-brand in colors, font and tone, but with nothing a person must approve, so the machine can fix it. */
export const fixableSample = (name: string) => `<section style="background:#ff2d95;color:#ffffff;font-family:'Comic Sans MS';padding:32px;border-radius:0">
  <h1 style="font-size:40px;margin:0">HEY!!! SAY HELLO TO ${name.toUpperCase()}!!!</h1>
  <p>THIS IS WHAT WE DO. TAKE A LOOK!!!</p>
  <a style="display:inline-block;background:#39ff14;color:#000000;padding:12px 20px;text-decoration:none">TAKE A LOOK</a>
</section>`;
