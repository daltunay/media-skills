---
name: music
description: "Make songs, instrumentals, jingles and game or film music, restyle or extend a track, or split it into stems. Google Flow Music, on the user's plan."
---

# Music

| Need | Use |
| --- | --- |
| A song, an instrumental, a jingle, background music; a longer or restyled version; separate tracks (stems) | **Flow Music**, below |
| Music when Flow Music is down or out of credits | Google Vids, `$HOME/.media-skills/skills/video/SKILL.md` |
| A voice reading a text | Google Vids, same file |

What the user names wins, also when the table says otherwise.

About 5 credits a song (measured), out of 10,000 a month. Go ahead without asking up to about 20 songs.
A music video costs far more, about 12.5 credits a second: use the `video` skill.

First read `$HOME/.media-skills/shared/browser.md`: the rules, and the `drive` helper used here.

## Make it

Open `https://www.flowmusic.app/session?side=1` (a new chat; leave the user's own alone), wait 6 seconds.

```js
await p.load(PAGE, `${HOME}/.media-skills/skills/music/scripts/music.js`) // also mutes the page
await p.run(`return await music.credits()`)            // what is left: before, and again at the end
await p.run(`return await music.send(${JSON.stringify(words)})`) // spends at once
await p.run(`return music.state()`)                    // every 5 s until busy is false: 20 to 90 seconds
const file = await p.run(`return await music.save("id from .songs", "mp3")`) // mp3 | wav | m4a
return await p.save(file)
```

You write to the site's own agent, the Producer. Every message says how many and forbids questions, or it makes two
songs or asks back:

> Make exactly one song, no variations, no questions. Instrumental, no vocals, about 30 seconds: warm lo-fi hip hop,
> dusty drums, Rhodes piano, 80 bpm, calm. Title: Night Desk

- Say: style, instruments, mood, tempo, voice (or "no vocals"), length, how it ends, title. No artist names.
- Own words: "Use these lyrics word for word:" with `[Verse]` and `[Chorus]` lines.
- **For a film:** give the moments with times ("0:58 to 1:19 the percussion stops, slow and tender"): two of two pieces followed them
  within some seconds. Ask for all pieces of one film in the same chat: a new chat does not know the earlier song, and "same
  key" then gave another key.
- **Length is only a hint** (30 s asked gave 49 s): cut and fade with ffmpeg. The title can change too: go by id.
- **Change a song:** ask in the same chat, naming it: extend it, replace 0:20 to 0:30, another style, other words.
  If `state().choose` is not 0, it made two takes at no extra cost: `music.choose(0)` keeps both, then save either.
- **Stems:** send `Split the stems for "Title"`, wait for `state().stems`, then `music.save(id, "stems")`: a zip with
  drums, bass, other and vocals as m4a.
- **Start from a file:** `music.field("audio")` (or `"image"`), `p.upload("agent upload", path)`, wait 15 s, then send.
  A track with vocals is refused in some regions: do not try to get around it.

## Before showing it

**Put the song in the chat, with a link to the file and a link to its page:** `$HOME/.media-skills/shared/show.md`.
End with the spending line: "Flow Music: 5 credits spent, 10,495 left".

`ffprobe` the length, check it is not silent (`ffmpeg -af volumedetect`), transcribe sung words if they matter. You
cannot hear it: say so, and give the user the file.
