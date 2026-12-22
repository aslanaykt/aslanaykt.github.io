/* All text comes from the portfolio. Nothing here is invented. */
const BASE = '/';   /* all prototypes live next to this site */
const PROJECTS = [
{
  id: 'still', n: '01', name: 'Still', tag: 'It sees you. It doesn’t keep you.',
  kind: 'Desk companion', field: 'Personal project · interactive media', year: '2026', type: 'Personal project',
  role: 'Solo · concept, interaction design, form and working prototype', theme: 'dark',
  lead: 'STILL is a desk companion that sits beside your laptop. Through your laptop’s camera it notices when you slouch and slouches with you, then guides a short pause to breathe and stretch. Tracking runs on the device, and nothing is kept.',
  hero: 'img/still_hero.jpg', clip: 'video/still.mp4', poster: 'video/still.jpg',
  live: [{ label: 'STILL · live prototype', url: '/still/', frame: 'laptop', note: 'Runs in the browser, tracking on the device. Open it on a laptop with a camera.', allow: 'camera' }],
},
{
  id: 'hola', n: '02', name: 'Hola', tag: 'Not who called. What, and heard.',
  kind: 'Cabin service', field: 'Personal project · cabin interaction', year: '2026', type: 'Personal project',
  role: 'Solo · research, product, interaction design and prototype', theme: 'light',
  lead: 'A seatback keypad tells the crew what a passenger needs, and its light answers once the crew has heard. The crew tablet turns every request into one walk.',
  note: 'Independent student concept, not affiliated with or endorsed by Lufthansa or Airbus.',
  hero: 'img/hola_seat.jpg', clip: 'video/hola.mp4', poster: 'video/hola.jpg',
  live: [{ label: 'HOLA crew tablet · live prototype', url: '/hola/', frame: 'tablet', note: 'Tap any gray seat, then press a button as the passenger. Or press Play demo.' }],
},
{
  id: 'axentra', n: '03', name: 'Axentra', tag: 'The driver never leaves the seat.',
  kind: 'Truck cabin & HMI', field: 'Graduation project · logistics', year: '2025', type: 'Graduation project',
  role: 'Gazi University · product, HMI and working prototype', theme: 'light',
  lead: 'Axentra’s rear module detaches from the truck and works on its own inside the logistics yard. With one command and two confirmations from the cabin, it drives to the trailer, couples it and brings it back. The project designs that handover: the cabin, its screens and safety keys, and every moment where control passes between driver and machine.',
  note: 'Independent student concept, not affiliated with or endorsed by Polestar.',
  hero: 'img/ax_truck.jpg', clip: 'video/axentra.mp4', poster: 'video/axentra.jpg',
  live: [{ label: 'Axentra cabin screens · live prototype', url: BASE + 'axentra/', frame: 'bare', max: 1240, ar: .68, note: 'The buttons on the screen work: pull Module A down on the map, confirm the route, hold to start. Or step through with Next, and switch between the screens of the cabin.' }],
},
{
  id: 'vodoca', n: '04', name: 'Vodoca', tag: 'One glance, then the road.',
  kind: 'Urban e-commuter', field: 'Personal project · micromobility', year: '2025', type: 'Personal project',
  role: 'Product, interface and two working prototypes', theme: 'light',
  lead: 'VODOCA is an electric urban commuter designed together with its interface. A context-aware handlebar display shows only what matters in the moment: speed, the next turn, who is calling. The companion app plans the ride and pairs once; then the phone stays in the pocket.',
  hero: 'img/vo_bike.jpg', clip: 'video/vodoca_h.mp4', poster: 'video/vodoca_h.jpg',
  live: [{ label: 'Handlebar display · live prototype', url: BASE + 'vodoca/handlebar.html', frame: 'bare', max: 1320, ar: .486, note: 'A full ride plays by itself. Click the display to jump to the next moment.' },
         { label: 'Companion app · live prototype', url: BASE + 'vodoca/app.html', frame: 'bare', phone: true, max: 1320, h: 870, note: 'Plan the ride on the phone and send it to the handlebar.' }],
},
{
  id: 'sola', n: '05', name: 'Sola', tag: 'Solar on idle water.',
  kind: 'Floating solar', field: 'Internship idea · energy', year: '2023 · 2026', type: 'Internship idea',
  role: 'Idea from my R&D internship at B-Plas, 2023 · product, light language and working prototype, updated in 2026', theme: 'dark',
  lead: 'SOLA is a floating solar system for lakes and reservoirs: <span class="nb">8-module</span> units join into a field, with a walkway deck for service by boat. Each module carries a light that shows where a problem is, readable from 30 m. The shore unit and tablet explain why, with one dial and one button that work in wet gloves.',
  hero: 'img/so_field.jpg', clip: 'video/sola.mp4', poster: 'video/sola.jpg',
  live: [{ label: 'SOLA tablet · live prototype', url: BASE + 'sola/', frame: 'bare', max: 1320, ar: .658, note: 'One trip out, in four moments. Play the trip, or tap through it.' }],
}];

/* The case pages show the portfolio's own pages, in order, at full resolution.
   [first page, last page, recorded clip shown after this page] */
const BOARDS = { still: [4, 10, 8], hola: [11, 18, 17], axentra: [19, 26, 23], vodoca: [27, 33, 30], sola: [34, 39, 39] };
PROJECTS.forEach(p => { const [a, b, v] = BOARDS[p.id]; p.pages = []; for (let i = a; i <= b; i++) p.pages.push(i); p.vidAfter = v; p.cover = `pg/p${String(a).padStart(2, '0')}`; });

/* Page titles, as printed on each portfolio page */
const TITLES = {
  4: 'Overview', 5: 'We fold slowly, and nobody tells us.', 6: 'From sketch to companion.', 7: 'It slouches when you slouch.', 8: 'Your body, drawn as pixels.', 9: 'No camera? It shows you.', 10: 'Tap its head. The laptop resets.',
  11: 'Overview', 12: 'One light, and nobody knows what it means.', 13: 'From sketch to seat.', 14: 'One touch says what. Light says it was heard.', 15: 'Built into the seat, not stuck on it.', 16: 'Open when the crew can answer.', 17: 'One task, one walk.', 18: 'One light. One walk.',
  19: 'Overview', 20: 'The risky part starts when the truck stops.', 21: 'From sketch to decision.', 22: 'Command at hand.', 23: 'One mission, six screens.', 24: 'One decision. The module does the rest.', 25: 'One decision. One trailer exchange.', 26: 'Handing over control.',
  27: 'Overview', 28: 'The phone is made for looking. A ride is not.', 29: 'From sketch to handlebar.', 30: 'One screen between the hands.', 31: 'Phone to plan, handlebar to ride.', 32: 'One commute, eyes on the road.', 33: 'The phone stays in the pocket.',
  34: 'Overview', 35: 'On water, every check is a boat trip.', 36: 'From sketch to module.', 37: 'Served by boat, guided by light.', 38: 'Light shows where.', 39: 'The screen says why.',
  40: 'Five core tasks, walked through.', 41: 'Measured, fixed, measured again.' };

const GALLERY = { hola: [['img/hola_g1_cabin.jpg','Seat row in the cabin','w'],['img/hola_g2_seat.jpg','The seat',''],['img/hola_g3_keypad.jpg','The keypad, one touch',''],['img/hola_g4_tablet.jpg','The crew tablet in the aisle','w']] };
PROJECTS.forEach(p => { p.gallery = GALLERY[p.id] || null; });

const FLOWS = {
  hola: { h: 'Watch the request reach the crew.', mode: 'one', wh: [2000, 1181], la: 'Crew tablet', steps: [
    ['Press', 'A passenger in 18A presses Help on the seat module.', 'ho_1'],
    ['Prioritize', 'HOLA puts Help first and draws the walk from where you stand.', 'ho_2'],
    ['Accept', 'The module at the seat turns steady. The passenger knows crew is coming.', 'ho_3'],
    ['Done', 'The light goes out and the next task moves up.', 'ho_4'],
    ['New request', 'A new request pulses at the seat and slides into the queue.', 'ho_5'],
    ['Seat belt sign', 'Requests pause on the module. Help always stays open.', 'ho_6'],
    ['Service', 'The tablet rides on the trolley. Only seats that ordered a drink light up.', 'ho_7'],
    ['Row by row', 'No need to ask every passenger, and do-not-disturb seats are passed quietly.', 'ho_8'],
    ['Night flight', 'The cabin dims, the layout stays the same.', 'ho_9']] },
  axentra: { h: 'One mission, and who is in control at each step.', mode: 'one', wh: [1800, 820], la: 'Center screen', steps: [
    ['Command', 'The yard system suggests the next task and shows the route. Module A is docked and ready.', 'ax_1', 'Pulls Module A down on the map to send it.', 'Driver'],
    ['Detach', 'The dock releases, the rear area is checked and Module A drives out toward the lane.', 'ax_2', 'Watches. Can recall or stop at any moment.', 'Module A'],
    ['Drive', 'Module A drives through the yard on its own. A yard camera shows it from outside.', 'ax_3', 'No action needed.', 'Module A'],
    ['Couple', 'Five checks, one by one: kingpin locked, air and power, lights, landing legs raised, brake test.', 'ax_4', 'Sees each check complete.', 'Module A'],
    ['Return', 'Module A brings Trailer 482 out of its bay before turning back toward the truck.', 'ax_5', 'No action needed.', 'Module A'],
    ['Exception', 'Module A stops itself 4 m before a person and explains why. It drives on by itself once the lane is clear.', 'ax_6', 'Chooses Wait or Reroute.', 'Module A · holding']] },
  vodoca: { h: 'Plan on the phone, ride with the handlebar.', mode: 'pair', la: 'Phone', lb: 'Handlebar', steps: [
    ['Pair', 'The same code is now on the handlebar display. Check that they match.', 'vo_1', 'The same code as on the phone. ● on the right grip confirms.'],
    ['Plan', 'Shows how far the battery drops on this trip. Send to handlebar moves the route to the handlebar.', 'vo_2', 'Parked, no route. The battery is the hero.'],
    ['Send', 'Shows exactly what the handlebar will display, then asks to put the phone away.', 'vo_3', 'Sent from the phone: destination on the road, speed 0.'],
    ['Ride', 'One live card. Calls and messages are held; the handlebar does the work.', 'vo_4', 'Next turn on the left wing, speed in the center. The right wing stays dark: nothing to read.'],
    ['Call', 'Waiting for you: 1 call · 1 message. The phone stays in the pocket.', 'vo_5', 'Someone calls: a name appears on the right wing. Ride focus holds it.'],
    ['Stop', 'The handlebar shows the route. Nothing to do here.', 'vo_6', 'Speed 0: the message opens in the center. + / − scroll, ↩ clears.'],
    ['Arrive', 'Opens on stand down, with everything that was held during the ride.', 'vo_7', 'Done. Who tried to reach you, and ● to lock.']] },
  sola: { h: 'One trip out, in four moments.', mode: 'one', wh: [1800, 916], la: 'Tablet · water · shore unit', steps: [
    ['On the bank', 'The shore unit flags M6 and the task lands on the tablet.', 'so_1'],
    ['Locate', 'From the boat, Locate makes M6 pulse white on the water.', 'so_2'],
    ['On the deck', 'At the module, the tablet says what to check. The unit stays quiet.', 'so_3'],
    ['Cleaned', 'Output comes back, the light on the bracket goes dark, the task closes.', 'so_4']] }
};
PROJECTS.forEach(p => { p.flow = FLOWS[p.id] || null; });
FLOWS.still = { h: 'It notices, then it guides. Nothing is kept.', mode: 'one', wh: [2000, 1250], la: 'Screen', lb: 'Companion', steps: [
  ['Beside you', 'The companion sits at the edge of the screen while you work.', 'st_1', 'Hi. I’m STILL. Click me for a two-minute reset.'],
  ['You fold', 'You slouch, and it slouches with you.', 'st_2', 'psst… we’re folding.'],
  ['Get ready', 'First: I learn how you sit. Just stay as you are.', 'st_3'],
  ['Your neutral', 'Sit the way that feels easy. Hold still for a moment. I’m learning your neutral.', 'st_4', 'Sit how you like. I’m learning how you sit.'],
  ['Drift', 'Let the crown of your head rise. Your head has drifted forward. Grow tall, chin slightly in.', 'st_5', 'See? My head drifts forward…'],
  ['Locked', 'Remember how this feels.', 'st_6', 'That’s it. Remember this.'],
  ['Breathe', 'Six breaths a minute. Follow the ring with your shoulders soft.', 'st_7', 'Breathe in with me…']] };
PROJECTS.forEach(p => { p.flow = FLOWS[p.id] || null; });

/* What research says: published findings only (not own tests). Each finding links to its source. */
const RESEARCH = {
  still: { h: 'Why a short reset, and why nothing is kept.', f: [
    ['2,335', 'people across 22 studies: short breaks raise energy and lower fatigue. The effect is small but reliable.', 'Albulescu et al. 2022, PLOS ONE', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC9432722/'],
    ['55%', 'feel uneasy working out in view of their laptop webcam, and more than 6 in 10 worry about webcam privacy.', 'HP webcam survey, 2019', 'https://www.hp.com/us-en/newsroom/press-releases/2019/awareness-of-webcam-hacking.html']],
    so: 'A two-minute reset instead of a long break. The camera image stays in the laptop and nothing is saved.' },
  hola: { h: 'Why the call says what is needed.', f: [
    ['', 'Interviews with flight attendants found that call buttons and interphones get in the way of crew awareness and of passing information on, mainly because of how the devices work.', 'Wong & Neustaedter 2017, CSCW', 'https://doi.org/10.1145/2998181.2998355'],
    ['', 'A follow-up study turned the same interviews into design suggestions for crew communication tools.', 'Singhal, Wong & Neustaedter 2018, IJMHCI', 'https://ideas.repec.org/a/igg/jmhci0/v10y2018i2p31-56.html']],
    so: 'The call says what is needed and reaches the crew tablet, so the crew can set priorities before walking.' },
  axentra: { h: 'Why Recall is a key, and a mission takes two steps.', f: [
    ['1.9–25.7 s', 'is how long drivers took to take back control from automation. The authors advise designing for the whole range, not the average.', 'Eriksson & Stanton 2017, Human Factors', 'https://doi.org/10.1177/0018720816685832'],
    ['', 'Drivers busy with a secondary task, such as reading, took longer to take back control, and their times varied more.', 'Eriksson & Stanton 2017, Human Factors', 'https://doi.org/10.1177/0018720816685832']],
    so: 'Recall is a physical key that is live at any moment. A mission starts only after two confirmations.' },
  vodoca: { h: 'Why the handlebar shows one thing at a time.', f: [
    ['2 s', 'is the longest a single glance away from the road should last, and a whole task should stay under 12 s.', 'NHTSA driver distraction guidelines, 2013', 'https://www.transportation.gov/briefing-room/us-dot-releases-guidelines-minimize-vehicle-distractions'],
    ['', 'In a cycling study, texting had the largest negative effect on riding. Phone calls also lowered speed and peripheral vision.', 'de Waard et al. 2010, Ergonomics', 'https://pubmed.ncbi.nlm.nih.gov/20069479/']],
    so: 'The handlebar shows one item at a time. The phone plans the ride and stays in the pocket.' },
  sola: { h: 'Why one dial and large buttons.', f: [
    ['0', 'wrong presses with gloves when targets followed military sizing (MIL-STD-1472). With gloves, fewer targets were hit on the first try. A small study, 6 people.', 'Touch zone sizing for mobile devices in military applications, 2016', 'https://katalog.lib.cas.cz/KNAV/EdsRecord/edsair,edsair.doi...........9465c900e5780072de7a168d106fd14d'],
    ['1 cm', 'is the smallest target for fast, accurate touch, even with a bare finger.', 'Parhi, Karlson & Bederson 2006, via NN/g', 'https://www.nngroup.com/articles/touch-target-size/']],
    so: 'One dial and large buttons, so the tablet works on the deck in gloves.' }
};
PROJECTS.forEach(p => { p.research = RESEARCH[p.id] || null; });
