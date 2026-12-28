# The tales for the two Princess Plays

*For the operator. An author sees only the tale of the own Play, and never this page.*

**No tale enters GitHub.** It is fetched from its link onto the operator's machine, and only its hash goes into the authorization.

## Die Erbsenprobe, as text (1545)

1. Open [the transcription, revision 3491274](https://de.wikisource.org/w/index.php?oldid=3491274). The link holds this revision, whatever is changed later.
2. Copy the tale into a file, for example `C:\khai-pages\raw.txt`, saved as UTF-8. What stands around it may come along.
3. Then:

```powershell
node page-images/tale-text.mjs make C:\khai-pages\raw.txt C:\khai-pages\grimm
```

It keeps the tale alone, takes out the page marks, writes `tale.txt` and prints its hash. It refuses a later edition, a cut text and signs that the tale doesn't have.

**A second seat does the same for itself, and the hashes must be equal.** Tech Table can do that, because it has read the page before. That is the proof that nothing was lost in copying. If they differ, stop and compare.

The print has one error, *eine* for *keine*. It stays in the text, and the brief tells the author.

## Prindsessen paa Ærten, as three page images

The library's copy is whole (1543). What is written below about the Andersen pages holds.

---

*The parts about the Grimm pages below are kept as the record of how the pages were found. That copy is torn on two pages and isn't used any more.*

## The Grimm brief names the wrong pages

**The brief says pages 433 to 435. In the print of 1843, *Die Erbsenprobe* stands on pages 441 to 443.** On 433 begins *Die Nixe im Teich*, no. 181. An operator who follows the brief would hand over another tale.

We found it in the copy of the Bavarian State Library, `bsb10109707`, by its searchable text:

| Where | What stands there |
|---|---|
| contents, scan 15 | 181 *Die Nixe im Teich* with 433, 182 *Die Erbsenprobe* with 441 |
| scan 449 | the printed number 433, and the title of no. 181 |
| scan 457 | the printed number 441, the number 182, and the title *Die Erbsenprobe* |
| scan 459 | the end of the tale, "noch heute die Hochzeit feiern" |
| scan 460 | the beginning of no. 183 |

Tech Table has [checked the pages of both books](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/issues/297#issuecomment-8135156698) since, and the numbers are right. A person still looks at each image.

`grimm-play-pages.patch` corrects the three places in the author's brief, on `fda1dbc`, the head of #555. `meeting-pages.patch` corrects the one place in the operator's brief of *The Meeting*, on top of `playhouse-rename/7-meeting.patch`. The Sourcebooks of both cast lenses name the same wrong pages (`patterns/grimm/sourcebook.md` line 76, `patterns/andersen/sourcebook.md` line 44). No test run gets a Sourcebook, so that waits for the next Casting of each lens.

## Which images

| | Grimm Play | Andersen Play |
|---|---|---|
| Tale | *Die Erbsenprobe*, no. 182 | *Prindsessen paa Ærten* |
| Print | *Kinder und Hausmärchen*, second volume, fifth edition, Göttingen 1843 | *Eventyr, fortalte for Børn*, first booklet, Copenhagen 1835 |
| Copy | [Bavarian State Library](https://www.digitale-sammlungen.de/en/view/bsb10109707?page=457), `bsb10109707` | [Royal Danish Library](https://www.kb.dk/e-mat/dod/130014824392.pdf), `130014824392` |
| `page-1.jpg` | page 441, scan 457 | page 42, page 59 of the PDF |
| `page-2.jpg` | page 442, scan 458 | page 43, page 60 of the PDF |
| `page-3.jpg` | page 443, scan 459 | page 44, page 61 of the PDF |
| What else is on them | nothing, as far as the searchable text shows | **above the title on page 42 stands the end of *Lille Claus og store Claus*, four lines in two paragraphs, with a rule below** |

Both are scans by the library that owns the book. The Bavarian library allows non-commercial use. The images are used in one session and never published.

**Cut off everything above the Danish title, down to the rule and with it.** That tale is on the list from which nothing may be borrowed, and the author shouldn't see its end. The printed page number may go with them, because it is written down in `pages.json`.

## How to get them

```powershell
# Grimm, in a new empty folder. The same for scan 00458 as page-2.jpg and 00459 as page-3.jpg
curl.exe -o page-1.jpg "https://api.digitale-sammlungen.de/iiif/image/v2/bsb10109707_00457/full/full/0/default.jpg"
# Andersen, with Poppler (pdftoppm) in the path, in another new empty folder
curl.exe -o 130014824392.pdf "https://www.kb.dk/e-mat/dod/130014824392.pdf"
node page-images/make-andersen.mjs 130014824392.pdf C:\khai-pages\andersen
# look at page-1-whole.jpg, find a y between the rule and the title, and run it again
node page-images/make-andersen.mjs 130014824392.pdf C:\khai-pages\andersen --cut <y>
```

`make-andersen.mjs` cuts off the end of the other tale, takes away the uncut image, and prints the hash of the PDF and of the three images. Keep these lines with `pages.json`.

## How they are checked

1. `node page-images/check-pages.mjs grimm-play <folder> --new` writes an empty `pages.json`.
2. **A person looks at each image,** for the Grimm pages somebody who reads Fraktur, for the Andersen pages somebody who reads Danish in the old print, and fills it in: copy, scan, printed page number, title, the first and last five words of the tale on that page, whether every line can be read, and whether a line of another tale is left. The words come from the image and not from the searchable text.
3. `node page-images/check-pages.mjs grimm-play <folder>` compares this with the table above. It refuses a double page, an image too small or too large, hidden data in the file, two equal files, and any file too many. It ends with `PASS` and prints the three hashes.
4. Each Play has a folder of its own, `C:\khai-pages\grimm` and `C:\khai-pages\andersen`, because the files have the same names. The same folder goes to `prepare-authorization.mjs` and to `-PagesDir`. `pages.json` never enters the author's room.

The program doesn't read the images. That the right words stand on them, only the person can say. `node --test page-images/check-pages.test.mjs` runs its tests.
