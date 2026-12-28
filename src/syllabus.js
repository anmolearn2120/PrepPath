// Chapter names link the checklists and the question index.
const s = (name, list) => ({ name, topics: list.split('|') })
export const subjects = {
  q: s(
    'Quantitative Aptitude',
    'Number System|Simplification & Surds|Percentage|Ratio & Proportion|Averages|Profit, Loss & Discount|Simple & Compound Interest|Mixture & Partnership|Time & Work|Speed, Time & Distance|Algebra|Geometry|Mensuration|Trigonometry|Data Interpretation',
  ),
  r: s(
    'General Intelligence & Reasoning',
    'Analogy|Classification|Number & Letter Series|Coding & Decoding|Blood Relations|Direction & Distance|Order & Arrangement|Syllogism & Inference|Mathematical Operations|Word Formation|Non-verbal Reasoning|Cubes, Dice & Spatial Ability|Logical Puzzles',
  ),
  e: s(
    'English Language',
    'Synonyms & Antonyms|Idioms & Phrases|One-word Substitution|Spelling|Spotting Errors|Sentence Improvement|Fill in the Blanks|Active & Passive Voice|Direct & Indirect Speech|Sentence Rearrangement|Cloze Test & Comprehension',
  ),
  g: s(
    'General Awareness',
    'History|Geography|Indian Polity|Economics|General Science|Art & Culture|Sports|Current Affairs & Static GK',
  ),
  c: s(
    'Computer Knowledge',
    'Computer Basics|Memory & Storage|Operating Systems|MS Office|Internet & Email|Networking & Security',
  ),
  m: s(
    'Statistics & Probability',
    'Mean, Median & Mode|Frequency Distributions|Standard Deviation|Elementary Probability',
  ),
  stat: s(
    'Statistics · Paper II',
    'Data Collection & Presentation|Central Tendency|Dispersion|Moments, Skewness & Kurtosis|Correlation & Regression|Probability Theory|Random Variables|Sampling|Statistical Inference|Analysis of Variance|Time Series|Index Numbers',
  ),
  fin: s(
    'Finance & Economics · Paper III',
    'Accounting Concepts|Journal, Ledger & Trial Balance|Final Accounts|Depreciation & Inventory|CAG & Finance Commission|Microeconomics|Production & Cost|Market Structures|Indian Economy & Reforms|Banking & Public Finance',
  ),
  dest: s(
    'Data Entry & Typing',
    'Data entry speed drill|Accuracy and error correction|Timed skill test',
  ),
  civil: s(
    'Civil Engineering',
    'Building Materials|Surveying|Estimating & Costing|Soil Mechanics|Hydraulics|Irrigation|Transportation|Environmental Engineering|Structures & Mechanics|Concrete & RCC|Steel Design',
  ),
  electrical: s(
    'Electrical Engineering',
    'Circuit Theory|Magnetism|AC Fundamentals|Machines & Transformers|Measurements|Generation & Transmission|Utilisation & Estimation|Basic Electronics',
  ),
  mechanical: s(
    'Mechanical Engineering',
    'Mechanics & Strength of Materials|Theory of Machines|Thermodynamics|IC Engines|Steam & Power Plants|Refrigeration|Fluid Mechanics|Production Engineering',
  ),
  h: s(
    'General Hindi',
    'शब्दावली और पर्यायवाची|विलोम शब्द|व्याकरण एवं वाक्य शुद्धि|मुहावरे और लोकोक्तियाँ|संधि एवं समास|गद्यांश और वाक्य क्रम',
  ),
  skill: s(
    'Stenography',
    'English or Hindi dictation|Shorthand speed practice|Timed computer transcription',
  ),
  trans: s(
    'Translation & Writing',
    'Hindi to English translation|English to Hindi translation|Hindi essay|English essay',
  ),
  physical: s(
    'Physical Tests',
    'Height and chest standards|Running & endurance|Event-specific exercises|Medical standards',
  ),
  driving: s(
    'Driving & Road Safety',
    'Traffic regulations and lane discipline|Signals, signs & road maps|Vehicle maintenance|Petrol, diesel & CNG vehicles|Environmental and noise pollution|Light & heavy vehicle trade test',
  ),
  wireless: s(
    'Wireless Operator Trade Test',
    'Reading & dictation|Computer proficiency|Text formatting',
  ),
  science: s(
    'General Science',
    'Motion, force and gravitation|Thermodynamics and heat|Electricity and magnetism|Electronics and fibre optics|Elements and atomic structure|Acids, catalysts and reactions|Everyday chemistry',
  ),
  cs: s(
    'Computer Science & IT',
    'Engineering Mathematics|Digital Logic|Computer Organisation|Programming & Data Structures|Algorithms|Theory of Computation|Compiler Design|Operating Systems|Databases|Computer Networks',
  ),
  physics: s(
    'Physics',
    'Mathematical Methods|Mechanics & Matter|Waves, Optics & Oscillations|Electricity & Magnetism|Kinetic Theory & Thermodynamics|Modern & Solid State Physics|Semiconductors|Analog & Digital Electronics',
  ),
  electronics: s(
    'Electronics & Communication',
    'Materials & Components|Diodes & Transistors|Amplifiers & Oscillators|AC, Resonance & Networks|Digital Logic|Antennas & Propagation|Modulation & Multiplexing|Digital & Wireless Communication',
  ),
  telecom: s(
    'Telecommunication Engineering',
    'Engineering Mathematics|Network Analysis|Signals & Systems|Electronic Devices|Analog & Digital Circuits|Control Systems|Analog & Digital Communication|Electromagnetics',
  ),
}
export const short = {
  q: 'Quant',
  r: 'Reasoning',
  e: 'English',
  g: 'General Awareness',
  c: 'Computer',
  h: 'Hindi',
  civil: 'Civil',
  electrical: 'Electrical',
  mechanical: 'Mechanical',
}
export const topicNotes = {
  'Number System': 'Whole numbers, LCM, HCF, remainders, divisibility, decimals and fractions.',
  'Simplification & Surds': 'BODMAS, roots, indices and elementary surds.',
  Geometry:
    'Lines, triangles and their centres, similarity, congruence, polygons, chords, tangents and circles.',
  Mensuration:
    'Areas and volumes of prisms, pyramids, spheres, cylinders, cones, circles and quadrilaterals.',
  Algebra: 'Identities, linear equations, graphs, factorisation and expressions.',
  Trigonometry:
    'Ratios, degrees and radians, standard identities, complementary angles, heights and distances.',
  'Data Interpretation': 'Tables, bar graphs, pie charts, histograms and frequency polygons.',
  'Time & Work': 'Individual and combined efficiency, work rates, pipes and cisterns.',
  'Speed, Time & Distance': 'Relative speed, trains, boats and streams.',
  'Non-verbal Reasoning':
    'Figure series, paper folding, mirror images, embedded figures, patterns and counting.',
  'Logical Puzzles':
    'Problem solving, critical thinking, visual memory, indexing, matching, judgement and social intelligence.',
  'Word Formation': 'Alphabetical order, letter positions and dictionary order.',
  'General Science': 'Everyday physics, chemistry, biology, environment and scientific research.',
  'Current Affairs & Static GK':
    'National and international events, India and neighbouring countries, awards, books and schemes.',
  'Spotting Errors': 'Parts of speech, articles, prepositions, tenses and subject–verb agreement.',
  'MS Office': 'Word, Excel, PowerPoint, shortcuts and common file formats.',
  'Timed skill test':
    'CGL DEST uses a passage of about 2,000 key depressions in 15 minutes. CHSL requirements vary by post.',
  'English or Hindi dictation':
    'Practise 10 minutes of dictation at 100 wpm for Grade C or 80 wpm for Grade D.',
}
const exam = (name, link, stages, counts, plus = 2, minus = 0.5, time = 60, lock = false) => ({
  name,
  source: 'https://www.careerpower.in/' + link + '-syllabus.html',
  stages,
  counts,
  plus,
  minus,
  time,
  lock,
})
const common = { r: 25, g: 25, q: 25, e: 25 }
const tier1 = ['q', 'r', 'e', 'g'],
  tier2 = [...tier1, 'c', 'dest']
export const exams = {
  'SSC CGL': exam(
    'Combined Graduate Level',
    'ssc-cgl',
    { 'Tier I': tier1, 'Tier II': [...tier2, 'm', 'stat', 'fin'] },
    common,
    2,
    0.5,
    60,
    true,
  ),
  'SSC CHSL': exam(
    'Combined Higher Secondary Level',
    'ssc-chsl',
    { 'Tier I': tier1, 'Tier II': [...tier2, 'm'] },
    { e: 25, r: 25, q: 25, g: 25 },
    2,
    0.5,
    60,
    true,
  ),
  'SSC JE': exam(
    'Junior Engineer',
    'ssc-je',
    {
      'Paper I': ['r', 'g', 'civil', 'electrical', 'mechanical'],
      'Paper II': ['civil', 'electrical', 'mechanical'],
      'IMD & Telecom': ['physics', 'cs', 'electronics', 'telecom'],
    },
    { r: 50, g: 50, civil: 100 },
    1,
    0.25,
    120,
  ),
  'SSC MTS': exam(
    'Multi-Tasking Staff & Havaldar',
    'ssc-mts',
    { 'Session I': ['q', 'r'], 'Session II': ['g', 'e'], 'Havaldar PET/PST': ['physical'] },
    { q: 20, r: 20, g: 25, e: 25 },
    3,
    1,
    90,
    true,
  ),
  'SSC CPO': exam(
    'Sub-Inspector in Delhi Police & CAPFs',
    'ssc-cpo',
    { 'Paper I': tier1, 'PET/PST': ['physical'], 'Paper II': ['e', 'r', 'g', 'q'] },
    common,
    1,
    0.25,
    60,
    true,
  ),
  'SSC GD': exam(
    'Constable · General Duty',
    'ssc-gd',
    { CBE: ['r', 'g', 'q', 'e', 'h'], 'PET/PST': ['physical'] },
    { r: 20, g: 20, q: 20, e: 20 },
    2,
    0.25,
  ),
  'SSC Stenographer': exam(
    'Stenographer Grade C & D',
    'ssc-stenographer',
    { CBE: ['r', 'g', 'e'], 'Skill test': ['skill'] },
    { r: 50, g: 50, e: 100 },
    1,
    0.25,
    120,
  ),
  'SSC JHT': exam(
    'Combined Hindi Translators',
    'ssc-jht',
    { 'Paper I': ['h', 'e'], 'Paper II': ['trans'] },
    { h: 100, e: 100 },
    1,
    0.25,
    120,
    true,
  ),
  'SSC Selection Post': exam(
    'Selection Post Examination',
    'ssc-selection-post',
    { Matriculation: tier1, 'Higher secondary': tier1, Graduate: tier1 },
    common,
  ),
  'Delhi Police': exam(
    'Constable, Driver & Head Constable',
    'delhi-police-constable',
    {
      Constable: ['g', 'r', 'q', 'c'],
      Driver: ['g', 'r', 'q', 'driving'],
      'Head Constable': ['g', 'q', 'r', 'e', 'c', 'dest'],
      'AWO/TPO': ['g', 'science', 'q', 'r', 'c', 'wireless'],
      'PE&MT': ['physical'],
    },
    { g: 50, r: 25, q: 15, c: 10 },
    1,
    0.25,
    90,
  ),
}
export const cglNotice =
  'https://www.careerpower.in/blog/wp-content/uploads/2026/10/13174236/Notice_of_adv_cgl.pdf'
export const stageNotes = {
  'SSC CGL': [
    '100 questions • 200 marks • 4 sections of 15 minutes each.',
    'Paper I includes maths, reasoning, English, general awareness, computer knowledge and DEST. Paper II is for statistical posts and Paper III is for audit and accounts posts as specified in the notice.',
  ],
  'SSC JE': [
    'Prepare reasoning, general awareness and one engineering branch.',
    'Choose your engineering branch for the technical paper.',
    'Specialist topics for the applicable Scientific Assistant (IMD) and JE (Telecom) streams.',
  ],
  'Delhi Police': [
    'Constable (Executive) · 100 questions in 90 minutes.',
    'The Driver test includes 50 questions on road sense, vehicle maintenance, traffic rules and pollution.',
    'Ministerial posts include a typing test and computer formatting test.',
    'Assistant Wireless Operator / Tele-Printer Operator includes a reading and dictation trade test.',
    'Check the physical standards for your chosen post.',
  ],
  'SSC CHSL': [
    '100 questions across four subjects.',
    'Includes computer knowledge and a skill or typing test depending on the post.',
  ],
  'SSC MTS': [
    '40 questions in 45 minutes. No penalty for wrong answers.',
    '50 questions in 45 minutes. One mark deducted for each wrong answer.',
    'Physical tests apply to Havaldar posts.',
  ],
  'SSC GD': [
    'Pick English or Hindi for the language section.',
    'Consult the notice for category and region-specific standards.',
  ],
  'SSC Selection Post': [
    'School-level arithmetic, basic language and non-verbal reasoning.',
    'Higher secondary vocabulary, general intelligence and mathematics.',
    'Graduate-level reasoning, English, awareness and quantitative aptitude.',
  ],
  'SSC CPO': [
    'General intelligence, general awareness, quantitative aptitude and English.',
    'Physical standard and endurance tests.',
    'English comprehension is the largest section in Paper II.',
  ],
  'SSC JHT': [
    'Objective questions in Hindi and English.',
    'Descriptive translation passages and essays in both languages.',
  ],
}
export const examNames = Object.keys(exams)
export const stages = (exam) => Object.keys(exams[exam].stages)
export const allSubjects = (exam) => [...new Set(Object.values(exams[exam].stages).flat())]
