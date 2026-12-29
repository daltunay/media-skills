---
name: film
description: Direct a short film from AI clips, so that look, characters, story and sound hold together from shot to shot.
---

# Film

How to direct a film of several shots. How to drive each site is in the tool guides:

| For | Tool | Guide |
| --- | --- | --- |
| Pictures: sheets, master, one per shot | GPT Image. It keeps a drawn style best from a new angle | the `images` skill |
| Many pictures or trying poses | Nano Banana 3 inside Flow: 0 credits, takes the project's characters; its backgrounds drift more | `$HOME/.media-skills/skills/video/SKILL.md` |
| Moving shots | Flow; Vids when credits run out | same file |
| One piece of music per scene | Flow Music | the `music` skill |
| Joining picture and sound | `cut.py`, below | |

**Why shots stop matching:** the model remembers nothing between clips. Whatever no picture shows, it invents again:
light, sky, line, age, shoes. So every shot of a film gets its own approved picture, and all pictures of a scene come from
one master.

## Order of work

Do not start a step before the one above it is right: a fault costs nothing as a picture, credits as a clip.

1. **Story.** A few lines, then a table: scene, what happens, what we feel, shots. The user agrees to it.
2. **Look.** One paragraph in a file (`look.txt`): line, colours, light, time of day, clothes, props. It goes word for
   word into every prompt of the scene.
3. **Characters and props.** A sheet each: front, three-quarter, side, full body, plain background. The user approves the
   faces. Then make each person a **character in one Flow project**, and make the whole film in that project.
4. **Master picture of the scene:** very wide, with the place, the light and the character small in it. References: sheets.
5. **One picture per shot,** references: sheets and master. Put them side by side on one board and look for the odd one
   out. No shot goes to video without its picture: the one that had none came out with another face and sky.
6. **Rough cut.** The pictures at their planned lengths with the music. Is the story clear without words?
7. **Clips, 360p.** Then `cut.py`, then look at the joined scene and let the user hear it.
8. **Final, 720p,** only after the user likes the draft of the scene.

## Shots

- **Several shots in one clip** (Ingredients, 10 s, 3 or 4 shots): characters plus the picture of each shot, "Shot 1, … as in
  picture h2". Cheap, and the cuts are lively. It may use one picture twice and skip another: replace that shot.
- **One shot alone** (Frames, 4 s): its picture as the first frame. Exact, for a shot that must be right.
- Say "The light and colours never change between shots", and what is on the character, every time.
- Vary the size: wide, close, detail. The same angle twice in a row looks like a mistake.
- Keep the direction of travel: who rides to the right in one shot rides to the right in the next.
- A real scene needs acting, camera moves and cuts. A picture that only drifts looks like a slide show.
- Do not name what must not appear. Describe a face by its sheet, never "long nose" or the like: it gets exaggerated.

## Sound

Each clip invents its own background, so the sound stops and starts at every cut. Build it in layers:

- **In the clip:** only noises of what we see. End its prompt with "only the noises of …, without music and without speech".
- **Bed:** one long real recording under the whole scene (cicadas, wind, room). bigsoundbank.com has free ones (CC0).
- **Music:** one piece for the whole scene, asked for with times ("at 19 seconds: sudden joyful burst"). Times come out a
  second or two off: find the real moment in the file, then set `at` so that it falls on the cut.
- **Quiet is a choice:** dip the music, keep the bed. Complete silence sounds like a fault.

`python3 $HOME/.media-skills/skills/film/scripts/cut.py CUT.json` joins shots, bed and music; `--help` shows the file. Clip noises overlap
each cut, and it lists cuts where colour or loudness jump. A close detail after a wide shot may jump rightly: look.
Clips differ a lot in loudness (15 dB in one scene): even them out with `gain`.

You cannot hear: say so, and ask the user to judge the music and noises.

## Keep

In the film's folder: `look.txt`, the sheets, a folder of pictures per scene, the clips, one CUT.json per scene and the
scene table. Never overwrite an approved picture or clip: new version, new name.
