# Editing by asking

The **Chat** panel lets you change the story by saying what you want: "name all the tracks", "put a delay on the
drums", "add rain under this". Use it for edits that would take many clicks, or when you know what you want but not
where the control is.

![The Chat panel after two requests: two tracks muted and applied straight away, then a deletion waiting with Apply 1 edit and Discard buttons](../site/public/docs/studio/chat.webp)

## Turn it on

The Chat panel uses Mirli's prompt assistant, a small language model, which is **off by default**. Until you
switch it on, the studio has no Chat panel.

1. Open **Settings** and find **Prompt assistant**.
2. Set it to **Local** to run a small model that Mirli manages, or to **External** to use a server you already run,
   such as Ollama or LM Studio.
3. With **Local**, install the assistant's engine and model in the **Prompt assistant** section of the **Models**
   page if Settings says they are missing.
4. Back in the studio, the Chat panel opens on the left. Toggle it with `⌘/Ctrl + T`.

## Ask for an edit

1. Type what you want in the box at the bottom of the panel.
2. Press `Enter` to send (`Shift + Enter` starts a new line).
3. Read the reply. It lists every edit in plain words.

Small edits are applied straight away: muting, soloing, renaming, moving, levels, fades, effects and opening panels.
The reply says *Applied to the studio*, and `⌘/Ctrl + Z` in the studio undoes them like edits you made by hand.

Bigger changes wait for you. A plan that deletes a clip, writes new lines, generates audio or reads lines aloud is
shown first, with deletions marked in red. Press **Apply** (the button shows how many edits, such as **Apply 1 edit**) to carry it out, or **Discard** to
drop it.

The same box answers questions about Mirli. A message that does not ask for a change to the timeline gets an answer
instead of a plan.

## What you can ask for

| Kind of request | Examples |
| --- | --- |
| Change what is there | "mute 1 and 3", "rename the tracks", "move the vocal to the cursor", "delete the last clip", "drop track 2 by 6 dB" |
| Effects | "put a delay on the drums", "add reverb to the vocal" |
| Make something for this story | "add some drums", "put rain under this", "add a bassline on track 2" |
| Describe a whole piece | "a hardcore instrumental where distorted guitars thrash over a double-kick kit" |
| Write lines to be spoken | "write a two-line exchange between the guard and the thief", "read the scene" |
| Work the interface | "show the library", "open the script", "start recording" |

A generated sound arrives the same way as one from the Prompt panel and is listed in the **History** panel beside
it. A whole piece you describe becomes one generated clip on a free track, which you confirm first. Written lines go
into the script, cast to your voices, and are read when you ask.

## How it reads what you say

- **Names are matched by meaning.** "The vocals" finds the track holding a clip called *breathy female vocal hook*.
- **Numbers are track numbers.** "Mute 1 and 3" means tracks 1 and 3, as numbered on the track heads.
- **"Here" and "at the cursor"** mean the playhead. **"These"** and **"the selected ones"** mean your selection.
  Nothing has to be selected.

The assistant can only touch clips and tracks that exist. Anything in its plan that refers to something that is not
there is dropped before you see the plan, and the reply says how many were dropped.

> [!NOTE]
> Changes to the device rack and adding a track cannot be undone, whether you make them by hand or through Chat.
> This part of the studio is still being developed: rely on the kinds of request above rather than on exact
> wording.

## When an AI agent is working

An agent connected to Mirli, such as Claude Code, can edit the story too. While it works, a notice at the top of the
studio says what it is doing, and editing is paused until it finishes; this usually takes seconds. You can still
play, select and undo. When the agent rewrites the story, your undo history is cleared, because the steps in it may
refer to clips that have moved.

Developers: the tools an agent uses are in the [MCP reference](./MCP.md).
