import { subjects } from './syllabus.js'

// Lesson IDs stay stable when the order or wording changes. The numeric parent
// belongs to the original question bank and the pre-breakdown completion keys.
// Each unit can draw from several parent topics. Null marks extra study material.
const lessons = (parent, entries) => entries.map(([id, name]) => ({ id, name, parent }))
const unit = (name, ...parts) => ({ name, chapters: parts.flat() })

// Maths follows the topic sequence in the supplied Parmar Toppers Batch schedule.
const maths = [
  unit(
    'Percentage & ratio',
    lessons(2, [
      ['percent', 'Percentage basics & fraction conversions'],
      ['successive', 'Successive changes & percentage comparison'],
      ['income', 'Income, expenditure & savings'],
      ['population', 'Population, elections & marks'],
    ]),
    lessons(3, [['ratio', 'Ratio & Proportion']]),
  ),
  unit(
    'Interest & instalments',
    lessons(6, [
      ['si', 'Simple Interest'],
      ['ci', 'Compound Interest'],
      ['interest-gap', 'Difference between CI and SI'],
      ['instalments', 'Instalments & loan repayment'],
    ]),
  ),
  unit(
    'Profit, loss & discount',
    lessons(5, [
      ['profit', 'Profit & Loss'],
      ['weights', 'False weights & dishonest dealers'],
      ['discount', 'Discount & marked price'],
      ['successive-discount', 'Successive discounts'],
    ]),
  ),
  unit(
    'Number system & divisibility',
    lessons(0, [
      ['numbers', 'Number System · types of numbers'],
      ['fractions', 'Fractions & recurring decimals'],
      ['divisibility', 'Divisibility rules'],
      ['factors', 'Prime factorisation & factors'],
      ['remainders', 'Remainders'],
      ['digits', 'Unit digit & cyclicity'],
      ['zeroes', 'Factorials & trailing zeroes'],
      ['hcf', 'HCF & LCM'],
    ]),
  ),
  unit(
    'Averages, mixtures & partnership',
    lessons(4, [
      ['average', 'Average'],
      ['ages', 'Ages & replacement'],
      ['weighted', 'Weighted Average'],
    ]),
    lessons(7, [
      ['alligation', 'Mixture & Alligation'],
      ['dilution', 'Replacement & dilution'],
      ['partnership', 'Partnership'],
    ]),
  ),
  unit(
    'Time & work',
    lessons(8, [
      ['efficiency', 'Time & Work · efficiency'],
      ['alternate', 'Alternate days & combined work'],
      ['wages', 'Work & wages'],
      ['pipes', 'Pipes & cisterns'],
    ]),
  ),
  unit(
    'Speed, time & distance',
    lessons(9, [
      ['speed', 'Speed, Time & Distance'],
      ['relative', 'Relative & average speed'],
      ['trains', 'Problems on trains'],
      ['boats', 'Boats & streams'],
      ['races', 'Races & circular tracks'],
    ]),
  ),
  unit(
    'Data interpretation',
    lessons(14, [
      ['tables', 'Tables & caselets'],
      ['bar-line', 'Bar graphs & line graphs'],
      ['pie', 'Pie charts'],
      ['histograms', 'Histograms & frequency polygons'],
    ]),
  ),
  unit(
    'Algebra & equations',
    lessons(10, [
      ['algebra', 'Algebraic identities'],
      ['factors-poly', 'Polynomials & factorisation'],
      ['linear', 'Linear equations & graphs'],
      ['quadratic', 'Quadratic equations'],
    ]),
  ),
  unit(
    'Surds, indices & simplification',
    lessons(1, [
      ['surds', 'Surds & rationalisation'],
      ['indices', 'Indices & exponents'],
      ['simplify', 'Simplification & BODMAS'],
      ['roots', 'Square roots & cube roots'],
    ]),
  ),
  unit(
    'Plane geometry',
    lessons(11, [
      ['angles', 'Lines & angles'],
      ['triangles', 'Triangles & their centres'],
      ['similarity', 'Congruence & similarity'],
      ['quadrilaterals', 'Quadrilaterals'],
      ['polygons', 'Regular polygons'],
      ['circle', 'Circles, chords & angles'],
      ['tangents', 'Tangents & secants'],
    ]),
  ),
  unit(
    'Mensuration 2D',
    lessons(12, [
      ['area', 'Area & perimeter of triangles'],
      ['quad-area', 'Quadrilaterals & regular polygons'],
      ['sectors', 'Circles, sectors & segments'],
      ['paths', 'Paths & composite figures'],
    ]),
  ),
  unit(
    'Mensuration 3D',
    lessons(12, [
      ['cube', 'Cube & cuboid'],
      ['cone', 'Cylinder, cone & frustum'],
      ['sphere', 'Sphere & hemisphere'],
      ['prism', 'Prism & pyramid'],
      ['recasting', 'Recasting & volume conversion'],
    ]),
  ),
  unit(
    'Trigonometry & applications',
    lessons(13, [
      ['trig', 'Trigonometric ratios & standard angles'],
      ['identity', 'Trigonometric identities'],
      ['complement', 'Complementary angles & radians'],
      ['height', 'Height & Distance'],
    ]),
  ),
  unit(
    'Coordinate geometry',
    lessons(null, [
      ['coordinates', 'Coordinate plane & distance formula'],
      ['midpoint', 'Midpoint & section formula'],
      ['slope', 'Slope & equation of a line'],
    ]),
  ),
  unit(
    'Statistics, sequences & probability',
    lessons(null, [
      ['statistics', 'Statistics · mean, median & mode'],
      ['deviation', 'Range & standard deviation'],
      ['ap', 'Arithmetic progression (AP)'],
      ['gp', 'Geometric progression (GP)'],
      ['hp', 'Harmonic progression (HP)'],
      ['counting', 'Permutation & Combination'],
      ['probability', 'Probability'],
    ]),
  ),
]

const awareness = [
  unit(
    'Ancient History',
    lessons(0, [
      ['prehistory', 'Prehistoric cultures & archaeological sources'],
      ['harappa', 'Indus Valley Civilisation'],
      ['vedic', 'Early & Later Vedic periods'],
      ['faith', 'Buddhism & Jainism'],
      ['magadha', 'Mahajanapadas & the rise of Magadha'],
      ['maurya', 'Mauryan Empire & Ashoka'],
      ['post-maurya', 'Post-Mauryan kingdoms'],
      ['sangam', 'Sangam age & early South India'],
      ['gupta', 'Gupta Empire'],
      ['harsha', 'Harsha & the post-Gupta period'],
    ]),
  ),
  unit(
    'Medieval History',
    lessons(0, [
      ['early-medieval', 'Regional kingdoms & the tripartite struggle'],
      ['cholas', 'Pallavas, Chalukyas & Cholas'],
      ['invasions', 'Arab & Turkish invasions'],
      ['sultanate', 'Delhi Sultanate'],
      ['vijayanagara', 'Vijayanagara & Bahmani kingdoms'],
      ['bhakti', 'Bhakti & Sufi movements'],
      ['mughals', 'Mughal Empire & administration'],
      ['sur', 'Sher Shah Suri & the Sur dynasty'],
      ['marathas', 'Marathas, Sikhs & regional powers'],
    ]),
  ),
  unit(
    'Modern History',
    lessons(0, [
      ['europeans', 'Arrival of European trading companies'],
      ['company', 'Plassey, Buxar & Company rule'],
      ['expansion', 'British expansion & Anglo-Indian wars'],
      ['revenue', 'Land revenue systems & economic impact'],
      ['revolts', 'Tribal & peasant movements'],
      ['revolt-1857', 'Revolt of 1857'],
      ['reform', 'Social & religious reform movements'],
      ['congress', 'Indian National Congress & early nationalism'],
      ['swadeshi', 'Partition of Bengal, Swadeshi & Home Rule'],
      ['gandhi', 'Gandhian movements & satyagraha'],
      ['revolution', 'Revolutionaries, Subhas Chandra Bose & INA'],
      ['acts', 'British Acts, commissions & viceroys'],
      ['freedom', 'Quit India, partition & independence'],
    ]),
  ),
  unit(
    'Physics',
    lessons(4, [
      ['units', 'Units, measurements & dimensions'],
      ['motion', 'Motion, speed & acceleration'],
      ['force', 'Force, Newton’s laws & friction'],
      ['energy', 'Work, energy & power'],
      ['gravity', 'Gravitation & satellites'],
      ['fluids', 'Pressure, fluids & buoyancy'],
      ['heat', 'Heat, temperature & thermodynamics'],
      ['sound', 'Waves & sound'],
      ['light', 'Light, mirrors & lenses'],
      ['electric', 'Current electricity & circuits'],
      ['magnet', 'Magnetism & electromagnetic induction'],
      ['nuclear', 'Atomic & nuclear physics'],
      ['instruments', 'Scientific instruments & everyday physics'],
    ]),
  ),
  unit(
    'Chemistry',
    lessons(4, [
      ['matter', 'States of matter & separation methods'],
      ['atom', 'Atomic structure & isotopes'],
      ['periodic', 'Periodic table'],
      ['bond', 'Chemical bonding & valency'],
      ['reactions', 'Chemical reactions & equations'],
      ['ph', 'Acids, bases, salts & pH'],
      ['metals', 'Metals, non-metals & alloys'],
      ['carbon', 'Carbon compounds & hydrocarbons'],
      ['fuels', 'Fuels & combustion'],
      ['materials', 'Polymers, fertilisers & everyday chemicals'],
      ['water', 'Water, gases & pollutants'],
    ]),
  ),
  unit(
    'Biology',
    lessons(4, [
      ['cell', 'Cell structure & tissues'],
      ['classification', 'Classification of living organisms'],
      ['plants', 'Plant anatomy & reproduction'],
      ['photosynthesis', 'Photosynthesis & plant nutrition'],
      ['digestion', 'Human digestion'],
      ['respiration', 'Respiration & excretion'],
      ['blood', 'Blood, heart & circulation'],
      ['brain', 'Nervous system & sense organs'],
      ['bones', 'Bones, joints & muscles'],
      ['hormones', 'Endocrine glands & hormones'],
      ['reproduction', 'Human reproduction'],
      ['genetics', 'Heredity & evolution'],
      ['vitamins', 'Nutrition, vitamins & deficiencies'],
      ['disease', 'Diseases, immunity & vaccines'],
      ['microbes', 'Microorganisms & their uses'],
    ]),
  ),
  unit(
    'Physical & world geography',
    lessons(1, [
      ['solar', 'Solar system & Earth'],
      ['maps', 'Latitudes, longitudes & time zones'],
      ['earth', 'Interior of Earth, rocks & landforms'],
      ['volcano', 'Volcanoes & earthquakes'],
      ['climate', 'Atmosphere, winds & climate'],
      ['ocean', 'Oceans & currents'],
      ['world', 'Continents, countries & straits'],
    ]),
  ),
  unit(
    'Indian geography',
    lessons(1, [
      ['location', 'Location, borders & neighbouring countries'],
      ['mountains', 'Mountains, plateaus & passes'],
      ['rivers', 'Rivers, lakes & dams'],
      ['monsoon', 'Monsoons & rainfall'],
      ['soils', 'Soils & agriculture'],
      ['mining', 'Minerals, energy & industries'],
      ['transport', 'Transport, ports & population'],
    ]),
  ),
  unit(
    'Environment & ecology',
    lessons(4, [
      ['ecosystems', 'Ecosystems & food chains'],
      ['parks', 'Biodiversity, national parks & reserves'],
      ['conservation', 'Conservation, pollution & climate agreements'],
    ]),
  ),
  unit(
    'Indian polity',
    lessons(2, [
      ['preamble', 'Constituent Assembly & Preamble'],
      ['union', 'Union, states & citizenship'],
      ['rights', 'Fundamental Rights & Duties'],
      ['dpsp', 'Directive Principles of State Policy'],
      ['president', 'President, Vice President & Prime Minister'],
      ['parliament', 'Parliament & lawmaking'],
      ['courts', 'Supreme Court & High Courts'],
      ['state', 'Governor, Chief Minister & state legislatures'],
      ['local', 'Panchayati Raj & municipalities'],
      ['bodies', 'Elections & constitutional bodies'],
      ['emergency', 'Emergency provisions'],
      ['articles', 'Articles, schedules & amendments'],
    ]),
  ),
  unit(
    'Economics',
    lessons(3, [
      ['market', 'Demand, supply & markets'],
      ['income', 'National income & GDP'],
      ['sectors', 'Sectors of the Indian economy'],
      ['money', 'Money, banks & RBI'],
      ['inflation', 'Inflation & monetary policy'],
      ['fiscal', 'Budget, taxation & fiscal policy'],
      ['poverty', 'Poverty, unemployment & development'],
      ['plans', 'Five-year plans & economic reforms'],
      ['trade', 'Foreign trade & balance of payments'],
    ]),
  ),
  unit(
    'Art & culture',
    lessons(5, [
      ['dance', 'Classical & folk dances'],
      ['music', 'Music, instruments & artists'],
      ['art', 'Paintings & handicrafts'],
      ['heritage', 'Architecture, monuments & UNESCO sites'],
      ['festivals', 'Festivals, fairs & traditions'],
      ['literature', 'Languages & literature'],
    ]),
  ),
  unit(
    'Sports',
    lessons(6, [
      ['games', 'Sports terms, rules & team sizes'],
      ['cups', 'Cups, trophies & tournaments'],
      ['olympics', 'Olympics, Asian & Commonwealth Games'],
      ['players', 'Players, records & sports awards'],
    ]),
  ),
  unit(
    'Static GK',
    lessons(7, [
      ['books', 'Books & authors'],
      ['days', 'Important days'],
      ['firsts', 'Firsts & national symbols'],
      ['organisations', 'Organisations & headquarters'],
      ['capitals', 'Capitals & currencies'],
      ['awards', 'Awards & honours'],
      ['discoveries', 'Discoveries & inventions'],
    ]),
  ),
  unit(
    'Current affairs',
    lessons(7, [
      ['national', 'National events & government schemes'],
      ['international', 'World events & summits'],
      ['appointments', 'Appointments & recent awards'],
      ['indices', 'Reports, indices & rankings'],
      ['space', 'Science, space & defence news'],
      ['tournaments', 'Recent sports events'],
    ]),
  ),
]

const reasoning = [
  unit(
    'Analogy & classification',
    lessons(0, [
      ['word-analogy', 'Word analogy'],
      ['number-analogy', 'Number analogy'],
      ['letter-analogy', 'Letter analogy'],
    ]),
    lessons(1, [
      ['odd-word', 'Odd word & letter group'],
      ['odd-number', 'Odd number or pair'],
    ]),
  ),
  unit(
    'Series & coding',
    lessons(2, [
      ['number-series', 'Number series'],
      ['alphabet-series', 'Alphabet & mixed series'],
      ['missing', 'Missing number in a grid'],
    ]),
    lessons(3, [
      ['coding', 'Letter shifting & substitution'],
      ['codes', 'Number & symbol coding'],
      ['language', 'Coded language'],
    ]),
  ),
  unit(
    'Relationships & arrangements',
    lessons(4, [
      ['family', 'Family tree & blood relations'],
      ['coded-relations', 'Coded relations'],
    ]),
    lessons(5, [
      ['directions', 'Directions, turns & distance'],
      ['shadow', 'Shadow problems'],
    ]),
    lessons(6, [
      ['rank', 'Order & ranking'],
      ['line', 'Linear seating arrangement'],
      ['seating', 'Circular arrangement'],
    ]),
  ),
  unit(
    'Logical reasoning',
    lessons(7, [
      ['syllogism', 'Syllogism'],
      ['venn', 'Venn diagrams'],
      ['conclusions', 'Statements & conclusions'],
      ['arguments', 'Assumptions & arguments'],
      ['action', 'Course of action'],
    ]),
  ),
  unit(
    'Operations & word formation',
    lessons(8, [
      ['operations', 'Mathematical operations'],
      ['signs', 'Interchange of signs & digits'],
    ]),
    lessons(9, [
      ['alphabet', 'Alphabet test'],
      ['words', 'Word formation'],
      ['dictionary', 'Dictionary order'],
    ]),
  ),
  unit(
    'Non-verbal reasoning',
    lessons(10, [
      ['figure-series', 'Figure series & analogy'],
      ['odd-figure', 'Figure classification'],
      ['mirror', 'Mirror & water images'],
      ['paper', 'Paper folding & cutting'],
      ['hidden', 'Embedded figures'],
      ['pattern', 'Pattern completion'],
      ['figures', 'Counting triangles & other figures'],
    ]),
  ),
  unit(
    'Spatial ability & puzzles',
    lessons(11, [
      ['cubes', 'Cubes & cuboids'],
      ['dice', 'Open & closed dice'],
      ['rotation', 'Spatial rotation'],
    ]),
    lessons(12, [
      ['calendar', 'Calendar'],
      ['clock', 'Clock'],
      ['puzzle', 'Logical puzzles'],
      ['judgement', 'Judgement & problem solving'],
    ]),
  ),
]
const english = [
  unit(
    'Vocabulary',
    lessons(0, [
      ['synonyms', 'Synonyms'],
      ['antonyms', 'Antonyms'],
      ['homonyms', 'Homonyms & commonly confused words'],
    ]),
    lessons(1, [
      ['idioms', 'Idioms & phrases'],
      ['phrasal', 'Phrasal verbs'],
    ]),
    lessons(2, [['one-word', 'One-word substitution']]),
    lessons(3, [['spelling', 'Spelling & word usage']]),
  ),
  unit(
    'Grammar & error spotting',
    lessons(4, [
      ['nouns', 'Nouns & number'],
      ['pronouns', 'Pronouns'],
      ['articles', 'Articles & determiners'],
      ['adjectives', 'Adjectives & comparison'],
      ['verbs', 'Verbs & modals'],
      ['nonfinite', 'Infinitives, gerunds & participles'],
      ['tenses', 'Tenses'],
      ['agreement', 'Subject–verb agreement'],
      ['adverbs', 'Adverbs'],
      ['prepositions', 'Prepositions'],
      ['conjunctions', 'Conjunctions'],
      ['conditional', 'Conditional sentences'],
      ['errors', 'Mixed error spotting'],
    ]),
  ),
  unit(
    'Sentence skills',
    lessons(5, [
      ['improve', 'Sentence improvement'],
      ['parallel', 'Parallelism & modifiers'],
    ]),
    lessons(6, [['fill', 'Single & double fillers']]),
    lessons(7, [['voice', 'Active & passive voice']]),
    lessons(8, [['speech', 'Direct & indirect speech']]),
    lessons(9, [
      ['jumble', 'Sentence rearrangement'],
      ['para', 'Para jumbles'],
    ]),
  ),
  unit(
    'Reading & comprehension',
    lessons(10, [
      ['cloze', 'Cloze test'],
      ['reading', 'Reading comprehension'],
      ['inference', 'Main idea, tone & inference'],
      ['context', 'Vocabulary in context'],
    ]),
  ),
]
const computers = [
  unit(
    'Computer fundamentals',
    lessons(0, [
      ['systems', 'Generations & types of computers'],
      ['cpu', 'CPU, hardware & software'],
      ['devices', 'Input & output devices'],
    ]),
    lessons(1, [
      ['memory', 'RAM, ROM & cache'],
      ['storage', 'Storage devices & units'],
    ]),
  ),
  unit(
    'Operating systems & Office',
    lessons(2, [
      ['os', 'Operating systems & file management'],
      ['shortcuts', 'Keyboard shortcuts'],
    ]),
    lessons(3, [
      ['word', 'MS Word'],
      ['excel', 'MS Excel & formulas'],
      ['ppt', 'MS PowerPoint'],
    ]),
  ),
  unit(
    'Internet & networks',
    lessons(4, [
      ['web', 'Web browsers & search engines'],
      ['email', 'Email & communication'],
    ]),
    lessons(5, [
      ['networks', 'Network types, devices & protocols'],
      ['security', 'Online safety & malware awareness'],
    ]),
  ),
]
export const studyGroups = { q: maths, g: awareness, r: reasoning, e: english, c: computers }

export function chapterGroups(state, stage, subject) {
  const standard = studyGroups[subject] ?? [
    unit(
      'Chapters',
      subjects[subject].topics.map((name, id) => ({ name, id, parent: id })),
    ),
  ]
  const personal = (state.customChapters ?? []).filter(
    (t) => t.exam === state.exam && t.stage === stage && t.subject === subject,
  )
  return personal.length ? [unit('Personal chapters', personal.reverse()), ...standard] : standard
}

// Expand only the original numeric keys. New stable lesson IDs and personal
// chapters are left untouched. Stage names may themselves contain a slash.
export function expandCompleted(completed) {
  const expanded = new Set()
  for (const key of completed) {
    const match = key.match(/\/([a-z]+)\/(\d+)$/)
    const groups = match && studyGroups[match[1]]
    if (!groups) {
      expanded.add(key)
      continue
    }
    const prefix = key.slice(0, key.lastIndexOf('/') + 1)
    for (const group of groups) {
      for (const chapter of group.chapters) {
        if (chapter.parent === Number(match[2])) expanded.add(prefix + chapter.id)
      }
    }
  }
  return [...expanded]
}
