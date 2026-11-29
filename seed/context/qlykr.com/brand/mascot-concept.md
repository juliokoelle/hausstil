# Tick: mascot concept for Qlykr

Tick is the hourglass from Qlykr's mark, the same hourglass that marks every time promise on the site. It stands for the one promise customers check first: a preview, usually within the hour.

## Anatomy

- Silhouette: An upright hourglass of square pixels: two triangles meeting at a narrow waist, standing on two square feet.
- Face: Two small square Paper White pixel eyes in the upper triangle; it never gets a mouth, eyebrows, arms or hands.
- Proportions: Sixteen pixels wide and eighteen tall: the hourglass takes sixteen rows, the feet two.
- Colors: Body #2630e0, waist and grains #1f28cc, eyes #f8f9ff; on blue grounds the body turns #f8f9ff with #2630e0 eyes.

## Forms

- **Avatar** (16 to 32 px): Marks Qlykr in chats, emails and app icons.
- **Progress** (32 to 64 px): Shows a build in progress, with sand running while the video renders.
- **Spot** (96 to 160 px): Fills empty states and confirmation screens.
- **Corner block** (48 px): Stands in a section corner among the pixel blocks.

## States

- **Calm**: At rest on a page.. Upright, both eyes level in the upper triangle, a few grains resting at the bottom. (mascot/states/1-calm.png)
- **Building**: While a preview renders.. Eyes drop one pixel to look down; a line of grains runs through the waist into a pile at the bottom. (mascot/states/2-building.png)
- **Ready**: When the preview is done.. Each eye becomes a small upward pixel arc, three pixels wide, like smiling eyes; all grains sit at the bottom. (mascot/states/3-ready.png)
- **Waiting**: While the person is asked something, such as a style.. Both eyes move one pixel up and one to the left; the left foot is lifted by one pixel. (mascot/states/4-waiting.png)
- **Error**: When a site cannot be read or a payment fails.. Each eye becomes a small pixel cross, three by three; the grains at the bottom turn Blush #ffd6db. (mascot/states/5-error.png)
- **Rest**: When nothing has happened for a while.. Eyes closed as two short flat pixel lines; all grains at the bottom. (mascot/states/6-rest.png)

## Rules

- At most one Tick per view
- Never smaller than 16px; below that, use the logo
- Never over text or images
- Tick owns Signal Blue; never recolor it in other hues
- Never give it a mouth, arms or props
- Keep it away from prices and legal text
- On blue grounds, use the white body

## Motion

- At rest 90% of the time; it moves only to report a state
- During a build, grains fall one pixel per frame at a steady pace, never faster
- State changes use cubic-bezier(0.16, 1, 0.3, 1) in 350 ms
- Blinks every 6 to 8 seconds by hiding its eyes for one frame
- It never bounces, spins or wobbles

## Scenes

- Build page: Tick runs its sand while the preview renders and turns to Ready when it is done.
- Email when the preview is ready: Ready Tick next to the line 'Your preview is ready.'
- Error page: Error Tick beside the message and the button to try again.
- Favicon and avatar: Calm Tick at 16 to 32px.
