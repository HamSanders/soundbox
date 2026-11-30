# Keyboard shortcuts

Every studio shortcut in one table. On Windows and Linux, `⌘/Ctrl` means `Ctrl`; on a Mac it means `⌘`. The *main
clip* is the selected clip you clicked without `Shift` (see [Arranging clips](./STUDIO-TIMELINE.md#select-clips)).
Press `?` anywhere outside a text box to see a shorter list inside the app.

![The Keyboard shortcuts sheet that opens when you press the question mark key](../site/public/docs/studio/shortcuts.webp)

| Keys | What it does | Where |
| --- | --- | --- |
| `?` | Show the shortcut sheet | Anywhere outside a text box |
| `⌘/Ctrl + K` | Command palette: open and close panels | Studio |
| `⌘/Ctrl + T` | Chat panel (when the prompt assistant is on) | Studio |
| `⌘/Ctrl + R` | Script panel (Script Builder) | Studio |
| `⌘/Ctrl + P` | Prompt panel | Studio |
| `⌘/Ctrl + B` | Library panel | Studio |
| `⌘/Ctrl + I` | History panel | Studio |
| `⌘/Ctrl + E` | Sample panel | Studio |
| `⌘/Ctrl + F` | Devices panel | Studio |
| `⌘/Ctrl + N` | MIDI panel | Studio |
| `⌘/Ctrl + O` | Piano roll | Studio |
| `⌘/Ctrl + G` | Logs panel | Studio |
| `⌘/Ctrl + L` | Timeline | Studio |
| `Space` | Play or stop | Timeline |
| `⌘/Ctrl + Z` | Undo | Timeline |
| `⌘/Ctrl + Y` or `⌘/Ctrl + Shift + Z` | Redo | Timeline |
| `⌘/Ctrl + A` | Select every clip | Timeline |
| `Escape` | Clear the selection, or disarm the scissors | Timeline (click in it first) |
| `⌘/Ctrl + C` | Copy the main clip | Timeline |
| `⌘/Ctrl + X` | Copy the main clip and delete the whole selection | Timeline |
| `⌘/Ctrl + V` | Paste at the playhead, on the copied clip's lane | Timeline |
| `⌘/Ctrl + D` | Duplicate the whole selection | Timeline |
| `Delete` or `Backspace` | Delete the whole selection | Timeline |
| `M` | Mute or unmute the main clip | Timeline |
| `S` | Split the main clip at the playhead, when the playhead is inside it | Timeline |
| `Shift` + click | Add a clip to the selection, or take it out | Timeline |
| `Shift` + drag on the ruler | Mark a loop or repaint region | Timeline |
| `Alt` while dragging | Turn snapping off | Timeline, piano roll, canvas |
| `Ctrl` + scroll wheel, or pinch | Zoom around the pointer | Timeline |
| `Shift` + scroll wheel | Scroll sideways through time | Timeline |
| `Shift` while dragging a dial | Finer steps | Device rack |
| Arrow keys on a dial | One step (`Shift` for ten, `Home` and `End` for the ends) | Device rack |
| Arrow keys | Move the selected note a semitone or one grid step | Piano roll |
| `Shift` + arrow keys | Move the selected note an octave or four grid steps | Piano roll |
| `Delete` or `Backspace` | Delete the selected note | Piano roll |
| `A` to `;`, `W` to `P` | Play the on-screen keyboard after clicking it | MIDI panel |
| Arrow keys on a card's header | Move the card one grid step | Canvas layout |
| `Shift` + arrow keys on a card's header | Resize the card one grid step | Canvas layout |
| `Enter` | Send | Chat panel |
| `Shift + Enter` | New line | Chat panel |

## When shortcuts do not fire

- **While you are typing in a text box, the studio's shortcuts are off**, so `⌘/Ctrl + Z` in the script undoes your
  typing and `M` types an M.
- **Holding `Alt` turns the panel shortcuts off**, so `Alt` combinations go to your browser.
- **`Escape` belongs to the timeline.** Click in the timeline before pressing it.
- **While an AI agent is working on the story**, undo, redo, playing and selecting still work. Every other editing
  shortcut waits until it finishes.

Shortcuts pressed in a panel that you popped out into its own window work the same as in the main window.
