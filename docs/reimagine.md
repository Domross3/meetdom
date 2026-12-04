# Reimagining the old pages

Status: **ideas only — nothing here is built.** Every existing page still works exactly as before.
The sphere links into them, and the old landing page lives at `/classic`.

For each page: what it was trying to do, then a few forms it could take inside the sphere.
★ marks the one I'd pick.

---

## Site search ("ask about me", `lib/aboutSearch.js`)

**The spirit:** a visitor asks a question in plain words and is pointed to the right part of you.

- ★ **Ask the sphere.** A single input on the panel. The answer isn't a list: the camera turns to the
  station that answers it and lights up the specific object (a course block, a project card, an orb).
  Reuses the existing retrieval layer as-is; only the output changes from links to a camera move.
- **A search box on the plain page.** One Berkshire-style text field ("Search this site:"). Submitting
  wraps the page around the box and dives to the answer.
- **Whispered answers.** Questions you have answered before float in the dome as faint text;
  clicking one flies you there. A browsable FAQ, half-hidden in the stars.

## Course timeline (`/timeline`)

**The spirit:** the whole education in order, with a note on what each class was actually like.

- ★ **Climb the helix.** Scrolling at the timeline station climbs the spiral one semester at a time.
  The current semester's blocks pull out of the helix and open into cards with the long annotation,
  so it reads like a walk upward through the degree.
- **Strata.** Semesters as stacked translucent layers you sink down through, oldest at the bottom,
  with courses embedded in each layer like fossils.
- **A train line.** Semesters as stations along a track; each class is a carriage you can step into.

## Discipline pages (`/discipline/:slug`) and progress toward requirements

**The spirit:** what each field means to you, the courses in it, and how close each requirement is.

- ★ **Land on the orb.** Clicking an orb flies the camera close to it, and its courses orbit as small
  moons with their annotations. Progress becomes a liquid level inside the glass orb (filled =
  requirement met), which keeps the meaning of the old progress bars.
- **Constellations.** Each discipline is a constellation drawn on the dome, one star per course.
  Courses shared across disciplines become stars that two constellations share.
- **Venn in 3D.** The six orbs overlap where courses count toward more than one field, and the overlaps
  are the interesting part: a visible map of how CS, CogSci, and Philosophy feed each other.

## Projects (`/projects`, `/projects/:id`)

**The spirit:** show what you build, with photos, links, and the story behind each one.

- ★ **The card opens into a room.** Clicking a card unfolds it into a small walk-around space: photos
  hung like prints, resources pinned as notes, the status written on the door. The text stays HTML in
  the panel for readability.
- **Workbench.** Every project as a physical object on one long table (a stove for SolStove, a
  shopping cart for Cartwise); the details open in the panel.
- **Keep the 2D detail page.** The card is a doorway; the existing detail page is the room. This is
  what happens today, and it may be the honest answer for content-heavy projects.

## Letters (`/blog`, `/blog/:id`)

**The spirit:** longer thoughts and talks, meant to be read.

- ★ **The letter unfolds.** Clicking a page flies it toward you and it unfolds into a full-width,
  plain-HTML reading view (Times New Roman, like the front page). Reading should never happen in WebGL.
- **A desk drawer.** Letters stacked in a drawer you pull open; the pinned one sits on top.
- **Leave as is.** The pages are already readable; the sphere only needs to be the way in.

## The old landing page (`/classic`): hero, pitch, and song

**The spirit:** a warm introduction plus one human detail (the song).

- ★ **Retire it once you're happy with the sphere.** The About station carries the pitch and the
  headshot, and the Song station carries the song. Keep `/classic` around as an archive until then.
- **Make it the "plain page" for people who prefer it.** Link it from the front page as
  "Text-only version" for anyone who doesn't want 3D.

---

## Smaller ideas worth considering

- A short ambient sound in the sphere (off by default, toggle in the panel).
- Remember the last station per visitor, so returning visitors land where they left off.
- A shareable link per object (`/#timeline/eecs-281`) that flies straight to it.
