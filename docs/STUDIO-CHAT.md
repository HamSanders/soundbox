# Edit the story with the Chat panel

Change a story by typing what you want, such as "name all the tracks" or "put a delay on the drums". Use it for
edits that would take many clicks, or when you know what you want but not where the control is.

![The Chat panel after two requests: two tracks muted and applied, then a deletion waiting with Apply 1 edit and Discard buttons](../site/public/docs/studio/chat.webp)

## Before you begin

- Turn on the prompt assistant, which is off by default: in **Settings > Prompt assistant & artwork**, in the
  **Prompt assistant** list, select **Local** to run a small model that Mirli manages, or **External** to use a
  server you already run, such as Ollama or LM Studio. With **Local**, if Settings says the engine or model is
  missing, install it under **Prompt assistant** on the **Models** page.

## Ask for an edit

1. In the **Panels** menu, select **Chat**.
2. In the box at the end of the **Chat** panel, enter your request. Refer to tracks by their number, to clips by what
   they are ("the vocals", "the second explosion"), and to the playhead as "here".
3. Press <kbd>Enter</kbd> to send. The reply lists each edit in plain words.
4. If the reply says *Applied to the studio*, the edits are done. To undo them, use **Undo** on the timeline
   toolbar.
5. If the reply waits for you, read the plan. Deletions are marked in red.
6. Click **Apply 1 edit** to carry out the plan, or **Discard** to drop it. The button shows the number of edits.

Muting, soloing, renaming, moving, levels, fades, effects and opening panels are applied straight away. Deleting
or adding clips, writing lines, generating audio and reading lines aloud wait for you to apply them.

If the plan refers to a clip or track that does not exist, that part is dropped and the reply says how many were
dropped. A message that is a question rather than a request gets an answer instead of a plan.

## Examples of requests

| To | Enter |
| --- | --- |
| Change what is there | "mute 1 and 3", "rename the tracks", "drop track 2 by 6 dB", "delete the last clip" |
| Move audio | "move the vocal to the cursor" |
| Add an effect | "put a delay on the drums", "add reverb to the vocal" |
| Make something for this story | "add some drums", "put rain under this", "add a bassline on track 2" |
| Make a whole piece | "a hardcore instrumental where distorted guitars thrash over a double-kick kit" |
| Write and read lines | "write a two-line exchange between the guard and the thief", "read the scene" |
| Work the interface | "show the library", "open the script", "start recording" |

> [!NOTE]
> Effect changes and new tracks cannot be undone, whether you make them by hand or through Chat.

## What's next

- [Arrange clips on the timeline](./STUDIO-TIMELINE.md) to adjust what Chat placed.
- [Turn a script into a scene](./STUDIO-SCRIPT.md) to write lines by hand.
