// Symptom to fix: the list behind Troubleshooting.
//
// These are general notes to start with. They are written from the tooling makers' guides linked under each one.
// The order of the checks, easy ones first, is a judgment call. Change it when the shop floor says otherwise.
//
// To add a problem, copy everything from one { to its matching }, paste it below, and change the words between the quotes.
//
//   problem  what you see on the part or hear at the machine
//   group    the heading it sits under: 'Milling', 'Drilling', 'Tapping' or 'Boring'. A new word makes a new heading
//   machine  'Mill', 'Lathe' or 'Any'
//   checks   look: what to check    why: how it causes the problem    fix: what to do about it
//   from     the guides it came from, each with a name and a link. For your own, write [['Shop floor experience']]
const FIXES = [
  {
    problem: "Chatter when milling",
    group: "Milling",
    machine: "Mill",
    checks: [
      { look: "Is the tool worn?", why: "A dull edge pushes harder, and the push starts the shaking.", fix: "Look at the edges and change the tool if they are worn." },
      { look: "How far does it stick out?", why: "A long tool bends easily and springs back.", fix: "Use the shortest tool that reaches. Try to stay under 3 times the diameter." },
      { look: "Is anything loose?", why: "A part, vise or holder that moves a little will shake a lot.", fix: "Tighten the part and the holder. Support thin or tall parts." },
      { look: "Is the chip too thin?", why: "With high RPM or low feed, the tool rubs instead of cutting and starts to ring.", fix: "Turn the RPM down first. If the chip is still thin, bring the feed up toward what the tool maker lists." },
      { look: "Is it taking too much at once?", why: "A deep or wide cut, or too many teeth in the cut, builds force.", fix: "Take less depth or width, or use fewer flutes." },
      { look: "Does it only happen in corners?", why: "A tool as big as the corner gets buried when it turns.", fix: "Use a smaller end mill so it can roll through the corner." }
    ],
    from: [["Haas mill chatter guide", "https://www.haascnc.com/service/troubleshooting-and-how-to/troubleshooting/mill-chatter---troubleshooting.html"], ["Harvey Tool end mill guide", "https://harveytool.com/resources/troubleshooting-guide"]]
  },
  {
    problem: "Rough finish when milling",
    group: "Milling",
    machine: "Mill",
    checks: [
      { look: "Is the tool worn?", why: "A dull edge tears the metal instead of slicing it.", fix: "Change to a fresh tool for the finish pass." },
      { look: "Is the feed too high?", why: "Each tooth leaves a bigger scallop.", fix: "Lower the feed to the finish range for that tool." },
      { look: "Is the speed too low?", why: "Slow speed can leave a torn surface.", fix: "Raise the RPM, but stay in the tool maker's range." },
      { look: "Do you hear or see chatter?", why: "Chatter leaves its own pattern on the wall.", fix: "Go to the chatter list first." }
    ],
    from: [["Harvey Tool end mill guide", "https://harveytool.com/resources/troubleshooting-guide"]]
  },
  {
    problem: "Burrs after milling",
    group: "Milling",
    machine: "Mill",
    checks: [
      { look: "Is the tool dull?", why: "A dull edge pushes metal over the side instead of cutting it off.", fix: "Change to a sharp tool." },
      { look: "Is it the right tool for the metal?", why: "The wrong cutting angle pushes instead of slices.", fix: "Use a tool made for that material." }
    ],
    from: [["Harvey Tool end mill guide", "https://harveytool.com/resources/troubleshooting-guide"]]
  },
  {
    problem: "End mill keeps breaking",
    group: "Milling",
    machine: "Mill",
    checks: [
      { look: "Is the feed or chip load too high?", why: "Every tooth is taking a bigger bite than it can hold.", fix: "Lower the feed. Check it with Feed per tooth in Shop jobs." },
      { look: "Is the tool too long?", why: "A long tool bends more, and carbide snaps when it bends.", fix: "Use a shorter tool or a shorter flute, or hold it deeper." },
      { look: "Is the tool worn out?", why: "A dull tool needs more force to make the same cut.", fix: "Change it sooner." },
      { look: "Are chips packing in?", why: "Chips with nowhere to go jam the flutes.", fix: "Go to the chip packing list." }
    ],
    from: [["Harvey Tool end mill guide", "https://harveytool.com/resources/troubleshooting-guide"]]
  },
  {
    problem: "End mill edges are chipping",
    group: "Milling",
    machine: "Mill",
    checks: [
      { look: "Is the feed too high going in?", why: "The first hit is the hardest one on the edge.", fix: "Slow the feed as it enters the cut." },
      { look: "Is the feed too high the whole time?", why: "Too much load breaks small pieces off the edge.", fix: "Lower the feed." },
      { look: "Is the part or holder loose?", why: "Movement turns a smooth cut into a string of hits.", fix: "Tighten the vise and the holder." },
      { look: "Is the tool too long?", why: "A springy tool bounces against the cut.", fix: "Hold it shorter." }
    ],
    from: [["Harvey Tool end mill guide", "https://harveytool.com/resources/troubleshooting-guide"]]
  },
  {
    problem: "Chips are packing in the cut",
    group: "Milling",
    machine: "Mill",
    checks: [
      { look: "Is coolant or air reaching the cut?", why: "Chips need something to push them out.", fix: "Aim it at the cut and use more of it." },
      { look: "Too many flutes?", why: "More flutes means less room for chips.", fix: "Use a tool with fewer flutes." },
      { look: "Is the chip load too high?", why: "Bigger chips fill the space faster.", fix: "Lower the feed." }
    ],
    from: [["Harvey Tool end mill guide", "https://harveytool.com/resources/troubleshooting-guide"]]
  },
  {
    problem: "End mill pushes off or wanders",
    group: "Milling",
    machine: "Mill",
    checks: [
      { look: "Is the tool too long?", why: "The cut pushes it sideways, most at the tip.", fix: "Hold it shorter, or lower the feed." },
      { look: "Is there runout?", why: "A tool that swings off center does not cut where you told it to.", fix: "Put an indicator on it. Clean or change the holder or collet." },
      { look: "Would more flutes help?", why: "More flutes usually means a thicker, stiffer core.", fix: "Try more flutes if there is still room for chips." }
    ],
    from: [["Harvey Tool end mill guide", "https://harveytool.com/resources/troubleshooting-guide"]]
  },
  {
    problem: "Drilled hole is too big",
    group: "Drilling",
    machine: "Any",
    checks: [
      { look: "Is the drill longer than it needs to be?", why: "A long drill wobbles before it settles.", fix: "Use the shortest drill that reaches." },
      { look: "Is the drill ground evenly?", why: "If one lip is higher, the drill cuts off center and the hole opens up.", fix: "Change it or have it reground." },
      { look: "Is the chuck or holder good?", why: "A worn chuck lets the drill swing.", fix: "Check the clamping and the holder." },
      { look: "Is it going in too hard?", why: "A hard start lets the tip walk.", fix: "Lower the feed as it enters." }
    ],
    from: [["Mitsubishi Materials drill guide", "https://www.mmc-carbide.com/permanent/courses/68/trouble-shooting.html"], ["Kennametal carbide drill guide", "https://kennametal.com/us/en/resources/technical-tips/holemaking/troubleshooting-solid-carbide-drilling0.html"]]
  },
  {
    problem: "Drilled hole is off location",
    group: "Drilling",
    machine: "Any",
    checks: [
      { look: "Running high speed steel or cobalt? Spot the hole first.", why: "These drills flex, so the tip can walk before it bites. A spot gives it a true place to start.", fix: "Spot every hole that has to hold location. Many carbide drills are made to start on their own, so for those, go by what the drill maker says." },
      { look: "What condition is your spot drill in?", why: "The drill follows the spot, so any error in the spot carries into the hole.", fix: "Check four things. Is it sharp? Is it chipped? Is it running out? Is it sticking out too far? Replace a worn or chipped one, indicate it in the holder, and hold it as short as the job allows." },
      { look: "Is the drill running out?", why: "The tip starts off center and stays there.", fix: "Put an indicator on the drill. For carbide drills, ISCAR wants it within .0008." },
      { look: "Is the part or drill moving?", why: "Anything that shifts moves the hole.", fix: "Tighten the part and hold the drill shorter." },
      { look: "Is it a rough or sloped surface?", why: "The tip slides downhill before it bites.", fix: "Slow the feed 30 to 50 percent going in, or make a flat first." },
      { look: "Is it a long drill?", why: "A long drill bends easily, and a small spot may not hold it.", fix: "Drill a short pilot hole first. Check the point angle your drill maker wants." }
    ],
    from: [["Shop floor experience"], ["ISCAR drill guide", "https://iscar.com/Catalogs/publication-2022/english-1/HOLE_MAKING_CATALOG_INCH_2022/flipview_HOLE_MAKING_CATALOG_INCH_2022_P187-P236/files/basic-html/page47.html"], ["Mitsubishi Materials drill guide", "https://www.mmc-carbide.com/permanent/courses/68/trouble-shooting.html"]]
  },
  {
    problem: "Drill keeps breaking",
    group: "Drilling",
    machine: "Any",
    checks: [
      { look: "Are chips clearing?", why: "Packed chips lock the drill in the hole.", fix: "Peck, or improve the coolant." },
      { look: "Is the feed too high?", why: "The drill twists more than it can take.", fix: "Lower the feed." },
      { look: "Is the part moving?", why: "A part that shifts bends the drill.", fix: "Clamp it tighter." },
      { look: "Is there runout, or is the drill too long?", why: "Both bend the drill on every turn.", fix: "Fix the holder, and use a shorter drill." },
      { look: "Is the point worn?", why: "A worn tip has to be forced in.", fix: "Change it or regrind it." }
    ],
    from: [["ISCAR drill guide", "https://iscar.com/Catalogs/publication-2022/english-1/HOLE_MAKING_CATALOG_INCH_2022/flipview_HOLE_MAKING_CATALOG_INCH_2022_P187-P236/files/basic-html/page47.html"], ["Mitsubishi Materials drill guide", "https://www.mmc-carbide.com/permanent/courses/68/trouble-shooting.html"]]
  },
  {
    problem: "Tap keeps breaking",
    group: "Tapping",
    machine: "Any",
    checks: [
      { look: "Measure the hole. Is it too small or too shallow?", why: "A small hole loads the whole tap, and a shallow one lets it hit bottom.", fix: "Check the drill size in this app. Measure depth from where the hole is full size, not from the drill tip." },
      { look: "Where does it break?", why: "Going in points to alignment. Always at the same depth points to hitting bottom or packed chips. Backing out points to chips or timing.", fix: "Start with the cause that matches." },
      { look: "Is it the right tap for the hole?", why: "A through hole wants chips pushed ahead. A blind hole wants them pulled out.", fix: "Spiral point for through holes, spiral flute for blind holes." },
      { look: "Does the pitch in the program match the tap?", why: "If they do not match, the machine and the tap fight each other.", fix: "Check the pitch, not just the size." },
      { look: "Is there runout, or is the part loose?", why: "The tap gets bent as it turns.", fix: "Check the holder and the clamping." },
      { look: "Is it a forming tap?", why: "It needs a bigger hole than a cutting tap, and plenty of lube.", fix: "Use the Forming tap button for the drill, and confirm it on the tap maker's chart. Do not use one in brittle metal like gray cast iron." }
    ],
    from: [["Protool tap breakage guide", "https://www.protool-ltd.co.uk/blogs/blog/tap-breakage-causes"]]
  },
  {
    problem: "Bore is tapered",
    group: "Boring",
    machine: "Any",
    checks: [
      { look: "Is the edge wearing out before it reaches the end?", why: "Heat and time in the cut wear it down, so the size changes as it goes.", fix: "Put in a fresh insert. Then try a little less speed, or more feed so it spends less time in the cut." },
      { look: "Are the chips under control?", why: "Bad chips add heat and rub the bore.", fix: "Try an insert with a chipbreaker that suits the depth of cut." }
    ],
    from: [["BIG DAISHOWA fine boring tips", "https://www.bigdaishowa.com/en/node/1233"]]
  },
  {
    problem: "Bore is out of round",
    group: "Boring",
    machine: "Any",
    checks: [
      { look: "Was it round before the finish pass?", why: "A single-point finish tool follows the hole it is given. It does not fix it.", fix: "Get the roughed hole round first." },
      { look: "Is clamping bending the part?", why: "It bores round while squeezed, then springs out when you let go.", fix: "Measure it clamped and again unclamped. If it changes, clamp lighter or in a stiffer spot." },
      { look: "Is the wall thin?", why: "The cut pushes the wall away.", fix: "Leave less for the finish pass and use a sharp insert." },
      { look: "Is the tool long or out of balance?", why: "It can whip at speed.", fix: "Slow down, shorten it or balance it." }
    ],
    from: [["BIG DAISHOWA fine boring tips", "https://www.bigdaishowa.com/en/node/1233"]]
  },
  {
    problem: "Bore size keeps changing",
    group: "Boring",
    machine: "Any",
    checks: [
      { look: "Is the last cut the same depth as your test cut?", why: "The tool bends by a different amount when the cut changes.", fix: "Leave the same stock both times. BIG gives this example: leave .020, take .010, measure, adjust, then take the last .010." },
      { look: "Is the holder or pull stud worn?", why: "It does not seat the same way each time.", fix: "Look them over and change worn ones." },
      { look: "Is it sticking out too far?", why: "A long tool makes every small problem bigger at the tip.", fix: "Shorten it." }
    ],
    from: [["BIG DAISHOWA fine boring tips", "https://www.bigdaishowa.com/en/node/1233"]]
  }
];
if (typeof module === 'object') module.exports = FIXES;
