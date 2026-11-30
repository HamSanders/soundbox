# Make sound effects

Describe a sound on the **SFX** tab of the **Create** panel, make a few takes,
and keep the best one.

## Before you begin

- Download a sound-effects model on the **Models** page.

## Make a sound effect

1. In the sidebar, click **Create**, and then click the **SFX** tab.
2. Optional: to use a different model, click the model name in the prompt box
   and select one. The menu shows each model's licence.
3. In the prompt box, enter a description of the sound: what it is made of, what
   happens to it, and where the listener is. For example, "heavy wooden door
   slamming shut in a cold stone corridor". See
   [Write prompts that work](./GENERATING-PROMPTS.md#describe-a-sound-effect).
4. Optional: to get several takes at once, click **Variations** and select a
   number from 1 to 4.
5. Click **Generate**. The takes appear first in the SFX list while they render.
6. To hear a take, click its row. It plays in the player bar.

## Change the settings

Each settings box in the panel shows its current value. Click a box to change
it. A box appears only when the selected model uses that setting.

| Box | What it changes |
| --- | --- |
| **Duration** | How long the sound should be, in seconds. |
| **Variations** | How many takes to make at once, from 1 to 4. Each one adds to the wait. |
| **Seed** | The random starting point. **Random** by default. |
| **Steps** | How many passes the model makes. More is slower and usually cleaner, up to a point. |
| **CFG scale** | How closely the model follows your words. Too high sounds harsh; too low wanders off. |
| **Negative prompt** | What to steer away from, such as "music, voice, reverb". |
| **Project** | The [project](./LIBRARY.md#file-sounds-into-projects) the new sounds are filed into. |
| **Tags** | Labels such as "impact, wood, ui", to filter by in the library later. |

Each model starts with **Steps** and **CFG scale** values that suit it. Change
them only after the prompt is right.

## Refine a take with a locked seed

The same prompt, model and seed give you the same sound again. To change one
thing at a time, lock the seed of a take you like:

1. In the library, open the take's details and note its **Seed**.
2. In the **Create** panel, click **Seed**.
3. Click the lock icon, and then enter the seed.
4. Change one word of the prompt, and then click **Generate**. The difference
   you hear comes from that word.

![The Seed box open in the Create panel, with the seed locked to 4182](../site/public/docs/making/docs-making-sfx-seed.webp)

With a locked seed and several variations, the first take uses your seed and the
others get new ones. To explore instead, leave the seed on **Random**.

## Keep the best take

Each row in the list has a **⋯** menu with these commands:

- To find a take again, select **Add to favourites**, and then filter the
  library by **Favourites**.
- To name it, select **Rename**.
- To remove a take you do not want, select **Delete**.

To make a variation of an earlier sound, open its full page, click **⋯**, and
select **Reuse prompt**. Its prompt, model and settings go back into the
**Create** panel.

## Fix common problems

**The sound is silent, or nearly.** The model has nothing to go on: an abstract
word, or something it never heard. Describe the physical sound instead; see
[Fix a prompt that does not work](./GENERATING-PROMPTS.md#fix-a-prompt-that-does-not-work).

**The sound is shorter than the duration you set.** Models often leave silence
at the edges, and Mirli trims it. To keep it, turn off **Trim silence** in
**Settings > Sound & files**.

**Generation is much slower than you expect.** Go to **Settings > Performance**.
The line under **Compute device** says whether a GPU was detected and what
generation is running on. "Running on cpu" means your graphics card is not being
used. Developers can find backend details in [audio.cpp](./AUDIOCPP.md).

**Generate is unavailable.** The model is not downloaded yet, or is still
downloading. The line in the panel says which, with a link to the **Models**
page.

## What's next

- [Find and manage your sounds](./LIBRARY.md) in the library.
- [Edit a sound](./LIBRARY-EDITING.md): trim it, reverse it or change its pitch.
- Place sound effects on a timeline in the [studio](./STUDIO.md).
