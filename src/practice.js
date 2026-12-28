// Original, reproducible exercises. Each has a stable ID distinct from the archive.
import { concepts } from './concepts.js'
import { shuffle } from './shuffle.js'
export function practiceItems() {
  const items = {}
  let key, seed
  function topic(s, i) {
    key = s + '_' + i
    items[key] = []
    seed = key.split('').reduce((a, c) => a * 17 + c.charCodeAt(0), 1) >>> 0
  }
  function add(text, answer, ...wrong) {
    answer = String(answer)
    const choices = [...new Set([answer, ...wrong.map(String)])]
    for (let j = 1; choices.length < 4; j++) {
      const d = Math.max(1, Math.round(Math.abs(Number(answer)) / 12))
      const x = String(Number((Number(answer) + (j % 2 ? 1 : -1) * Math.ceil(j / 2) * d).toFixed(3)))
      if (!Number.isFinite(Number(x))) throw Error(text)
      if (!choices.includes(x)) choices.push(x)
    }
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
    const options = shuffle(choices.slice(0, 4), seed >>> 5)
    const [s, t] = key.split('_')
    items[key].push([s, Number(t), options.indexOf(answer), text, ...options])
  }
  // Use several different solution methods in each maths chapter.
  const maths = [
    (x, y) => {
      add(
        `Find the greatest number that divides ${4 * x + 1} and ${7 * x + 1} leaving remainder 1 in both cases.`,
        x,
      )
      add(
        `Three bells ring at intervals of ${2 * x}, ${3 * x} and ${4 * x} seconds. If they ring together now, after how many seconds will they next coincide?`,
        12 * x,
        6 * x,
        24 * x,
        9 * x,
      )
      add(`What is the remainder when ${x ** 2 + y} is divided by ${x}?`, y % x)
      add(`How many multiples of ${x} lie between 1 and ${x * (x + 9) + 1}?`, x + 9)
    },
    (x, y) => {
      add(`Evaluate √${x * x} + √${y * y} × 3 − 5.`, x + 3 * y - 5)
      add(`Simplify (${x}² − ${y}²) ÷ (${x} + ${y}).`, x - y)
      add(`What is the value of √${x * x * 3} × √12?`, 6 * x, 3 * x, 9 * x, 12 * x)
      add(`Simplify ${x * 9} ÷ 3 + ${y} × (14 − 6) − ${x}.`, 2 * x + y * 8)
    },
    (x, y) => {
      add(
        `A town of ${x * 1000} people grows by 20% and then decreases by 10%. Find its final population.`,
        1080 * x,
        x * 1100,
        x * 1080 + 100,
        x * 980,
      )
      add(
        `A student scored ${x * 17} marks out of ${x * 25}. How many more marks would give a score of 80%?`,
        3 * x,
        2 * x,
        4 * x,
        6 * x,
      )
      add(`If ${x}% of a number is ${x * y}, what is 35% of the number?`, 35 * y)
      add(
        `After a reduction of 15%, a ticket costs ₹${17 * x}. Find its original price in rupees.`,
        20 * x,
      )
    },
    (x, y) => {
      add(
        `A sum of ₹${x * 21} is divided among A, B and C in the ratio 4 ∶ 8 ∶ 9. Find B’s share in rupees.`,
        8 * x,
        4 * x,
        9 * x,
        7 * x,
      )
      add(`Two numbers are in the ratio 5 ∶ 7. Their difference is ${2 * x}. Find their sum.`, 12 * x)
      add(`Find the fourth proportional to ${x}, ${x + 2} and ${x * 3}.`, 3 * (x + 2))
      add(
        `A and B have marbles in the ratio 2 ∶ 3. Adding ${x} marbles to each makes the ratio 3 ∶ 4. How many marbles did B have originally?`,
        3 * x,
        2 * x,
        4 * x,
        5 * x,
      )
    },
    (x, y) => {
      add(
        `The average age of ${x} students is 15. Including a teacher raises the average to 16. Find the teacher’s age in years.`,
        x + 16,
      )
      add(`The average of seven consecutive odd numbers is ${2 * x + 1}. Find the largest.`, 2 * x + 7)
      add(
        `The average weight of 8 boxes is ${x} kg. A box weighing ${x - 3} kg is replaced by one weighing ${x + 13} kg. Find the new average in kg.`,
        x + 2,
      )
      add(
        `The average of five numbers is ${x + 7}. Four of them sum to ${4 * x + 18}. Find the fifth.`,
        x + 17,
      )
    },
    (x, y) => {
      add(
        `An article costing ₹${x * 80} is marked 25% above cost and sold at a 10% discount. Find the profit in rupees.`,
        10 * x,
      )
      add(
        `A trader incurs a 20% loss on selling a fan for ₹${x * 80}. At what price in rupees would she gain 15%?`,
        x * 115,
      )
      add(
        `Two successive discounts of 20% and 25% are allowed on ₹${100 * x}. Find the amount payable in rupees.`,
        x * 60,
      )
      add(`A pen is sold for ₹${x * 12} at a gain of 20%. Find its cost price in rupees.`, x * 10)
    },
    (x, y) => {
      add(
        `Find the difference in rupees between compound and simple interest on ₹${1000 * x} over 2 years at 10% p.a., compounded annually.`,
        10 * x,
      )
      add(
        `At ${y}% simple interest per annum, a sum earns ₹${3 * x * y} in three years. Find the principal in rupees.`,
        100 * x,
      )
      add(
        `What is the interest in rupees on ₹${x * 400} at 5% p.a. compounded annually for 2 years?`,
        41 * x,
        40 * x,
        42 * x,
        44 * x,
      )
      add(
        `In how many years will ₹${100 * x} amount to ₹${x * (100 + 5 * y)} at 5% simple interest per annum?`,
        y,
      )
    },
    (x, y) => {
      add(
        `A vessel has ${5 * x} litres of milk and water in the ratio 4 ∶ 1. How many litres of water must be added for a ratio of 2 ∶ 1?`,
        x,
      )
      add(
        `A invests ₹${x * 300} for 8 months and B invests ₹${x * 200} for 12 months. Their total profit is ₹${x * 160}. Find A’s share in rupees.`,
        x * 80,
      )
      add(
        `Rice costing ₹${x + 24} per kg and ₹${x + 36} per kg is mixed in the ratio 2 ∶ 1. Find the mean price per kg in rupees.`,
        x + 28,
        x + 30,
        x + 32,
        x + 26,
      )
      add(
        `A ${x * 10} litre solution contains 40% salt by volume. How many litres of water must evaporate to make it 50% salt by volume?`,
        x * 2,
        x,
        x * 3,
        x * 4,
      )
    },
    (x, y) => {
      add(
        `A finishes a job in ${3 * x} days and B in ${6 * x} days. In how many days can they complete it together?`,
        2 * x,
      )
      add(
        `An inlet fills a tank in ${x} hours. A drain empties it in ${3 * x} hours. How many minutes will both together take to fill an empty tank?`,
        90 * x,
      )
      add(
        `If 12 workers can lay a road in ${x * 2} days, how many days will 8 workers at the same rate take?`,
        3 * x,
      )
      add(
        `A can do a job in ${x * 4} days. B works twice as fast. B works alone for ${x} days and leaves. How many days must A work to finish it?`,
        x * 2,
      )
    },
    (x, y) => {
      add(
        `A train ${20 * x} m long crosses a pole in ${x} seconds. How many seconds does it take to clear a ${x * 40} m bridge at the same speed?`,
        3 * x,
      )
      add(
        `A boat moves at ${x + 6} km/h downstream and ${x - 2} km/h upstream. Find its speed in still water in km/h.`,
        x + 2,
      )
      add(
        `Two cyclists ride towards each other at 12 and 18 km/h from towns ${x * 15} km apart. After how many minutes will they meet?`,
        30 * x,
      )
      add(`A car covers ${x * 60} km at 40 km/h. How many minutes would it save at 60 km/h?`, 30 * x)
    },
    (x, y) => {
      add(`If a + b = ${x} and ab = ${y}, find a² + b².`, x * x - 2 * y, x * x + 2 * y, x * x - y, x * x)
      add(`Find z if 3(z − ${y}) + 2z = ${5 * x - 3 * y}.`, x)
      add(`If a − b = ${x} and a + b = ${x + 8}, find a² − b².`, x * (x + 8))
      add(`If z + 1/z = ${x}, find z² + 1/z².`, x * x - 2, x * x + 2, x * x, x * x - 1)
    },
    (x, y) => {
      add(
        `Two angles of a triangle are ${x}° and ${x + 30}°. Find the third angle in degrees.`,
        150 - 2 * x,
      )
      add(`A right triangle has legs ${3 * x} cm and ${4 * x} cm. Find the circumradius in mm.`, 25 * x)
      add(
        `The vertex angle of an isosceles triangle is ${x * 2}°. Find one base angle in degrees.`,
        90 - x,
      )
      add(
        `An arc subtends an angle of ${x * 4}° at the centre of a circle. What angle in degrees does the same arc subtend at a point on the major arc?`,
        x * 2,
      )
    },
    (x, y) => {
      add(
        `Find the volume in cm³ of a cylinder of radius 7 cm and height ${x} cm. Take π = 22/7.`,
        154 * x,
      )
      add(`The perimeter of a square is ${x * 4} cm. Find its area in cm².`, x * x)
      add(
        `A cone has height ${x * 3} cm and base radius 7 cm. Find the volume in cm³ using π = 22/7.`,
        154 * x,
      )
      add(
        `Find the total surface area in cm² of a cuboid whose dimensions are ${x} cm, ${y} cm and 4 cm.`,
        2 * (x * y + 4 * x + 4 * y),
      )
    },
    (x, y) => {
      add(`If θ is acute and tan θ = 3/4, find ${5 * x} sin θ + ${5 * y} cos θ.`, 3 * x + 4 * y)
      add(
        `A pole casts a shadow of ${x}√3 metres when the sun’s elevation is 30°. Find the pole’s height in metres.`,
        x,
      )
      add(`Find ${x} sec² A − ${x} tan² A + ${2 * y} sin 30° for acute A.`, x + y)
      add(
        `A ladder of length ${x * 2} m makes an angle of 60° with the ground. How far in metres is its foot from the vertical wall?`,
        x,
      )
    },
    (x, y) => {
      const table = `A bookstore recorded the following sales in units.<table><tr><td>Day</td><td>Mon</td><td>Tue</td><td>Wed</td></tr><tr><td>Fiction</td><td>${x * 2}</td><td>${y * 3}</td><td>${x * 3}</td></tr><tr><td>Travel</td><td>${x}</td><td>${y * 2}</td><td>${x * 2}</td></tr></table>`
      add(table + 'How many books were sold on Monday and Wednesday together?', 8 * x)
      add(
        table + 'How many more fiction books than travel books were sold over the three days?',
        2 * x + y,
      )
      add(table + 'How many fiction books were sold in total?', 5 * x + 3 * y)
      add(table + 'Find total sales across both categories on Tuesday and Wednesday.', 5 * (x + y))
    },
  ]
  maths.forEach((make, i) => {
    topic('q', i)
    for (let n = 0; n < 19; n++) make(n + 8, n + 2)
  })
  topic('r', 4)
  for (const name of ['Ankit', 'Mehul', 'Suraj', 'Rajiv']) {
    add(
      `${name} points to a woman and says, “Her father is the only son of my father.” How is the woman related to ${name}, a man?`,
      'Daughter',
      'Sister',
      'Niece',
      'Mother',
    )
    add(
      `A boy named ${name} is the only son of Nita’s brother. How is Nita related to the boy?`,
      'Paternal aunt',
      'Maternal aunt',
      'Sister',
      'Grandmother',
    )
  }
  topic('r', 5)
  for (let x = 2; x < 20; x++) {
    add(
      `Starting at home, Ria walks ${3 * x} m north, turns right and walks ${4 * x} m. How far is she from home in metres?`,
      5 * x,
      7 * x,
      6 * x,
      x,
    )
    add(
      `Facing west, a man walks ${3 * x} km, turns left for 4 km, then left for ${x} km and finally left for 4 km. How far is he from the start in km?`,
      2 * x,
    )
    add(
      `Dev travels ${x + 7} km south, ${x + 9} km east and ${x + 7} km north. How far must he travel west to return to the start, in km?`,
      x + 9,
    )
  }
  topic('r', 6)
  for (let x = 3; x < 22; x++) {
    add(
      `Anu is ${x} places from the front when counting her own position, and ranks ${x + 5} from the back. How many people are in the queue?`,
      2 * x + 4,
      2 * x + 5,
      2 * x + 6,
      2 * x + 3,
    )
    add(
      `In a class of ${x + 35}, a student ranks ${x * 2} from the top. What is the rank from the bottom if there are no ties?`,
      36 - x,
    )
    add(
      `There are ${x * 3 + 10} people in a row. Mira ranks ${x} from the left and Jyoti ranks ${x + 4} from the right. How many are between them?`,
      x + 6,
    )
  }
  topic('r', 11)
  for (let n = 3; n <= 13; n++) {
    add(
      `A cube is painted on all faces and cut into ${n ** 3} equal little cubes. How many have exactly two painted faces?`,
      12 * (n - 2),
    )
    add(
      `A solid cube with each edge divided into ${n} equal parts is painted on all faces, then cut into unit cubes along all divisions. How many have no paint?`,
      (n - 2) ** 3,
    )
  }
  topic('r', 12)
  for (let x = 2; x < 18; x++) {
    add(
      `There are ${x * 3} heads and ${8 * x} legs among hens and goats on a farm. How many goats are there?`,
      x,
    )
    add(
      `A machine turns 2 into 7, 4 into 13 and 7 into 22 by multiplying by a fixed number and adding a fixed number. What does it turn ${x + 6} into?`,
      3 * (x + 6) + 1,
    )
    add(
      `A drawer contains socks of ${x} colours, 6 of each. How many socks must be drawn blindly to guarantee two of the same colour?`,
      x + 1,
      x,
      2 * x,
      2 * x + 1,
    )
    add(
      `If the first day of a month is Monday, what day is day ${x + 7}?`,
      ...Array.from(
        { length: 4 },
        (_, i) =>
          ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'][
            (x + 6 + i) % 7
          ],
      ),
    )
  }
  topic('e', 8)
  for (const [i, action] of [
    'read the report',
    'repair the machine',
    'open the shop',
    'visit the museum',
    'buy the tickets',
    'write the letter',
    'cook dinner',
    'check the records',
    'pay the rent',
    'take the test',
    'call the office',
    'watch the match',
    'attend the lecture',
    'plant the trees',
    'drive to Pune',
    'finish the work',
    'sell the car',
    'send the parcel',
    'join the team',
    'meet the teacher',
    'study the map',
    'walk home',
    'clean the room',
    'teach the class',
    'book a seat',
  ].entries()) {
    const who = ['Asha', 'Priya', 'Rita', 'Maya', 'Tara'][i % 5]
    if (i % 2)
      add(
        `Choose the correct reported question. ${who} said to me, “Did you ${action}?”`,
        `${who} asked me if I had ${action.replace(/^\S+/, (w) => ({ repair: 'repaired', visit: 'visited', write: 'written', check: 'checked', take: 'taken', watch: 'watched', plant: 'planted', finish: 'finished', send: 'sent', meet: 'met', walk: 'walked', teach: 'taught' })[w])}.`,
        `${who} asked me did I ${action}.`,
        `${who} said me if I ${action}.`,
        `${who} told me whether I will ${action}.`,
      )
    else
      add(
        `Report this statement using the usual tense backshift. ${who} said, “I will ${action} tomorrow.”`,
        `${who} said that she would ${action} the following day.`,
        `${who} said that she had ${action} the previous day.`,
        `${who} said that I will ${action} yesterday.`,
        `${who} said that she would to ${action} the next day.`,
      )
  }
  for (let i = 0; i < 4; i++) {
    topic('m', i)
    for (let x = 4; x < 30; x++) {
      if (i === 0) {
        add(`Find the median of ${x + 7}, ${x}, ${x + 3}, ${x + 8}, ${x + 1}.`, x + 3, x + 1, x + 7, x)
        add(
          `The mode of ${x}, ${x + 3}, n, ${x + 1}, ${x + 2} is ${x + 2}. Find n.`,
          x + 2,
          x + 1,
          x + 3,
          x,
        )
        add(`If the mean of five values is ${x + 3} and four sum to ${x * 4}, find the fifth.`, x + 15)
      } else if (i === 1) {
        add(
          `Values 2, 4 and 6 occur with frequencies ${x}, ${x + 3} and ${x + 6}. Find the cumulative frequency up to and including 4.`,
          x * 2 + 3,
        )
        add(
          `A grouped distribution has class intervals [0,10), [10,20), [20,30) with frequencies ${x}, ${x + 9}, ${x + 6}. Find the midpoint of the modal class.`,
          15,
          5,
          25,
          20,
        )
        add(
          `Out of ${x * 5} observations, the first two of three classes have ${x} and ${x + 2} observations. Find the last class frequency.`,
          3 * x - 2,
        )
      } else if (i === 2) {
        add(
          `A population has variance ${x ** 2}. What is the standard deviation after adding 12 to each observation?`,
          x,
          x + 12,
          x ** 2,
          x ** 2 + 12,
        )
        add(
          `Every observation with population standard deviation ${x} is multiplied by −3. Find the new variance.`,
          9 * x * x,
          x * x,
          3 * x,
          3 * x * x,
        )
        add(
          `Find the population standard deviation of the pair ${x + 3} and ${3 * x + 3}.`,
          x,
          2 * x,
          x * x,
          4 * x,
        )
      } else {
        add(
          `There are ${x} blue and ${x + 1} red balls. A ball is drawn uniformly. Give the probability of blue as a percentage to one decimal place.`,
          +((100 * x) / (2 * x + 1)).toFixed(1),
        )
        add(
          `If the probability of rain is ${2 * x}%, what is the probability of no rain, in percent?`,
          100 - 2 * x,
        )
        add(
          `Tickets are numbered from 1 to ${x * 5}. One is chosen at random. How many outcomes favour a multiple of 5?`,
          x,
        )
      }
    }
  }
  for (const [s, units] of Object.entries(concepts))
    units.forEach((pairs, i) => {
      if (!pairs) return
      topic(s, i)
      const entries = pairs.split('|').map((row) => row.split('='))
      if (entries.length < 9 || entries.some((a) => a.length !== 2)) throw Error(key)
      const hindi = s === 'h',
        instruction = [
          'पर्यायवाची',
          'विलोम',
          'व्याकरणिक अर्थ',
          'मुहावरे का अर्थ',
          'संधि-विच्छेद या समास-विग्रह',
          'वाक्य का उपयुक्त अगला अंश',
        ][i]
      for (const [j, [term, definition]] of entries.entries()) {
        const other = shuffle(
          entries.filter(([a]) => a !== term),
          30 + j,
        ).slice(0, 3)
        add(
          hindi ? `‘${term}’ के लिए सही ${instruction} चुनिए।` : `Which description matches “${term}”?`,
          definition,
          ...other.map((a) => a[1]),
        )
        add(
          hindi
            ? `दिए गए विकल्प का सही जोड़ा चुनिए (${instruction})।\n${definition}`
            : `Identify the term that best matches this description.\n${definition}`,
          term,
          ...other.map((a) => a[0]),
        )
      }
      for (let n = 0; n < 40; n++) {
        const [[a, b], [c, d], [e, f]] = shuffle(entries, 1207 * n + 81).slice(0, 3)
        const left = [a, c, e],
          right = shuffle([b, d, f], 59 * n + 321),
          order = [b, d, f].map((t) => right.indexOf(t) + 1)
        const text =
          (hindi
            ? instruction + ' के अनुसार मिलान कर A, B, C का सही क्रम चुनिए।'
            : 'Match the two columns. Choose the correct order for A, B and C.') +
          '<table>' +
          left
            .map((t, i) => `<tr><td>${'ABC'[i]}. ${t}</td><td>${i + 1}. ${right[i]}</td></tr>`)
            .join('') +
          '</table>'
        const [x, y, z] = order
        add(text, ...[order, [y, x, z], [z, y, x], [x, z, y]].map((row) => row.join(' – ')))
      }
    })
  return items
}
