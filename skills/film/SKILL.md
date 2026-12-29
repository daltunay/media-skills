---
name: film
description: Direct a short film from AI clips, so that look, characters, story and sound hold together from shot to shot.
---

# Film

**What works: one approved picture per shot, and each shot filmed alone from that picture.** The model remembers nothing between
clips: whatever no picture shows, it invents again (light, line, age, shoes). What looked bad was one clip that had to invent
several shots from character sheets, also with saved characters.

| For | Tool | Guide |
| --- | --- | --- |
| Pictures: sheets, master, one per shot, corrections | GPT Image: keeps a drawn style best from a new angle | the `images` skill |
| Moving shots, the whole film | **Vids**, "animate", 720p | `$HOME/.media-skills/skills/video/references/many-shots.md` |
| Reserve | Flow, when the Vids seconds are used up or a shot needs its last picture too. As good from the same picture | `$HOME/.media-skills/skills/video/SKILL.md` |
| Music | Flow Music | the `music` skill |
| Joining and checking | `cut.py`, below | |

**Read `$HOME/.media-skills/skills/film/references/prompts.md` before the first prompt:** wording that worked for sheets, pictures, clips and music.

**What it takes,** measured on a film of 2:57 with 54 shots: about 250 of the 500 monthly Vids seconds with tests and retakes, some
70 pictures, 2 songs, half an hour of filming 43 clips. Pictures can use up most of a week's ChatGPT limit: read what is left first
(the ChatGPT page does not show it: then say so). For a first film propose 30 to 60 seconds, 10 to 20 shots.

## Order of work

A fault costs little in a picture and much in a clip, so do not start a step before the one above is right.
**The user decides at the four marked points,** each time with the pictures or film in the chat (`$HOME/.media-skills/shared/show.md`);
decide the rest yourself. At the first point also say the cost of the whole film once (pictures, Vids seconds, songs): a yes covers it, so the
limits for asking in the other guides no longer stop you.

1. **Story** (user). Ask only what you cannot invent: who is it for, what must be in it, what should they feel, any look they love. Then a
   table: scene, what happens, what we feel, shots, and what links each cut to the next. One moment is the heart: give it the most time.
2. **Look and sheets** (user: do the faces fit?). One paragraph in `look.txt`, word for word in every picture prompt. One sheet per
   person and important thing, from all sides. What someone wears or carries gets **one fixed place**, written as one sentence with
   what is seen from behind, or it wanders from chest to back.
3. **Master picture of each scene:** very wide, with the place, the light and the character small in it.
4. **One picture per shot** (user: the board), from sheets and master, showing the moment just before the action. Put all side by side, large:
   `cat s*.png | ffmpeg -f image2pipe -c:v png -i - -vf "scale=480:270,tile=5x8:padding=4" -frames:v 1 board.jpg` (on Windows number the files and use
   `-i s%02d.png`). Look for the odd one out:
   faces, clothes, carried things, furniture, light. Correct one thing at a time; keep the rest.
5. **Music and rough cut:** make the music now, timed to the planned lengths. Then `cut.py` with the pictures and the music. Is the story clear without words?
6. **One scene first,** the heart: film it, cut it, show it. What the user finds there would else be wrong in every scene.
7. **All clips,** a second longer than the shot needs. Look at 4 pictures a second of each: things change inside a clip too (a ribbon turned
   red, a sofa became a bench). Film those again with a still camera and the thing named as it must stay.
8. **Cut, sound, whole film** (user: watch and listen). List what you are unsure of with its minute.

## Shots

- 3 to 5 seconds, one action with an end, one camera move.
- Vary the size: wide, close, detail. The same angle twice in a row looks like a mistake.
- Keep the direction of travel: who rides to the right in one shot rides to the right in the next.
- Real acting, not a drifting picture: hands do something, eyes go somewhere, the face changes.
- A picture drawn with the scene's wide view as reference copies its framing: for a close-up crop the wide one. For what someone sees,
  leave that person's sheet out.

## Cuts

A cut looks natural when something carries over it. Choose that link while writing the shots and draw both pictures for it: it
cannot be added in the edit.

- **Movement:** cut in the middle of one action, and the next shot goes on with it (foot pushes, foot lands).
- **Look:** a face looks at something, then what it sees, then the face again.
- **Shape:** a circle in the middle of one picture, a circle of the same size in the next (marble, wheel, moon). For a jump in time or place.
- **Sound:** the next scene is heard before it is seen, or the last one is still heard after.
- Within a scene change both size and angle clearly (30 degrees or more).
- Leave a shot when its action is done, before anyone slows down or poses. AI clips often start and end with a dead half second: cut it off.
- Vary the lengths: long for effort and calm, short for speed and joy. Equal lengths feel like a slide show.
- Straight cuts. A fade only for the end or a real pause.

## Sound

Each clip invents its own background, so the sound breaks at every cut. Build it in layers:

- **In the clip:** only noises of what we see. Clips differ by 15 dB and more: even them out with `gain` (`ffmpeg -i a.mp4 -af volumedetect -f null -`).
- **Bed:** one long real recording under the whole scene (cicadas, wind, cafe). bigsoundbank.com has free ones; check that the page says CC0. The page
  `…-s1020.html` has its file at `https://bigsoundbank.com/UPLOAD/mp3/1020.mp3`.
- **Music:** one piece per part of the film, not per shot, asked for with times. They come out a second or two off: find the real moment in the file and
  set `at` so that it falls on the cut.
- **Quiet is a choice:** dip the music, keep the bed. Complete silence sounds like a fault.

You cannot hear: say so, and ask the user to judge music and noises.

## Join and check

`python3 $HOME/.media-skills/skills/film/scripts/cut.py CUT.json`; `--help` shows the file. It joins clips or pictures, bed and music, lets noises
overlap each cut, lists cuts where colour or loudness jump, and writes a sheet with both sides of every cut: look at it. A detail
after a wide shot, or a new scene, may jump rightly.

## When something is wrong

| You see | Do |
| --- | --- |
| Another face, age or clothes | That shot had no picture of its own, or its picture was wrong: correct the picture, film again |
| A thing changes place or side | Fixed sentence for front and back in every prompt; for a back view do not name the thing |
| Something you never asked for | Look for it in your own words: naming a thing, even with "no", brings it in |
| A face gets exaggerated | Point to the sheet; never "long nose" or the like |
| Room or things change inside the clip | Still camera, "stays exactly where it is", shorter clip |
| It looks like a slide show | More action in the prompt, shorter and unequal shots, cuts on movement |
| The clip is refused | Costs nothing. Say it more plainly once, then another angle: above all close-ups of children are refused |
| Good clip, bad second | Do not film again: cut around it, or go to the next shot earlier |

## Keep

One folder per film where the user keeps documents: `story.md` (the table), `look.txt`, `sheets/`, `boards/` (`s01a.png`: scene 1, shot a),
`clips/` (`s01a.mp4`, same name), `sound/`, `shots.json`, `CUT.json`. Never overwrite an approved
picture or clip: new version, new name.
