# Show what you made

For every picture, clip, voice or song you give the user, also a draft or a new version, the reply holds three things:

1. **The media itself, in the chat.** Never only a path or "it is in your folder".
2. **A link to the file on this computer:** `[kite.png](file:///full/path/kite.png)`, on Windows `file:///C:/full/path/kite.png`.
3. **A link to its page on the site that made it,** from the table below.

Then the spending line. Several files: these three for each. Save under a name without spaces, and a new name for a new
version: some apps keep showing the old picture under a used name.

## In the chat

Full paths with `/`, on Windows too (`C:/…`), outside code blocks and tables.

| App | Picture | Clip, voice or song |
| --- | --- | --- |
| OpenCode | `![kite](/full/path/kite.png)` | The full path in single backticks, on its own line: it becomes a player with a Play button |
| Codex | `![kite](/full/path/kite.png)` | `![waves](/full/path/waves.mp4)` for a clip; the file link for sound |
| Claude Code | The `SendUserFile` tool when you have it; else open the picture with `Read` | `SendUserFile` when you have it; else the file link, which opens a clip beside the chat |
| Another, or a plain terminal | Try the `![…](…)` form | The file link; offer to open it in the computer's own player |

## Its page

| Made with | Link |
| --- | --- |
| Flow | `await flow.page("title of the tile")`: the clip's own page |
| Flow Music | `.url` in `music.state().songs`: the song's own page |
| Vids | `vids.state().page`: the video file it is in; a single clip or voice has no page |
| ChatGPT or Gemini web page | `.page` from the picture script: the chat it is in |
| `image.py` (`codex` or `agy`) | None: it is made outside the site. Say "no online page" and never invent a link. If the user wants one, make the next picture on the web page |

Flow, Vids, ChatGPT and Gemini links open for the user's own account; a song's page may open for anyone who has the link. Do not share or publish to make a link work for
others. Never give the long signed download address as the link: it stops working after some hours.
