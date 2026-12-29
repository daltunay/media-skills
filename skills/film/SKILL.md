---
name: film
description: Direct a short film from AI clips, so that look, characters, story and sound hold together from shot to shot.
---

# Film

How to direct a film of several shots. How to drive each site is in the tool guides:

| For | Tool | Guide |
| --- | --- | --- |
| Pictures: sheets, master, one per shot | GPT Image. It keeps a drawn style best from a new angle | the `images` skill |
| Moving shots | **Vids**, "animate", for the whole film: one site is enough | `$HOME/.media-skills/skills/video/SKILL.md` |
| Reserve | Flow: when the Vids seconds are used up, or for a shot that needs more than its first picture (last picture too, several references) | same file |
| One piece of music per scene | Flow Music | the `music` skill |
| Joining picture and sound | `cut.py`, below | |

**Why shots stop matching:** the model remembers nothing between clips. Whatever no picture shows, it invents again:
light, sky, line, age, shoes. So every shot of a film gets its own approved picture, and all pictures of a scene come from
one master. The site hardly matters: the same picture and words gave equally good clips in Flow and Vids (tested). Films came out
badly in Flow when one clip had to invent several shots from character sheets, saved characters or not.

## Order of work

Do not start a step before the one above it is right: a fault costs nothing as a picture, credits as a clip.

1. **Story.** A few lines, then a table: scene, what happens, what we feel, shots. The user agrees to it.
2. **Look.** One paragraph in a file (`look.txt`): line, colours, light, time of day, clothes, props. It goes word for
   word into every prompt of the scene.
3. **Characters and props.** A sheet each: front, three-quarter, side, full body, plain background. The user approves the
   faces. A thing someone wears or carries gets **one fixed place, written down for each side**: "slingshot hangs on his chest; from
   behind only a thin cord round the neck". Else it wanders from chest to back between shots.
4. **Master picture of the scene:** very wide, with the place, the light and the character small in it. References: sheets.
5. **One picture per shot,** references: sheets and master. Put them side by side on one board, large, and look for the odd one
   out: faces, clothes, each carried thing, furniture. No shot goes to video without its picture: the one that had none came out with another face and sky.
6. **Rough cut.** The pictures at their planned lengths with the music. Is the story clear without words?
7. **Clips,** a second longer than the shot needs. Then `cut.py`, then look at the joined scene and let the user hear it. Look
   at 4 frames a second of every clip: things change inside a clip too (a ribbon turned red, a sofa became a bench). Film that one
   again with a still camera and the thing named as it must stay.

## Shots

- **One shot, one clip,** 3 to 5 s, its picture as the first frame. You choose every cut yourself. Several shots in one clip
  only for a quick try: it may use one picture twice, skip another and invent the rest.
- Write what happens to things that leave: "rolls out of the picture on the right". Else they come at the camera and grow.
- Say "The light and colours never change between shots", and what is on the character, every time.
- Vary the size: wide, close, detail. The same angle twice in a row looks like a mistake.
- Keep the direction of travel: who rides to the right in one shot rides to the right in the next.
- A real scene needs acting, camera moves and cuts. A picture that only drifts looks like a slide show.
- A picture drawn with the scene's wide view as reference copies its framing: for a close-up crop the wide one, for what someone
  sees leave the picture with that person out.
- Do not name what must not appear. Describe a face by its sheet, never "long nose" or the like: it gets exaggerated.

## Cuts

A cut looks natural when something carries over it. Choose that link for every cut while writing the shots, and draw both
pictures for it: it cannot be added in the edit.

- **Movement:** cut in the middle of one action, and the next shot goes on with it (foot pushes, foot lands).
- **Look:** a face looks at something, then what it sees, then the face again.
- **Shape:** a circle in the middle of one picture, a circle of the same size in the next (marble, wheel, moon). Good for a
  jump in time or place; two or three in a film, more is a trick.
- **Sound:** the next scene is heard before it is seen, or the last one is still heard after.
- Within a scene change both size and angle clearly (30 degrees or more). A small change looks like a mistake.
- Leave a shot when its action is done, before the character slows down or poses. AI clips often start and end with a
  dead half second: cut it off.
- Vary the lengths: long for effort and calm, short for speed and joy. Equal lengths feel like a slide show.
- Straight cuts. A fade only for the end or a real pause.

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
