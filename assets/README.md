# Photos go here

Drop an image at one of these paths (same name, .jpg) and it appears on the site.
Until then, a soft green/pink placeholder shows instead.

| File | Where it shows |
|---|---|
| `profile.jpg` | Homepage hero (portrait, about 4:5) |
| `meantime/building.jpg` | Homepage → In the Meantime, card 1 (Eagle Bookings / KiriShield) |
| `meantime/business.jpg` | Homepage → In the Meantime, card 2 (Twenty1 Studio) |
| `meantime/tech-class.jpg` | Homepage → In the Meantime, card 3 (TechFoundation) |
| `meantime/competition.jpg` | Homepage → In the Meantime, card 4 (ScamSafe / Youth Founders Summit) |
| `projects/<project>/cover.jpg` | Projects → Problem photo, and the homepage project cards (Focus Quest, KiriShield, Twenty1) |
| `projects/<project>/photo-1.jpg` … `photo-4.jpg` | Projects → beside each part of the story (see below) |
| `projects/<project>/video-1.mp4`, `video-2.mp4` | Projects → video-1 is the big full-width one (Development), video-2 sits next to "What's next" |
| `leadership/voi.jpg` | Leadership → Voices of Insight |
| `leadership/msm.jpg` | Leadership → Math & Science Mystery |
| `leadership/ted-ed.jpg` | Leadership → TED-Ed Club |
| `beyond/running.jpg` | Beyond → Running |
| `beyond/content.jpg` | Beyond → Content creation |
| `beyond/collanote.mp4` | Beyond → CollaNote campaign video |
| `beyond/gallery-1.jpg` … `gallery-8.jpg` | Beyond → drifting photo rows (1–4 top row, 5–8 bottom row; even numbers show tall) |
| `leadership/stuco.jpg`, `leadership/clubs.jpg` | Leadership → photo strips (VOI, MSM and TED-Ed strips reuse voi.jpg, msm.jpg, ted-ed.jpg) |

Where each file shows up in a project's story:
cover = Problem (wide) · photo-1 = Idea · photo-2 + photo-3 = Design (side by side, tall) ·
video-1 = Development (full width) · photo-4 = Challenges · video-2 = What's next.

Project folders: `focus-quest`, `kirishield`, `twenty1-studio`, `techfoundation`,
`stuco-platform` (STUCO has photo-1 to photo-3 only, no cover or videos).

Newer, shorter projects only use some slots:
- `scamsafe`: cover.jpg, photo-1.jpg, photo-2.jpg (the result), photo-3.jpg
- `eagle-bookings`: cover.jpg, photo-1.jpg, video-1.mp4
- `go2uni`: cover.jpg, photo-1.jpg

The homepage cards use cover.jpg from kirishield, scamsafe, twenty1-studio and eagle-bookings.

Videos play silently on a loop while they're on screen, so short clips work best
(5–15 seconds, no important sound). Save them as **.mp4** and keep each under ~8 MB:
iPhone .mov files don't play in every browser, and big files make the page slow.
A free way to shrink one: open it in HandBrake, pick the "Fast 1080p30" preset, export as MP4.

Tip: keep each photo under ~500 KB so the site loads fast (export at ~1600px wide).
| `leadership/stuco-g8.jpg`, `stuco-g10.jpg`, `stuco-g11.jpg`, `stuco-g12.jpg` | Leadership → Student Council timeline photo cards (one per year; portrait or landscape both work) |
| `beyond/clip-1.mp4`, `clip-2.mp4`, `clip-3.mp4` … | Beyond → phone screen in "Documenting it all". Vertical 9:16, under ~15 MB each, MP4 (H.264). They play muted, one after another; tap to skip. Add more by listing them in `data-clips` in beyond.html |
