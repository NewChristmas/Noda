---
'noda-ui': patch
---

AI components hold up with long texts, large numbers and a 320 px screen.

- **Trace** and everything built on it (Chain of Thought, Task, Plan, Queue, Subagent, Terminal, Test Results): a long description no longer runs off the screen and hides the title, and a running title that does not fit ends with "…".
- **Inline Citation:** an address without `https://`, or one that is not an address, no longer crashes the page.
- **Subagent:** an empty `tools` list no longer draws a "0".
- **Plan:** a failed step has a warning icon instead of a red check mark.
- **Prompt Input:** actions that don't fit go to a second row instead of under the send button. The corners of the compact layout no longer grow with the text: 24 px at most.
- **Checkpoint, Marker:** a long label wraps, and the Restore button stays on the screen.
- **Chat Tool:** the question of an approval no longer runs under its buttons: on a narrow screen they go below it. The card has the 20 px corners of Card, and the blocks inside have 12 px.
- **Chat List View:** a long date no longer squeezes the title out.
- **File Tree:** the actions next to a file stay on the screen.
- **Markdown:** long words wrap, numbers of three digits and more stay inside the list, and a wide table can be scrolled with the keyboard.
- **Chat Message:** on a narrow screen the actions go under the time instead of off the screen.
- **Chat Conversation, Chat Loader, Chat Message Actions, Chat Source, Code Block, Confirmation:** long words and labels wrap or end with "…".
