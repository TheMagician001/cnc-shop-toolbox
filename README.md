# CNC Shop Toolbox

Quick calculators for the shop floor.

Designed by Ricardo Pimentel, a working machinist. **Vibe coded** with Claude.

## What it does

- Solves triangles with a square corner
- Solves triangles without a square corner
- Keeps a history of the triangles you solve, and puts one back with a tap
- Handles common shop jobs
- Works out the Z move to change a countersink diameter
- Turns surface speed into spindle RPM, and back
- Works out table feed and feed per tooth, from RPM or surface speed (SFM)
- Gives hex sizes from flats or corners, with the X and Y of every corner
- Tells you what your calipers should read between two holes
- Checks true position, with bonus tolerance
- Looks up tap drills for inch, metric and pipe threads
- Shows go and no-go pin sizes, and which drills will pass them
- Switches metric threads between millimeters and inches
- Gives outside metric thread sizes for lathe work, classes 6g and 4g6g
- Works out percent of thread for cutting and forming taps
- Inches and mm, both ways, with a history
- Send feedback: opens the phone's share screen with a bug or idea written out
- Code maker: asks one question at a time, like a Mazatrol control, and writes short G-code for a Mazak (EIA) or a Fanuc (first version, still being tested)
- Pilot drill size, and a check of the drill you already have
- Safe first numbers for a carbide end mill, by metal (for reference only)
- Corrects the feed for chip thinning when the stepover is light
- Feed for an inch or metric tap
- Starting speed and feed for HSS drills, by material
- Key size, slot width and milling depth for a keyway, inch and metric
- Squares, pentagons, octagons and more, inside the Hex job
- Explains insert codes, like CNMG 432 or SEKN 1203AFTN, and gives the inch or metric name
- Explains print symbols (GD&T) and how to check each one
- Counterbore, clearance and countersink sizes for cap screws
- Surface finish chart, and what each process usually leaves
- Hardness conversion between Rockwell, Brinell and Vickers
- Sampling: how many parts to check from a lot at level II and AQL 2.5, or any other AQL (for reference only)
- Scientific calculator that shows every step, with inch and millimeter keys and a tappable history
- Troubleshooting for common milling, drilling, tapping and boring problems
- Finds the closest number, letter or fraction drill to a size
- Shows the steps, so you can see why the answer is right

## How to run it

Download the files and open `index.html` in a browser. It works without internet.

## Putting it on a phone

Open the app's web link in the phone's browser, open the browser menu and pick **Add to Home Screen**. After the first visit it also works with no signal.

## What each file does

| File | Job |
| --- | --- |
| `index.html` | The page, its styling and its buttons |
| `trig.js` | The triangle math and the shop jobs |
| `threads.js` | Smallest and largest hole for each thread, from Table 3 |
| `forming.js` | Drill sizes for forming taps |
| `metric.js` | Smallest and largest hole for each metric thread, from Table 12 |
| `outside.js` | Outside metric thread sizes, from Table 13 |
| `balax.js` | Drills for cutting and forming taps, from the Balax charts |
| `fixes.js` | The Troubleshooting list: problems and what to check |
| `inserts.js` | Insert codes |
| `holders.js` | Lathe toolholder codes. Finished but hidden: change `SHOW` to `true` to turn it on |
| `symbols.js` | Print symbols and what they mean |
| `charts.js` | Drill speeds, keyways, cap screws, surface finish and hardness |
| `sampling.js` | Sampling plans: a level II, AQL 2.5 chart, and a general version based on MIL-STD-105E. For reference only |
| `feeds.js` | Safe start, chip thinning and tap feed |
| `macro.js` | Code maker |
| `calc.js` | The scientific calculator |
| `drills.js` | Drill and tap sizes, copied from my Starrett card |
| `sw.js` | Saves a copy on the phone so it works with no signal |
| `manifest.webmanifest` | The app's name and icon for the Home Screen |
| `icon-*.png` | The app's icon in the sizes phones need |

## Please note

Check any number against your print before you cut. For forming taps, confirm the drill on the tap maker's chart.
