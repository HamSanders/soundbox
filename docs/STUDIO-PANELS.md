# Panels and layout

The studio is made of panels. You choose which ones are open, how big they are, and where they sit. The arrangement
you pick is the same for every story.

## Open and close panels

![The Panels menu open, listing each panel with its shortcut and a tick beside the open ones](../site/public/docs/studio/panels-menu.webp)

There are three ways to open or close a panel, and they always list the same panels:

- the **Panels** menu at the top right, which shows each panel's shortcut beside its name;
- the panel's shortcut, such as `⌘/Ctrl + F` for **Devices**;
- the command palette, `⌘/Ctrl + K`. Type to filter, move with the arrow keys and press `Enter`.

Close a panel with the **X** in its header. If you close everything, the page offers a button that brings the
timeline back.

| Panel | Shortcut | What it is for | Open at the start |
| --- | --- | --- | --- |
| **Chat** | `⌘/Ctrl + T` | Ask for an edit, a script or a sound in words | Yes, when the prompt assistant is on |
| **Script** | `⌘/Ctrl + R` | The lines, their voices and their delivery | Yes (Script Builder only) |
| **Prompt** | `⌘/Ctrl + P` | Describe a sound or music and drop the result onto this timeline | In the Music Builder |
| **Library** | `⌘/Ctrl + B` | Your sounds, to drag onto a lane | In the Script Builder |
| **History** | `⌘/Ctrl + I` | Every prompt you ran into this story and every edit applied from Chat | No |
| **Sample** | `⌘/Ctrl + E` | The selected clip: its waveform, stems and what made it | No; double-click a clip |
| **Devices** | `⌘/Ctrl + F` | The effects on one track | No |
| **MIDI** | `⌘/Ctrl + N` | Play or import notes and place them on a lane | No |
| **Piano roll** | `⌘/Ctrl + O` | The same notes, to edit | No |
| **Logs** | `⌘/Ctrl + G` | What the app was doing while this was made | No |
| **Timeline** | `⌘/Ctrl + L` | The arrangement | Yes |

The **Chat** panel exists only when the prompt assistant is switched on (Settings, **Prompt assistant**; it is off by
default). The **Script** panel exists only in the Script Builder. A Music Builder story can still hold spoken lines:
see [Adding sound](./STUDIO-ADDING.md#write-a-spoken-line).

## Resize and collapse

The column layout has three columns: Chat and Prompt on the left (as two tabs), the Script, Timeline and the panels
under it in the middle, and Library, Sample, History and Logs on the right.

- Drag the divider between two columns to make one wider.
- Drag the divider between two panels in a column to trade height between them. You can also click a divider and use
  the arrow keys.
- The chevron at the left of a panel's header collapses it to its header. Collapsing the timeline keeps playback
  going; closing it stops playback.

In a narrow window the columns stack: left panels first, then the timeline, then the right panels.

## The canvas layout

The canvas turns every open panel into a card you can put anywhere and make any size. Switch to it with the button
beside **Panels**, or under **Layout** in the Panels menu.

| To | Do this |
| --- | --- |
| Move a card | Drag its header. Edges snap to a grid |
| Move or resize without snapping | Hold `Alt` while you drag |
| Resize a card | Drag its right edge, bottom edge or corner |
| Move it one step from the keyboard | Click its header, then use the arrow keys |
| Resize it one step | `Shift` + arrow keys on its header |
| Bring a card to the front | Click anywhere on it |
| Put every card back in columns | Panels → **Tidy the canvas** |

The first time you open the canvas it is laid out like the columns. A panel you open later appears near the top left
of what you are looking at. Positions are remembered for each builder in this browser, so a panel you close and
reopen comes back where it was. Moving the timeline card does not stop playback.

## Panels in their own windows

Any panel can leave the studio for a window of its own, for example to put the mixer and the library on a second
monitor.

1. Drag the panel's header past the edge of the Mirli window and let go, or press the pop-out button (↗) in its
   header. In the column layout, Chat and Prompt leave by the button only.
2. The window opens where you let go, at the size the panel had.

A popped-out panel is the same panel, not a copy: a clip you move in a popped-out timeline moves in the main window
too. Shortcuts pressed in it work as they do in the main window. Popped-out panels are marked ↗ in the Panels menu.

To bring a panel back, press the button in its window's header, close that window, or choose **Put every window
back** from the Panels menu.

> [!NOTE]
> Pop-out windows do not survive a reload; every panel comes back into the page. In a web browser, a pop-up blocker
> can refuse the window. The studio tells you when that happens: allow pop-ups for Mirli and try again. The desktop
> app opens them as normal windows.
