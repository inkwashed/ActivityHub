/* Small, offline grammar for short English statements. Spans are source offsets. */
(function () {
  'use strict';

  function words(text) {
    return new Set(text.split(/\s+/));
  }

  const subjects = words('i you he she it we they');
  const objects = words('me you him her it us them');
  const articles = words('a an the');
  const demonstratives = words('this that these those');
  const possessiveDeterminers = words('my your his her its our their');
  const possessivePronouns = words('mine yours his hers ours theirs');
  const quantifiers = words('some any each every many much few several all both enough no');
  const numbers = words('zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen twenty');

  function isNumber(value) {
    return numbers.has(value) || /^[0-9]{1,4}$/.test(value);
  }

  function determinerRole(value) {
    if (articles.has(value)) return 'article';
    if (possessiveDeterminers.has(value)) return 'possessive-determiner';
    if (demonstratives.has(value) || quantifiers.has(value) || isNumber(value)) return 'determiner';
    return null;
  }
  const nouns = words('apple bag ball banana baseball basketball bear bed bicycle bike bird boat book box boy bread breakfast brother bus cake camera card car cat chair child city class classroom clock coat computer cookie cup dad desk dinner doctor dog door egg elephant eye family farm father fish flower food friend frog game garden girl glass hat home horse house ice island jacket juice key kitchen lake lamp language lesson library lunch map market milk mom money morning mother mountain movie music name night notebook nurse office orange paper park pen pencil picture pizza place plant plate playground pond present rabbit radio rain rice river road room salad sandwich school sea shirt shop sister snow soccer song soup station store street student table teacher team telescope tennis time toy train tree umbrella village wall water window woman man word zoo air homework work people children men women mice feet teeth news scissors');
  words('comic ear fan giraffe leg member painting part performance piece pool preschool tongue').forEach(noun => nouns.add(noun));
  const ofComplementHeads = words('fan fans friend friends member members part parts piece pieces group groups');
  const bareNouns = words('air baseball basketball bread breakfast dinner fish food homework ice juice lunch milk money music news paper pizza rain rice salad scissors snow soccer soup tennis water work people children men women mice feet teeth');
  const barePlaces = words('home school work');
  words('airport aquarium aunt backpack bakery bathroom beach bedroom bridge building cafeteria calendar castle celebration city club coat dictionary eraser factory field festival gym hobby hospital hotel instrument laptop letter mountain museum neighbor newspaper ocean pet piano poster restaurant road ruler season shoe stadium stove supermarket tablet ticket towel umbrella uncle uniform weekend worksheet').forEach(noun => nouns.add(noun));
  words(`
    actor artist athlete author baby babysitter baker blanket bottle bowl bracelet broom
    butterfly button cashier chef classmate colleague cousin customer cyclist daughter
    dentist driver engineer envelope firefighter flashlight fox garage gardener goose
    grandmother grandfather grandparent grandson granddaughter guest guide hallway hamster
    husband idea janitor journalist kettle kite kitten knife librarian mailbox mechanic
    microphone mirror monkey moron mouse musician napkin passenger photographer pilot puppy
    recipe reporter scientist shelf sidewalk singer slipper son spoon suitcase sweater
    foot tooth toothbrush tractor truck turtle veterinarian visitor volunteer waiter whale wife
    wolf workshop writer block hour minute second kilometer mile
  `.trim()).forEach(noun => nouns.add(noun));
  words('art badminton breakfast cheese chocolate coffee energy English flour geography history information math mathematics pasta science sugar summer tea volleyball winter yogurt').forEach(noun => {
    nouns.add(noun.toLowerCase());
    bareNouns.add(noun.toLowerCase());
  });
  words('address answer carrot color cupboard gift hill label leash lion number packet pan phone sticker stone switch').forEach(noun => nouns.add(noun));
  // Classroom objects and language, familiar places, and everyday activities.
  words(`
    activity advice battery bell bench bin board break brush bulb calculator candle charger chart
    chalk chalkboard classwork correction crayon date direction exercise example
    explanation folder glue grade grocery group instruction keyboard light line
    lunchbox marker message mistake noise note page pair paragraph
    partner point practice problem project pupil puzzle question quiz reason recess rule shape
    screen score sentence snack sound story subject tape test topic vocabulary whiteboard
    adjective alphabet comma noun period spelling verb
  `.trim()).forEach(noun => nouns.add(noun));
  words('advice chalk classwork glue noise practice spelling tape vocabulary').forEach(noun => bareNouns.add(noun));
  bareNouns.add('binoculars');
  const adjectives = words('afraid angry bad beautiful big black blue bright brown busy calm clean cold cool cute dark delicious difficult dirty dry easy empty fast favorite fine friendly funny good great green happy hard heavy hot hungry kind large light little long loud new nice old orange pink purple quiet ready red round sad safe short sick sleepy slow small soft strong tall thirsty tired warm wet white wonderful yellow young');
  words('absent amazing annoyed anxious awake bored brave broken careful cheerful clever closed comfortable confident confused crowded curious different excited expensive famous fresh frozen full gentle helpful honest important interesting lonely nervous open patient pleased polite popular proud relaxed rich rude serious sharp silly sour spicy strange surprised sweet useful worried').forEach(adjective => adjectives.add(adjective));
  words('comic flat fun interested salty skilled smooth sticky').forEach(adjective => adjectives.add(adjective));
  // Common descriptions, feelings, opinions, measurements, and conditions.
  words(`
    awful annoying boring clear common correct crazy fair false fake
    incorrect normal ordinary perfect quick real right same simple smart
    special stupid terrible true unfair unusual weird whole wrong
    alive alone ashamed disappointed embarrassed glad ill jealous lucky scared
    sore unhappy unlucky upset
    broad crooked deep giant huge medium narrow oval shallow square straight thick
    thin tiny wide
    bitter careless damp dangerous dead dull even free hurt loose lost messy
    missing neat noisy plain rough slippery solid stable tidy tight unlocked unsafe
  `.trim()).forEach(adjective => adjectives.add(adjective));

  const comparatives = new Set();
  const superlatives = new Set();
  // Explicit families avoid inventing inflections for adjectives like “perfect.”
  [
    'bad worse worst', 'big bigger biggest', 'bright brighter brightest',
    'cheap cheaper cheapest', 'clean cleaner cleanest', 'close closer closest',
    'cold colder coldest', 'dark darker darkest', 'deep deeper deepest',
    'easy easier easiest', 'fast faster fastest', 'fine finer finest',
    'good better best', 'happy happier happiest', 'hard harder hardest',
    'heavy heavier heaviest', 'high higher highest', 'hot hotter hottest',
    'large larger largest', 'late later latest', 'light lighter lightest',
    'long longer longest', 'loud louder loudest',
    'low lower lowest', 'messy messier messiest', 'near nearer nearest',
    'new newer newest', 'noisy noisier noisiest', 'old older oldest',
    'quiet quieter quietest', 'short shorter shortest', 'simple simpler simplest',
    'slow slower slowest', 'small smaller smallest', 'smart smarter smartest',
    'soft softer softest', 'strong stronger strongest', 'tall taller tallest',
    'thick thicker thickest', 'thin thinner thinnest', 'tidy tidier tidiest',
    'warm warmer warmest', 'weak weaker weakest', 'weird weirder weirdest',
    'wide wider widest', 'young younger youngest'
  ].forEach(function (row) {
    const [base, comparative, superlative] = row.split(' ');
    adjectives.add(base).add(comparative).add(superlative);
    comparatives.add(comparative);
    superlatives.add(superlative);
  });
  const adverbs = words('again always carefully clearly easily fast happily here home loudly never nicely now often outside quietly quickly really slowly softly sometimes soon still straight there today together tomorrow usually very well yesterday');
  words('abroad almost already badly brightly early extremely finally gently honestly inside late neatly patiently perfectly politely rather safely silently slightly suddenly').forEach(adverb => adverbs.add(adverb));
  words(`
    actually ahead aloud also apart away back correctly downstairs elsewhere especially
    even everywhere immediately incorrectly instead just later maybe nearby nowhere
    once only perhaps probably properly somewhere twice upstairs yet
  `.trim()).forEach(adverb => adverbs.add(adverb));
  const degreeWords = words('very really quite too extremely rather slightly so more most');
  const timeHeads = words('morning afternoon evening night day week weekend month year spring summer autumn fall winter');
  const timeDeterminers = words('this that last next every');
  const timePrepositions = words('in during after before by until');
  const durationUnits = words('second seconds minute minutes hour hours day days week weeks month months year years');
  const distanceUnits = words('block blocks mile miles kilometer kilometers');
  const travelVerbs = words('go walk run drive ride travel move');
  const perceptionVerbs = words('see hear notice watch');
  const mealTimes = words('breakfast lunch dinner');
  const eventTimes = words('class school work');
  timeHeads.forEach(noun => nouns.add(noun));
  words('spring summer autumn fall winter').forEach(noun => bareNouns.add(noun));
  const prepositions = words('about above across after against along around at before behind below beside between by during for from in inside into near of on onto outside over through to under until up with without');
  const positionWords = words('above at behind below beside between in inside near on outside under');
  const locations = words('bed box bus city classroom garden home house island kitchen lake library market office park playground pond room school sea station store street table train village zoo');
  words('airport aquarium bakery bathroom beach bedroom bridge cafeteria castle cupboard desk door factory field gym hill hospital hotel museum ocean restaurant road shelf stadium stove supermarket').forEach(place => locations.add(place));
  nouns.add('moon');
  locations.add('moon');
  locations.add('pool');
  const geographicContexts = words('am is are was were be live lives lived living stay stays stayed staying go goes went going travel travels traveled traveling arrive arrives arrived arriving');
  const coordinators = words('and but or');
  const subordinators = words('after before when while because until if');
  const whPronouns = words('who whom what which');
  const whAdverbs = words('where when why how');
  const nameStops = words("and but or if because when while what where who whom which how why then please let's let’s not");
  const compoundHeads = {
    sea: words('turtle lion'), school: words('bag bus library'), bus: words('driver stop'), lunch: words('box'),
    train: words('station'), coffee: words('cup shop'), fire: words('truck'), light: words('switch bulb'),
    music: words('room'),
    preschool: words('classroom'), comic: words('book strip')
  };
  const compoundPrepositions = ['in front of', 'next to', 'out of', 'across from'].map(phrase => phrase.split(' '));
  const movementPlaces = words('across along around from into onto through to');
  const ambiguousAdverbs = words('back fast hard outside');
  const modals = words('can could may might must shall should will would');
  const finiteBe = words('am is are was were');
  const be = words('am is are was were be been being');
  const have = words('have has had');
  const doForms = words('do does did');
  const auxiliaries = new Set([...be, ...modals, ...have, ...doForms]);
  const recipients = words('give send show offer tell lend hand bring teach');
  const resultVerbs = words('paint make wipe push pull leave turn dye color');
  const contentVerbs = words('think know say believe hear hope remember notice');
  const transitiveLinking = words('feel smell taste');
  const particles = {
    look: { up: words('address answer name number word') },
    pick: { up: true }, put: { away: true, down: true },
    turn: { off: true, on: true }, take: { off: true, out: true },
    write: { down: true }
  };
  const infinitiveHosts = words('want wants wanted wanting need needs needed needing like likes liked liking love loves loved loving hope hopes hoped hoping plan plans planned planning try tries tried trying decide decides decided deciding');
  const ingVerbHosts = words('enjoy finish start stop like love hate practice practise remember try avoid mind keep consider suggest');
  const adjectiveIngPrepositions = new Map([
    ['at', words('good bad great terrible skilled')], ['in', words('interested')],
    ['of', words('afraid tired proud scared')], ['about', words('excited nervous worried')]
  ]);
  const negativeAuxiliaries = Object.assign(Object.create(null), {
    "can't": 'can', cannot: 'can', "couldn't": 'could', "didn't": 'did', "doesn't": 'does', "don't": 'do',
    "hasn't": 'has', "haven't": 'have', "hadn't": 'had', "isn't": 'is', "aren't": 'are',
    "mightn't": 'might', "mustn't": 'must', "shan't": 'shall', "shouldn't": 'should', "wasn't": 'was', "weren't": 'were',
    "won't": 'will', "wouldn't": 'would'
  });

  // Each row is base, present, past, -ing, and past participle.
  const verbRows = {
    nominalLinking: [
      'become becomes became becoming become'
    ],
    linking: [
      'feel feels felt feeling felt', 'look looks looked looking looked',
      'seem seems seemed seeming seemed', 'smell smells smelled smelling smelled',
      'sound sounds sounded sounding sounded', 'taste tastes tasted tasting tasted'
    ],
    intransitive: [
      'arrive arrives arrived arriving arrived', 'cry cries cried crying cried',
      'dance dances danced dancing danced', 'fall falls fell falling fallen',
      'go goes went going gone', 'happen happens happened happening happened',
      'jump jumps jumped jumping jumped', 'laugh laughs laughed laughing laughed',
      'listen listens listened listening listened', 'sit sits sat sitting sat',
      'sleep sleeps slept sleeping slept', 'smile smiles smiled smiling smiled',
      'speak speaks spoke speaking spoken', 'stay stays stayed staying stayed',
      'swim swims swam swimming swum', 'work works worked working worked',
      'live lives lived living lived', 'wait waits waited waiting waited',
      'travel travels traveled traveling traveled', 'rain rains rained raining rained',
      'appear appears appeared appearing appeared', 'clap claps clapped clapping clapped',
      'disappear disappears disappeared disappearing disappeared', 'rest rests rested resting rested',
      'sneeze sneezes sneezed sneezing sneezed', 'yawn yawns yawned yawning yawned',
      'come comes came coming come', 'stand stands stood standing stood'
    ],
    optional: [
      'cook cooks cooked cooking cooked', 'draw draws drew drawing drawn',
      'drink drinks drank drinking drunk', 'eat eats ate eating eaten',
      'help helps helped helping helped', 'paint paints painted painting painted',
      'play plays played playing played', 'read reads read reading read',
      'run runs ran running run', 'sing sings sang singing sung',
      'study studies studied studying studied', 'talk talks talked talking talked',
      'walk walks walked walking walked', 'write writes wrote writing written',
      'learn learns learned learning learned', 'practice practices practiced practicing practiced',
      'ride rides rode riding ridden', 'shop shops shopped shopping shopped',
      'start starts started starting started', 'finish finishes finished finishing finished',
      'hope hopes hoped hoping hoped', 'plan plans planned planning planned',
      'try tries tried trying tried', 'decide decides decided deciding decided',
      'bake bakes baked baking baked', 'count counts counted counting counted',
      'drive drives drove driving driven', 'exercise exercises exercised exercising exercised',
      'pack packs packed packing packed', 'skate skates skated skating skated',
      'leave leaves left leaving left', 'turn turns turned turning turned',
      'think thinks thought thinking thought', 'say says said saying said',
      'stop stops stopped stopping stopped', 'begin begins began beginning begun',
      'understand understands understood understanding understood', 'cut cuts cut cutting cut',
      'hurt hurts hurt hurting hurt', 'fight fights fought fighting fought'
    ],
    transitive: [
      'bring brings brought bringing brought', 'build builds built building built',
      'buy buys bought buying bought', 'carry carries carried carrying carried',
      'clean cleans cleaned cleaning cleaned', 'close closes closed closing closed', 'cost costs cost costing cost',
      'collect collects collected collecting collected', 'find finds found finding found',
      'have has had having had', 'hold holds held holding held',
      'like likes liked liking liked', 'love loves loved loving loved',
      'make makes made making made', 'meet meets met meeting met',
      'need needs needed needing needed', 'open opens opened opening opened',
      'pick picks picked picking picked', 'see sees saw seeing seen',
      'take takes took taking taken', 'use uses used using used',
      'visit visits visited visiting visited', 'want wants wanted wanting wanted',
      'wash washes washed washing washed', 'watch watches watched watching watched',
      'borrow borrows borrowed borrowing borrowed', 'choose chooses chose choosing chosen',
      'enjoy enjoys enjoyed enjoying enjoyed', 'forget forgets forgot forgetting forgotten',
      'remember remembers remembered remembering remembered',
      'return returns returned returning returned', 'wear wears wore wearing worn',
      'catch catches caught catching caught', 'deliver delivers delivered delivering delivered',
      'feed feeds fed feeding fed', 'fix fixes fixed fixing fixed',
      'follow follows followed following followed', 'hear hears heard hearing heard',
      'invite invites invited inviting invited', 'lose loses lost losing lost',
      'plant plants planted planting planted', 'receive receives received receiving received',
      'repair repairs repaired repairing repaired', 'save saves saved saving saved',
      'send sends sent sending sent', 'teach teaches taught teaching taught',
      'throw throws threw throwing thrown', 'win wins won winning won',
      'hug hugs hugged hugging hugged', 'give gives gave giving given',
      'show shows showed showing shown', 'offer offers offered offering offered',
      'tell tells told telling told', 'lend lends lent lending lent', 'hand hands handed handing handed',
      'break breaks broke breaking broken', 'put puts put putting put',
      'wipe wipes wiped wiping wiped', 'push pushes pushed pushing pushed', 'pull pulls pulled pulling pulled',
      'dye dyes dyed dyeing dyed', 'color colors colored coloring colored',
      'do does did doing done', 'know knows knew knowing known', 'believe believes believed believing believed',
      'notice notices noticed noticing noticed', 'chase chases chased chasing chased',
      'brush brushes brushed brushing brushed', 'touch touches touched touching touched',
      'mean means meant meaning meant', 'stick sticks stuck sticking stuck',
      'light lights lit lighting lit'
    ]
  };

  // Store regular classroom verbs by their object pattern and generate their spellings.
  const regularVerbs = {
    intransitive: 'agree chat disagree hurry nap nod skip slip step worry',
    optional: 'answer ask call change check compare correct erase explain improve match move order pass point practise repeat share shout spell',
    transitive: 'add circle clip copy drop fold glue grab guess join lock measure miss name pronounce rub solve spill stir subtract tap test underline unlock zip'
  };
  const doubledVerbs = words('chat clip drop grab nap nod rub skip slip step stir tap zip');
  function regularVerbRow(base) {
    const changesY = /[^aeiou]y$/.test(base);
    const stem = doubledVerbs.has(base) ? base + base.slice(-1) : base;
    const present = changesY ? base.slice(0, -1) + 'ies'
      : base + (/(?:ch|sh|ss|x|z)$/.test(base) ? 'es' : 's');
    const past = changesY ? base.slice(0, -1) + 'ied' : stem + (base.endsWith('e') ? 'd' : 'ed');
    const ingStem = /[^e]e$/.test(base) ? base.slice(0, -1) : stem;
    return [base, present, past, ingStem + 'ing', past].join(' ');
  }
  Object.keys(regularVerbs).forEach(function (kind) {
    words(regularVerbs[kind]).forEach(base => verbRows[kind].push(regularVerbRow(base)));
  });

  const verbs = new Map();
  const forms = ['base', 'present', 'past', 'progressive', 'participle'];
  Object.keys(verbRows).forEach(function (kind) {
    verbRows[kind].forEach(function (row) {
      const variants = row.split(' ');
      variants.forEach(function (word, index) {
        const entry = verbs.get(word) || { kind: kind, base: variants[0], forms: new Set() };
        entry.forms.add(forms[index]);
        verbs.set(word, entry);
      });
    });
  });

  const irregularPlurals = new Map([
    ['child', 'children'], ['man', 'men'], ['woman', 'women'],
    ['mouse', 'mice'], ['foot', 'feet'], ['tooth', 'teeth'], ['goose', 'geese'],
    ['knife', 'knives'], ['shelf', 'shelves'], ['wife', 'wives'], ['wolf', 'wolves'], ['quiz', 'quizzes']
  ]);
  const uninflectedNouns = words('advice chalk classwork fish glue homework information news people scissors children men women mice feet teeth');
  const pluralNouns = new Set(irregularPlurals.values());
  function regularNounPlural(noun) {
    if (/[^aeiou]y$/.test(noun)) return noun.slice(0, -1) + 'ies';
    return noun + (/(?:ch|sh|s|x)$/.test(noun) ? 'es' : 's');
  }
  nouns.forEach(function (noun) {
    if (irregularPlurals.has(noun) || uninflectedNouns.has(noun)) return;
    pluralNouns.add(regularNounPlural(noun));
  });

  function isLinkingVerb(kind) {
    return kind === 'be' || kind === 'linking' || kind === 'nominalLinking';
  }

  function tokenize(text) {
    const tokens = [];
    const pattern = /[A-Za-z]+(?:['’-][A-Za-z]+)*['’]?|[0-9]+|[^\s]/g;
    let match;
    while ((match = pattern.exec(text))) {
      const raw = match[0];
      const word = raw.toLowerCase();
      const ending = word.match(/['’](s|re|m|d|ll|ve)$/)?.[1] ?? (/[s]['’]$/.test(word) ? '' : undefined);
      const suffixLength = ending === undefined ? 0 : ending.length + 1;
      const base = suffixLength ? word.slice(0, -suffixLength) : word;
      const beEnding = (ending === 're' && (/^(we|you|they|there)$/.test(base) || whAdverbs.has(base))) ||
        (ending === 'm' && base === 'i');
      const haveEnding = ending === 've' && /^(i|you|we|they)$/.test(base);
      const sEnding = ending === 's' && base !== 'let' &&
          (subjects.has(base) || demonstratives.has(base) || base === 'there' || whPronouns.has(base) || whAdverbs.has(base) ||
           nouns.has(base) || /^[A-Z]/.test(raw));
      const modalEnding = /^(d|ll)$/.test(ending) && (subjects.has(base) || demonstratives.has(base) || nouns.has(base) || /^[A-Z]/.test(raw));
      if (beEnding || haveEnding || sEnding || modalEnding || (ending === '' && pluralNouns.has(base))) {
        const seam = pattern.lastIndex - suffixLength;
        tokens.push({ word: base, start: match.index, end: seam, text: raw.slice(0, -suffixLength) });
        tokens.push({ word: "'" + ending, start: seam, end: pattern.lastIndex, text: raw.slice(-suffixLength), joined: true });
      } else {
        tokens.push({ word, start: match.index, end: pattern.lastIndex, text: raw });
      }
    }
    return tokens;
  }

  function analyze(text) {
    const structure = [];
    const details = [];
    const wordClasses = [];
    const issues = [];
    const result = { structure: structure, details: details, wordClasses: wordClasses, issues: issues };
    if (text.length > 1200) {
      issues.push('tooLong');
      return result;
    }
    if (text.trim() === 'El Psy Kongroo.') {
      result.easterEgg = true;
      return result;
    }
    const tokens = tokenize(text);
    const question = tokens.length > 0 && tokens[tokens.length - 1].word === '?';
    if (tokens.length && /^[.!?]$/.test(tokens[tokens.length - 1].word)) tokens.pop();
    if (!tokens.length) {
      issues.push('empty');
      return result;
    }
    const trailingPlease = tokens.length > 2 && tokens[tokens.length - 1].word === 'please' && tokens[tokens.length - 2].word === ',';
    if (tokens.filter(token => !token.joined).length > 35 || tokens.some(function (token, index) {
      if (token.joined) return false;
      if (token.word === ',') return !coordinators.has(tokens[index + 1]?.word) &&
        !(index === 1 && tokens[0].word === 'please') && !(trailingPlease && index === tokens.length - 2);
      return !/^(?:[a-z]+(?:['’-][a-z]+)*|[0-9]{1,4})$/.test(token.word);
    })) {
      issues.push('sentenceLimit');
      return result;
    }

    function word(index) {
      return tokens[index] ? tokens[index].word : '';
    }

    function span(from, to, role, target) {
      const start = tokens[from].start;
      const end = tokens[to - 1].end;
      const mark = { role: role, start: start, end: end, text: text.slice(start, end), target: target };
      if (tokens[from].joined) mark.joined = true;
      return mark;
    }

    function isNameWord(index) {
      const token = tokens[index];
      if (!token || !/^[A-Z][A-Za-z]*(?:['’-][A-Za-z]+)*$/.test(token.text)) return false;
      const value = token.word;
      return !nameStops.has(value) && !determinerRole(value) && !possessivePronouns.has(value) && !subjects.has(value) &&
        !objects.has(value) && !auxiliaries.has(normalizedAuxiliary(index)) && !prepositions.has(value);
    }

    function hasCompoundHead(index) {
      const first = word(index);
      if (!Object.prototype.hasOwnProperty.call(compoundHeads, first)) return false;
      const head = word(index + 1);
      return Array.from(compoundHeads[first]).some(noun => head === noun || head === regularNounPlural(noun));
    }

    function nounPhrase(from, asSubject, afterPreposition, allowBareSingular) {
      const pronouns = asSubject ? subjects : objects;
      const firstWord = word(from);
      const determiner = determinerRole(firstWord);
      const pronounRole = possessivePronouns.has(firstWord) ? 'possessive-pronoun'
        : pronouns.has(firstWord) || demonstratives.has(firstWord) ? 'pronoun' : null;
      const standalone = pronounRole ? { end: from + 1, head: from, modifiers: [], headRole: pronounRole } : null;
      if (standalone && !determiner) return standalone;

      function attachPossession(phrase) {
        if (!tokens[phrase.end]?.joined || !/^'s?$/.test(word(phrase.end))) return phrase;
        const next = phrase.end + 1;
        const possessed = !determinerRole(word(next)) && !subjects.has(word(next)) &&
          nounPhrase(next, asSubject, afterPreposition, true);
        if (possessed && possessed.headRole === 'noun' &&
            (!asSubject || verbGroup(possessed.end, tokens.length))) {
          return { ...possessed, possessor: phrase };
        }
        // Preserve possessive-looking proper names when the following verb is explicit.
        if (phrase.proper && (finiteBe.has(normalizedAuxiliary(next)) || (!asSubject && boundary(next, tokens.length)))) {
          return { ...phrase, end: next };
        }
        return phrase;
      }
      let index = from;
      const prefixes = [];
      if (determiner) {
        prefixes.push({ index: index++, role: determiner });
        if ((determiner === 'possessive-determiner' || firstWord === 'the' || demonstratives.has(firstWord)) &&
            isNumber(word(index))) {
          prefixes.push({ index: index++, role: 'determiner' });
        }
      }
      const first = word(index);
      if ((!determiner || (firstWord === 'the' && prefixes.length === 1)) && !hasCompoundHead(index) && isNameWord(index) &&
          ((!nouns.has(first) && !pluralNouns.has(first) && !adjectives.has(first) &&
            !adverbs.has(first) && !verbs.has(first)) || isNameWord(index + 1))) {
        let end = index + 1;
        while (isNameWord(end) && !verbs.has(word(end))) end++;
        return attachPossession({ end, head: index, modifiers: [], headRole: 'noun', proper: true, prefixes });
      }
      const modifiers = [];
      while (adjectives.has(word(index)) ||
          (degreeWords.has(word(index)) && adjectives.has(word(index + 1)))) {
        const degree = degreeWords.has(word(index)) && adjectives.has(word(index + 1)) ? index : null;
        if (degree !== null) index++;
        // Some familiar adjectives can also be nouns, such as “orange”.
        if (degree === null && (hasCompoundHead(index) || (nouns.has(word(index)) &&
            !nouns.has(word(index + 1)) && !pluralNouns.has(word(index + 1)) && !adjectives.has(word(index + 1))))) break;
        modifiers.push({ index: index++, degree });
      }
      const hasCompound = hasCompoundHead(index) && (determiner || pluralNouns.has(word(index + 1)));
      if (hasCompound) index++;
      const candidate = word(index);
      if (standalone && demonstratives.has(firstWord) && index === from + 1 && verbs.has(candidate)) {
        // A demonstrative can be the subject before a verb that also looks like a noun.
        const nounNumber = /^(this|that)$/.test(firstWord) ? nouns : pluralNouns;
        if (!nounNumber.has(candidate)) return standalone;
      }
      const bare = bareNouns.has(candidate) || pluralNouns.has(candidate) ||
        (afterPreposition && barePlaces.has(candidate));
      if (!(nouns.has(candidate) && (determiner || bare || allowBareSingular)) && !bare) return standalone;
      const phrase = attachPossession({ end: index + 1, head: index, compound: hasCompound, modifiers, headRole: 'noun', prefixes });
      if (!afterPreposition && word(phrase.end) === 'of' && ofComplementHeads.has(word(phrase.head))) {
        const complement = nounPhrase(phrase.end + 1, false, true);
        if (complement) return { ...phrase, end: complement.end, ofComplement: { start: phrase.end, phrase: complement } };
      }
      return phrase;
    }

    function addNounHead(phrase) {
      const head = phrase.compound ? span(phrase.head - 1, phrase.head + 1, 'compound-noun')
        : span(phrase.head, phrase.proper ? phrase.end : phrase.head + 1, phrase.headRole);
      wordClasses.push(head);
      if (phrase.possessor) {
        addNounDetails(phrase.possessor);
        const index = phrase.possessor.end;
        wordClasses.push(span(index, index + 1, 'possessive-marker', head.text));
      }
      (phrase.prefixes || []).forEach(function (prefix) {
        wordClasses.push(span(prefix.index, prefix.index + 1, prefix.role, head.text));
      });
    }

    function nounModifiers(phrase) {
      return phrase.modifiers.flatMap(function ({ index, degree }) {
        const adjective = span(index, index + 1, 'adjective', tokens[phrase.head].text);
        return degree === null ? [adjective] : [span(degree, degree + 1, 'adverb', tokens[index].text), adjective];
      });
    }

    function addNounDetails(phrase) {
      if (phrase.conjuncts) {
        phrase.conjuncts.forEach(addNounDetails);
        phrase.conjunctions.forEach(index => wordClasses.push(span(index, index + 1, 'conjunction')));
        return;
      }
      addNounHead(phrase);
      details.push(...nounModifiers(phrase));
    }

    function coordinatedNouns(start, limit, asSubject) {
      const first = nounPhrase(start, asSubject, false);
      if (!first) return null;
      const conjuncts = [first];
      const conjunctions = [];
      let end = first.end;
      while (end < limit && /^(and|or)$/.test(word(end))) {
        const next = nounPhrase(end + 1, asSubject, false);
        if (!next || next.end > limit || (!boundary(next.end, limit) && !(asSubject && verbGroup(next.end, limit)))) break;
        conjunctions.push(end);
        conjuncts.push(next);
        end = next.end;
      }
      return conjunctions.length ? { end, conjuncts, conjunctions } : first;
    }

    function normalizedAuxiliary(index) {
      const value = word(index).replace(/’/g, "'");
      return negativeAuxiliaries[value] || value;
    }

    function isNegation(index) {
      return word(index) === 'not' || word(index) === 'never';
    }

    function skipVerbAdverbs(index, limit) {
      while (index < limit && (isNegation(index) ||
        (adverbs.has(word(index)) && !ambiguousAdverbs.has(word(index))))) index++;
      return index;
    }

    function contractedAuxiliary(index, limit) {
      if (word(index) === "'re") return 'are';
      if (word(index) === "'m") return 'am';
      if (word(index) === "'ve") return 'have';
      if (word(index) === "'ll") return 'will';
      const main = skipVerbAdverbs(index + 1, limit);
      const value = word(main);
      const entry = verbs.get(value);
      if (word(index) === "'d") {
        const base = entry?.forms.has('base') || /^(be|have|do)$/.test(value);
        const participle = entry?.forms.has('participle') || value === 'been';
        return base && !participle ? 'would' : participle && !base ? 'had' : null;
      }
      if (value === 'been') return 'has';
      if (!entry?.forms.has('participle') || entry.forms.has('progressive')) return 'is';
      const object = nounPhrase(main + 1, false, false);
      if (object && boundary(object.end, limit)) return 'has';
      if (word(main + 1) === 'by') {
        const agent = nounPhrase(main + 2, false, true);
        if (agent && !timeHeads.has(word(agent.head)) && !locations.has(word(agent.head))) return 'is';
      }
      if (entry.kind === 'intransitive' && !adjectives.has(value) && !/^(gone|come)$/.test(value)) return 'has';
      return null;
    }

    function complementOfHelper(helper, start, limit, value = normalizedAuxiliary(helper)) {
      const index = skipVerbAdverbs(start, limit);
      if (index >= limit) return null;
      const next = word(index);
      const entry = verbs.get(next);
      const form = have.has(value) ? 'participle' : be.has(value) ? 'progressive' : 'base';
      const anotherBe = (form === 'base' && next === 'be') || (have.has(value) && next === 'been') ||
        (be.has(value) && next === 'being');
      const anotherHave = form === 'base' && next === 'have';
      if (anotherBe || anotherHave || (form === 'base' && (next === 'do'))) {
        const group = verbAt(index, limit, form);
        if (group) {
          group.helpers.unshift(helper);
          return group;
        }
      }
      if (entry && entry.forms.has(form)) return { head: index, end: index + 1, kind: entry.kind, helpers: [helper] };
      if (be.has(value) && entry?.forms.has('participle') && entry.kind !== 'intransitive' &&
          (!adjectives.has(next) || word(index + 1) === 'by' || value === 'being')) {
        return { head: index, end: index + 1, kind: entry.kind, helpers: [helper], passive: true };
      }
      return null;
    }

    function verbAt(index, limit, expected) {
      if (index >= limit) return null;
      const original = word(index);
      const contracted = tokens[index].joined;
      if (contracted && expected) return null;
      const value = contracted ? contractedAuxiliary(index, limit) : normalizedAuxiliary(index);
      if (contracted && !value) return { head: index, end: index + 1, kind: 'ambiguous-contraction', helpers: [] };
      const entry = verbs.get(value);
      if (expected === 'base' && value !== 'be' && !entry?.forms.has('base')) return null;
      if (auxiliaries.has(value)) {
        const group = complementOfHelper(index, index + 1, limit, value);
        if (group) {
          if (contracted) group.expansion = value;
          return group;
        }
        if (be.has(value)) {
          const end = index + (word(index + 1) === 'not' && index + 1 < limit ? 2 : 1);
          return { head: index, end, kind: 'be', helpers: [], expansion: contracted ? value : undefined };
        }
        if (modals.has(value) || value !== original) return null;
      }
      if (!entry || !(expected ? entry.forms.has(expected) :
        ['base', 'present', 'past'].some(form => entry.forms.has(form)))) return null;
      return { head: index, end: index + 1, kind: entry.kind, helpers: [] };
    }

    function verbGroup(from, limit, expected) {
      return verbAt(skipVerbAdverbs(from, limit), limit, expected);
    }

    function addVerbWords(start, end, verb) {
      const target = tokens[verb.head].text;
      for (let index = start; index < end; index++) {
        if (index === verb.head || verb.helpers.includes(index)) {
          const role = index === verb.head ? 'verb' : 'auxiliary';
          const mark = span(index, index + 1, role);
          mark.negative = word(index) !== normalizedAuxiliary(index);
          mark.modal = role === 'auxiliary' && modals.has(tokens[index].joined ? verb.expansion : normalizedAuxiliary(index));
          mark.linking = role === 'verb' && isLinkingVerb(verb.kind) && !verb.passive;
          if (tokens[index].joined) mark.expansion = verb.expansion;
          if (mark.negative && word(index) !== 'cannot') {
            const auxiliary = normalizedAuxiliary(index);
            const expansion = auxiliary === 'can' ? 'cannot' : auxiliary + ' not';
            mark.expansion = /^[A-Z]/.test(mark.text) ? expansion[0].toUpperCase() + expansion.slice(1) : expansion;
          }
          wordClasses.push(mark);
        } else {
          const role = isNegation(index) ? 'negation' : 'adverb';
          details.push(span(index, index + 1, role, target));
        }
      }
    }

    function prepositionEnd(start) {
      const compound = compoundPrepositions.find(parts => parts.every((part, offset) => word(start + offset) === part));
      if (compound) return start + compound.length;
      return prepositions.has(word(start)) ? start + 1 : start;
    }

    function prepositionalDetail(start, phrase, introducerEnd = prepositionEnd(start)) {
      const detail = span(start, phrase.end, 'preposition');
      detail.preposition = span(start, introducerEnd, 'preposition');
      detail.modifiers = nounModifiers(phrase);
      addNounHead(phrase);
      details.push(detail);
      return detail;
    }

    function timePhraseEnd(start) {
      return timeDeterminers.has(word(start)) && timeHeads.has(word(start + 1)) ? start + 2 : start;
    }

    function boundary(at, limit) {
      return at === limit || (at < limit && (word(at) === ',' || coordinators.has(word(at)) ||
        prepositionEnd(at) > at || subordinators.has(word(at)) || adverbs.has(word(at)) || timePhraseEnd(at) > at));
    }

    function addIssue(issue) {
      if (!issues.includes(issue)) issues.push(issue);
    }

    function addNounPhraseDetails(mark, phrase) {
      addNounDetails(phrase);
      if (phrase.ofComplement) {
        const { start, phrase: complement } = phrase.ofComplement;
        const detail = prepositionalDetail(start, complement);
        detail.target = tokens[phrase.head].text;
        mark.children = [...(mark.children || (mark.embedded ? [mark.embedded] : [])), detail];
        delete mark.embedded;
      }
    }

    function nounMark(start, phrase, role) {
      const mark = span(start, phrase.end, role);
      addNounPhraseDetails(mark, phrase);
      return mark;
    }

    function adjectiveComplement(start, limit, referent, role) {
      const definiteSuperlative = word(start) === 'the' && (superlatives.has(word(start + 1)) ||
        (word(start + 1) === 'most' && adjectives.has(word(start + 2))));
      const degreeStart = start + (definiteSuperlative ? 1 : 0);
      const head = degreeWords.has(word(degreeStart)) ? degreeStart + 1 : degreeStart;
      const secondStart = head + 2;
      const second = degreeWords.has(word(secondStart)) ? secondStart + 1 : secondStart;
      const paired = word(head + 1) === 'and' && adjectives.has(word(second)) && boundary(second + 1, limit);
      const adjectiveEnd = paired ? second + 1 : head + 1;
      const hasComparison = !paired && adjectiveEnd < limit && word(adjectiveEnd) === 'than' &&
        (comparatives.has(word(head)) || word(degreeStart) === 'more');
      if (!adjectives.has(word(head)) || (!hasComparison && !boundary(adjectiveEnd, limit))) return null;
      const comparison = hasComparison ? nounPhrase(adjectiveEnd + 1, false, false) : null;
      const completeComparison = comparison && boundary(comparison.end, limit);
      const activity = !paired && adjectiveIngPrepositions.get(word(adjectiveEnd))?.has(word(head)) &&
        ingClauseAt(adjectiveEnd + 1, limit);
      const adjectiveObject = !paired && !activity && adjectiveIngPrepositions.get(word(adjectiveEnd))?.has(word(head)) &&
        nounPhrase(adjectiveEnd + 1, false, true);
      const fullAdjectiveObject = adjectiveObject && boundary(adjectiveObject.end, limit);
      const end = activity ? activity.end : fullAdjectiveObject ? adjectiveObject.end : completeComparison ? comparison.end : adjectiveEnd;
      function describe(first, adjective) {
        if (first < adjective) details.push(span(first, adjective, 'adverb', tokens[adjective].text));
        details.push(span(adjective, adjective + 1, 'adjective', referent));
      }
      if (definiteSuperlative) wordClasses.push(span(start, degreeStart, 'article'));
      describe(degreeStart, head);
      if (paired) {
        wordClasses.push(span(head + 1, secondStart, 'conjunction'));
        describe(secondStart, second);
      }
      const mark = span(start, end, role);
      mark.describesSubject = role === 'complement';
      if (completeComparison) mark.embedded = prepositionalDetail(adjectiveEnd, comparison, adjectiveEnd + 1);
      if (activity) {
        const phrase = span(adjectiveEnd, end, 'preposition');
        phrase.preposition = span(adjectiveEnd, adjectiveEnd + 1, 'preposition');
        phrase.adjectiveTarget = tokens[head].text;
        phrase.children = [activity.mark];
        wordClasses.push(phrase.preposition);
        mark.embedded = phrase;
      } else if (fullAdjectiveObject) {
        mark.embedded = prepositionalDetail(adjectiveEnd, adjectiveObject);
        mark.embedded.adjectiveTarget = tokens[head].text;
      }
      return { mark, end };
    }

    function startsIngClause(start, limit) {
      const index = skipVerbAdverbs(start, limit);
      if (index >= limit) return false;
      const head = word(index);
      return head === 'being' || (head.endsWith('ing') && verbs.get(head)?.forms.has('progressive'));
    }

    function ingClauseAt(start, limit, options) {
      if (!startsIngClause(start, limit)) return null;
      const saved = [details.length, wordClasses.length, issues.length];
      const clause = parseClause(start, limit, {
        bare: true, nested: true, verbForm: 'progressive', ...options
      });
      if (!clause || !clauseBoundary(clause.end, limit) || issues.slice(saved[2]).includes('incomplete')) {
        details.length = saved[0];
        wordClasses.length = saved[1];
        issues.length = saved[2];
        return null;
      }
      const headStart = tokens[skipVerbAdverbs(start, limit)].start;
      const head = wordClasses.find(word => word.start === headStart);
      if (head) head.gerund = true;
      const mark = span(start, clause.end, 'ing-clause');
      mark.children = clause.marks;
      return { mark, end: clause.end };
    }

    function ingSubjectAt(start, limit) {
      if (!startsIngClause(start, limit)) return null;
      for (let end = start + 1; end < limit && !clauseBoundary(end, limit); end++) {
        if (!verbAt(end, limit)) continue;
        const clause = ingClauseAt(start, end);
        if (clause) return { end, clause: clause.mark };
      }
      return null;
    }

    function ingVerbComplementAt(start, limit) {
      const first = ingClauseAt(start, limit);
      if (!first) return null;
      const children = [first.mark];
      let end = first.end;
      while (end < limit && /^(and|or)$/.test(word(end))) {
        const next = ingClauseAt(end + 1, limit);
        if (!next) break;
        wordClasses.push(span(end, end + 1, 'conjunction'));
        children.push(next.mark);
        end = next.end;
      }
      const mark = span(start, end, 'verb-complement');
      mark.children = children;
      return { mark, end };
    }

    function worthComplementAt(start, limit, referent, subject) {
      const head = word(start) === 'well' ? start + 1 : start;
      const action = head + 1;
      if (word(head) !== 'worth') return null;
      const clause = ingClauseAt(action, limit, { nominalGap: true, worthTarget: referent, worthSubject: subject });
      if (!clause) return null;
      if (head !== start) details.push(span(start, head, 'adverb', tokens[head].text));
      details.push(span(head, action, 'adjective', referent));
      const mark = span(start, clause.end, 'complement');
      mark.describesSubject = true;
      mark.worth = true;
      mark.children = [clause.mark];
      return { mark, end: clause.end };
    }

    function complementAt(start, limit, kind, referent, subject) {
      const description = worthComplementAt(start, limit, referent, subject) || adjectiveComplement(start, limit, referent, 'complement');
      if (description) return description;
      if (kind === 'linking') return null;
      const phrase = nounPhrase(start, false, false);
      if (!phrase || !boundary(phrase.end, limit)) return null;
      return { mark: nounMark(start, phrase, 'complement'), end: phrase.end };
    }

    function infinitiveAt(start, limit, host, referent, prospective = false) {
      if (word(start) !== 'to' || (!prospective && !infinitiveHosts.has(host))) return null;
      const verb = verbAt(start + 1, limit, 'base');
      if (!verb || verb.head !== start + 1) return null;
      const linking = isLinkingVerb(verb.kind);
      const rest = verb.end;
      let tail;
      if (linking) tail = complementAt(rest, limit, verb.kind, referent);
      else if (verb.kind !== 'intransitive') {
        const phrase = nounPhrase(rest, false, false);
        if (phrase && boundary(phrase.end, limit)) tail = { mark: nounMark(rest, phrase, 'object'), end: phrase.end };
      }
      if (!tail && (linking || verb.kind === 'transitive' || !boundary(rest, limit))) return null;
      const end = tail ? tail.end : rest;
      const mark = span(start, end, 'infinitive');
      if (tail) mark.embedded = tail.mark;
      wordClasses.push(span(start, start + 1, 'infinitive-marker'));
      addVerbWords(start + 1, rest, verb);
      return { mark, end };
    }

    function nominalWhClauseAt(start, limit, role) {
      if (start + 1 >= limit || !whPronouns.has(word(start))) return null;
      const saved = [details.length, wordClasses.length, issues.length];
      const overtSubject = nounPhrase(start + 1, true, false);
      const subject = { head: start, end: start + 1, wh: true };
      const clause = overtSubject ? parseClause(start + 1, limit, { nested: true, nominalGap: true })
        : parseClause(start, limit, { nested: true, subject });
      if (clause && clauseBoundary(clause.end, limit) && issues.length === saved[2] && (!overtSubject || clause.gap)) {
        const mark = span(start, clause.end, role);
        if (overtSubject) {
          const front = span(start, start + 1, clause.gap.role, clause.gap.verb);
          front.fronted = true;
          mark.children = [front, ...clause.marks];
          wordClasses.push(span(start, start + 1, 'pronoun'));
        } else {
          mark.children = clause.marks;
        }
        return { mark, end: clause.end };
      }
      details.length = saved[0];
      wordClasses.length = saved[1];
      issues.length = saved[2];
      return null;
    }

    function clauseBoundary(index, limit) {
      return index === limit || (index < limit &&
        (coordinators.has(word(index)) || (word(index) === ',' && coordinators.has(word(index + 1)))));
    }

    // Relative clauses precede the main predicate. Accept a split only if its inner clause fits.
    function relativeAt(start, limit) {
      if (!/^(that|who|which)$/.test(word(start))) return null;
      const overtSubject = nounPhrase(start + 1, true, false);
      for (let end = start + 2; end < limit; end++) {
        if (!verbGroup(end, limit)) continue;
        const saved = [details.length, wordClasses.length, issues.length];
        const inner = parseClause(start + 1, end, {
          bare: !overtSubject, finite: true, elidedObject: !!overtSubject, nested: true
        });
        if (inner && inner.end === end && issues.length === saved[2]) {
          const marker = Object.assign(span(start, start + 1, 'pronoun'), { relative: true });
          wordClasses.push(marker);
          const children = overtSubject ? inner.marks : [span(start, start + 1, 'subject'), ...inner.marks];
          return { mark: Object.assign(span(start, end, 'relative-clause'), { children }), end };
        }
        details.length = saved[0];
        wordClasses.length = saved[1];
        issues.length = saved[2];
      }
      return null;
    }

    function particleAt(index, base, object, separated) {
      const options = Object.prototype.hasOwnProperty.call(particles, base) ? particles[base] : null;
      const particle = options && Object.prototype.hasOwnProperty.call(options, word(index)) && options[word(index)];
      if (!particle || !object) return false;
      return particle === true || (separated && object.headRole === 'pronoun') || particle.has(word(object.head));
    }

    function parseClause(start, limit, options) {
      const marks = [];
      const subject = options.subject || (!options.bare && (coordinatedNouns(start, limit, true) || ingSubjectAt(start, limit)));
      if (!subject && !options.bare) return null;
      let verbStart = subject ? subject.end : start;
      let relative;
      let subjectPlace;
      if (subject && subject.headRole === 'noun' && !options.nested) {
        relative = relativeAt(verbStart, limit);
        if (relative) verbStart = relative.end;
        else if (!options.inverted && (positionWords.has(word(verbStart)) || prepositionEnd(verbStart) > verbStart + 1)) {
          const place = nounPhrase(prepositionEnd(verbStart), false, true);
          if (place && locations.has(word(place.head)) && verbGroup(place.end, limit)) {
            subjectPlace = place;
            verbStart = place.end;
          }
        }
      }

      const helper = options.inverted;
      const helperValue = options.invertedExpansion || normalizedAuxiliary(helper);
      const verbForm = options.verbForm || (options.bare && !options.finite && !options.existential ? 'base' : undefined);
      let verb = helper !== undefined ? complementOfHelper(helper, verbStart, limit, helperValue)
        : verbGroup(verbStart, limit, verbForm);
      if (!verb && helper !== undefined && finiteBe.has(helperValue)) {
        const end = verbStart + (verbStart < limit && word(verbStart) === 'not' ? 1 : 0);
        verb = { head: helper, end, helpers: [], kind: 'be' };
      }
      if (!verb) return null;
      const entry = verbs.get(word(verb.head));
      const base = entry?.base;
      if (options.elidedObject && (verb.passive || verb.kind === 'intransitive' || isLinkingVerb(verb.kind))) return null;
      const referent = subject ? text.slice(tokens[start].start, tokens[verbStart - 1].end) : null;
      if (helper !== undefined) {
        verb.expansion = options.invertedExpansion;
        addVerbWords(helper, helper + 1, verb);
        const mark = span(helper, helper + 1, verb.head === helper ? 'verb' : 'auxiliary');
        mark.passive = verb.passive;
        mark.negative = word(helper) !== normalizedAuxiliary(helper);
        mark.modal = mark.role === 'auxiliary' && modals.has(normalizedAuxiliary(helper));
        mark.expansion = options.invertedExpansion;
        marks.push(mark);
        if (options.existential) {
          const there = span(start - 1, start, 'existential-marker');
          marks.push(there);
          wordClasses.push(there);
        }
      }
      if (subject) {
        const subjectMark = span(start, verbStart, 'subject');
        if (relative) subjectMark.children = [relative.mark];
        if (subjectPlace) {
          subjectMark.embedded = prepositionalDetail(subject.end, subjectPlace);
          subjectMark.embedded.target = tokens[subject.head].text;
        }
        if (subject.clause) subjectMark.children = [subject.clause];
        else if (subject.wh) wordClasses.push(span(start, subject.end, 'pronoun'));
        else addNounPhraseDetails(subjectMark, subject);
        marks.push(subjectMark);
      }

      let index = verb.end;
      if (verb.kind === 'ambiguous-contraction') {
        const mark = span(verbStart, index, 'ambiguous-contraction');
        mark.hadOrWould = word(verbStart) === "'d";
        marks.push(mark);
        wordClasses.push(mark);
        addIssue(mark.hadOrWould ? 'ambiguousD' : 'ambiguousContraction');
        return { marks, end: limit };
      }
      const linking = isLinkingVerb(verb.kind) && !verb.passive;
      const transitive = !verb.passive && verb.kind !== 'intransitive';
      const canTakeObject = transitive && !options.elidedObject && !options.frontObject && !options.existential;
      const ordinaryRange = verbStart < verb.end;
      const verbMark = ordinaryRange ? span(verbStart, verb.end, verb.head < verbStart ? 'negation' : 'verb') : null;
      if (verbMark) {
        verbMark.passive = verb.passive;
        if (verbMark.joined) verbMark.expansion = verb.expansion;
        marks.push(verbMark);
        addVerbWords(verbStart, verb.end, verb);
      }
      const headWord = wordClasses.find(mark => mark.start === tokens[verb.head].start);
      const verbText = tokens[verb.head].text;
      let hasObject = (!!options.frontObject && !linking) || !!options.elidedObject;
      let hasComplement = false;
      let hasPlace = false;
      let gap;

      const ahead = nounPhrase(index + 1, false, false);
      const prospective = word(verb.head) === 'going' && verb.helpers.some(helper =>
        be.has(tokens[helper].joined ? verb.expansion : normalizedAuxiliary(helper)));
      const future = prospective && infinitiveAt(index, limit, word(verb.head), referent, true);
      if (future) {
        marks.push(future.mark);
        index = future.end;
        hasComplement = true;
      } else if (canTakeObject && verbMark && particleAt(index, base, ahead, false) && boundary(ahead.end, limit)) {
        marks[marks.length - 1] = span(verbStart, index + 1, 'verb');
        marks[marks.length - 1].particle = true;
        wordClasses.push(span(index, index + 1, 'particle'));
        marks.push(nounMark(index + 1, ahead, 'object'));
        index = ahead.end;
        hasObject = true;
      } else if (options.existential) {
        const present = nounPhrase(index, true, false);
        if (present && boundary(present.end, limit)) {
          const mark = nounMark(index, present, 'subject');
          mark.existential = true;
          marks.push(mark);
          index = present.end;
          hasComplement = true;
        }
      } else {
        const complement = linking && (nominalWhClauseAt(index, limit, 'complement') ||
          complementAt(index, limit, verb.kind, referent, subject));
        if (complement) {
          marks.push(complement.mark);
          index = complement.end;
          hasComplement = true;
        } else if ((canTakeObject && (!linking || transitiveLinking.has(base) || base === 'look')) ||
                   (options.frontObject && contentVerbs.has(base))) {
          const takesActivity = canTakeObject && ingVerbHosts.has(base);
          const nominalActivity = takesActivity && nounPhrase(index, false, false);
          const action = takesActivity &&
            !(nominalActivity && boundary(nominalActivity.end, limit)) && ingVerbComplementAt(index, limit);
          if (action) {
            action.mark.target = tokens[verb.head].text;
            if (subject?.headRole === 'pronoun' && !verb.helpers.length) {
              action.mark.activitySubject = word(subject.head) === 'i' ? 'I' : word(subject.head);
            }
          }
          const nonFinite = action || (canTakeObject && infinitiveAt(index, limit, word(verb.head), referent));
          const whContent = canTakeObject && !nonFinite && contentVerbs.has(base) &&
            nominalWhClauseAt(index, limit, 'content-clause');
          const contentStart = index + (word(index) === 'that' ? 1 : 0);
          const content = !nonFinite && !whContent && contentVerbs.has(base) && contentStart < limit &&
            parseClause(contentStart, limit, { nested: true, nominalGap: options.nominalGap || !!options.frontObject });
          if (nonFinite || whContent || content) {
            if (nonFinite || whContent) {
              const tail = nonFinite || whContent;
              marks.push(tail.mark);
              index = tail.end;
            } else {
              if (contentStart !== index) {
                wordClasses.push(Object.assign(span(index, contentStart, 'conjunction'), { clauseMarker: true }));
              }
              marks.push(Object.assign(span(index, content.end, 'content-clause'), { children: content.marks }));
              index = content.end;
              gap = content.gap;
            }
            hasComplement = true;
          } else if (canTakeObject) {
            let object = coordinatedNouns(index, limit, false);
            const second = object && recipients.has(base) && nounPhrase(object.end, false, false);
            if (second && boundary(second.end, limit)) {
              marks.push(nounMark(index, object, 'recipient'));
              index = object.end;
              object = second;
            }
            if (object && particleAt(object.end, base, object, true) && boundary(object.end + 1, limit)) {
              marks.push(nounMark(index, object, 'object'));
              marks.push(span(object.end, object.end + 1, 'verb-particle'));
              if (verbMark) verbMark.particle = true;
              wordClasses.push(span(object.end, object.end + 1, 'particle'));
              index = object.end + 1;
              hasObject = true;
            } else if (object && base !== 'look' && !(verb.kind === 'optional' && timePhraseEnd(index) === object.end)) {
              // A following adjective can describe a change to the object.
              const description = resultVerbs.has(base) &&
                adjectiveComplement(object.end, limit, text.slice(tokens[index].start, tokens[object.end - 1].end), 'object-complement');
              if (description || boundary(object.end, limit)) {
                const mark = nounMark(index, object, 'object');
                marks.push(mark);
                if (description) marks.push(description.mark);
                index = description ? description.end : object.end;
                hasObject = true;
              }
            }
          }
        }
      }

      let strandedPreposition;
      while (index < limit) {
        const current = word(index);
        const prepEnd = prepositionEnd(index);
        const timeEnd = timePhraseEnd(index);
        const subordinate = subordinators.has(current) && !options.nested && parseClause(index + 1, limit, { nested: true });
        if (subordinate) {
          const role = /^(after|before|when|while|until)$/.test(current) ? 'time-clause' : 'adverbial-clause';
          wordClasses.push(span(index, index + 1, 'conjunction'));
          marks.push(Object.assign(span(index, subordinate.end, role), { children: subordinate.marks }));
          index = subordinate.end;
        } else if (timeEnd > index && boundary(timeEnd, limit)) {
          const time = span(index, timeEnd, 'time-adjunct');
          marks.push(time);
          details.push(time);
          wordClasses.push(span(index, index + 1, 'determiner', tokens[index + 1].text));
          wordClasses.push(span(index + 1, timeEnd, 'noun'));
          index = timeEnd;
        } else if (((options.frontObject && index + 1 === limit) ||
            (options.worthSubject && clauseBoundary(index + 1, limit))) &&
            particleAt(index, base, options.frontObject || options.worthSubject, true)) {
          marks.push(span(index, index + 1, 'verb-particle'));
          wordClasses.push(span(index, index + 1, 'particle'));
          index++;
        } else if (prepEnd > index && ((options.frontObject && prepEnd === limit) ||
            (options.worthTarget && clauseBoundary(prepEnd, limit))) &&
            current !== 'inside' && current !== 'outside') {
          const target = options.worthTarget || text.slice(tokens[0].start, tokens[options.frontObject.end - 1].end);
          strandedPreposition = span(index, prepEnd, 'stranded-preposition', target);
          if (options.worthTarget) strandedPreposition.subjectLinked = true;
          marks.push(strandedPreposition);
          wordClasses.push(span(index, prepEnd, 'preposition'));
          if (options.frontObject) hasObject = false;
          hasComplement = true;
          index = prepEnd;
        } else if (prepEnd > index && !((current === 'outside' || current === 'inside') && index === limit - 1)) {
          const phrase = nounPhrase(prepEnd, false, true);
          if (!phrase || !boundary(phrase.end, limit)) break;
          const noun = word(phrase.head);
          const detail = prepositionalDetail(index, phrase);
          detail.temporal = timePrepositions.has(current) && (timeHeads.has(noun) || mealTimes.has(noun) ||
            ((current === 'after' || current === 'before') && eventTimes.has(noun)));
          detail.duration = current === 'for' && durationUnits.has(noun);
          detail.distance = current === 'for' && distanceUnits.has(noun) && travelVerbs.has(base);
          detail.recipient = current === 'to' && hasObject && recipients.has(base);
          detail.agent = current === 'by' && verb.passive && !detail.temporal && !locations.has(noun);
          const candidatePlace = prepEnd > index + 1 || positionWords.has(current) ||
            (!hasObject && (movementPlaces.has(current) || current === 'up' || current === 'down'));
          detail.locative = !detail.temporal && !detail.recipient && !detail.agent &&
            candidatePlace && (locations.has(noun) || (phrase.proper && geographicContexts.has(word(verb.head))));
          if (detail.locative && hasObject && perceptionVerbs.has(base)) detail.locative = false;
          hasPlace = hasPlace || detail.locative;
          marks.push(detail);
          if (!(detail.locative || detail.temporal || detail.duration || detail.distance || detail.recipient || detail.agent)) addIssue('attachment');
          index = phrase.end;
        } else if (degreeWords.has(current) && adverbs.has(word(index + 1)) && !prepositions.has(word(index + 1)) && index + 1 < limit) {
          details.push(span(index, index + 1, 'adverb', tokens[index + 1].text));
          details.push(span(index + 1, index + 2, 'adverb', verbText));
          index += 2;
        } else if (adverbs.has(current) && !degreeWords.has(current)) {
          const detail = span(index, index + 1, isNegation(index) ? 'negation' : 'adverb', verbText);
          if (/^(here|there|home|outside|inside|abroad|upstairs|downstairs)$/.test(current)) {
            detail.target = undefined;
            detail.locative = true;
            marks.push(detail);
            hasPlace = true;
          }
          details.push(detail);
          index++;
        } else {
          break;
        }
      }
      if (headWord && (hasObject || (base === 'look' && (hasPlace || strandedPreposition)))) headWord.linking = false;
      const mainVerbMark = verb.head === helper ? marks[0] : verbMark;
      if (mainVerbMark && !options.existential && headWord?.linking) mainVerbMark.linking = true;
      if (options.nominalGap && !hasObject && !hasComplement && clauseBoundary(index, limit)) {
        if (linking && !hasPlace && verb.kind !== 'linking') gap = { role: 'complement', verb: verbText };
        else if (transitive && !linking) gap = { role: 'object', verb: verbText };
      }
      if (!gap && ((linking && !hasObject && !hasComplement && !options.frontComplement &&
          !(verb.kind === 'be' && (hasPlace || options.placeQuestion)) && base !== 'look') ||
          (!verb.passive && verb.kind === 'transitive' && !hasObject && !hasComplement))) addIssue('incomplete');
      return { marks, end: index, strandedPreposition, gap };
    }

    function questionAt(limit) {
      const first = word(0);
      const questionWord = whPronouns.has(first) || whAdverbs.has(first);
      const degree = first === 'how' && adjectives.has(word(1)) && finiteBe.has(normalizedAuxiliary(2));
      const quantity = first === 'how' && /^(many|much)$/.test(word(1));
      const whPhrase = quantity ? nounPhrase(2, false, false, true)
        : /^(what|which)$/.test(first) && nounPhrase(1, false, false, true);
      const head = whPhrase ? whPhrase.end : degree || quantity ? 2 : questionWord ? 1 : 0;
      const expansion = tokens[head]?.joined ? contractedAuxiliary(head, limit) : undefined;
      const auxiliary = expansion || normalizedAuxiliary(head);
      const inverted = finiteBe.has(auxiliary) || have.has(auxiliary) || doForms.has(auxiliary) || modals.has(auxiliary);
      if (inverted) {
        const nominal = whPronouns.has(first) || quantity;
        const copula = finiteBe.has(auxiliary);
        const frontObject = nominal && !(quantity && !whPhrase && copula) && (whPhrase || { end: head, head: 0, headRole: 'pronoun' });
        const existential = (!questionWord || !nominal) && word(head + 1) === 'there' &&
          (finiteBe.has(auxiliary) || (have.has(auxiliary) && word(head + 2) === 'been'));
        const clause = parseClause(head + (existential ? 2 : 1), limit, {
          inverted: head, invertedExpansion: expansion, frontObject, frontComplement: (nominal || degree) && copula,
          placeQuestion: first === 'where', nested: true, bare: existential, existential
        });
        if (clause) {
          if (questionWord) {
            const price = quantity && !whPhrase && clause.marks.some(mark =>
              mark.role === 'verb' && /^cost$/i.test(mark.text));
            const role = clause.strandedPreposition ? 'prepositional-object' : degree ? 'complement'
              : price ? 'verb-complement'
              : !nominal ? 'question-adjunct' : clause.gap?.role ||
                (copula && clause.marks[0].role === 'verb' ? 'complement' : 'object');
            const mark = span(0, head, role, clause.strandedPreposition?.text || clause.gap?.verb);
            if (clause.gap) {
              mark.fronted = true;
            }
            mark.questionWord = first;
            if (degree) mark.describesSubject = true;
            if (quantity && !whPhrase) mark.questionWord = 'how much';
            clause.marks.unshift(mark);
            wordClasses.push(span(0, 1, degree || quantity ? 'question-adverb' :
              whPhrase ? 'determiner' : nominal ? 'pronoun' : 'question-adverb',
              whPhrase && !quantity ? tokens[whPhrase.head].text : undefined));
            if (degree || quantity) {
              wordClasses.push(span(1, 2, degree ? 'adjective' : whPhrase ? 'determiner' : 'pronoun'));
            }
            if (whPhrase) addNounDetails(whPhrase);
          }
          return clause;
        }
      }
      if (whPronouns.has(first)) {
        const subject = whPhrase || { end: 1, head: 0, wh: true };
        const clause = parseClause(0, limit, { subject, nested: true });
        if (clause && whPhrase) wordClasses.push(span(0, 1, 'determiner', tokens[whPhrase.head].text));
        return clause;
      }
      return null;
    }

    const limit = tokens.length - (trailingPlease ? 2 : 0);
    const beginning = word(0);
    const suggestion = /^let['’]s$/.test(beginning);
    const please = beginning === 'please';
    const thereAux = beginning === 'there' && (tokens[1]?.joined ? contractedAuxiliary(1, limit) : normalizedAuxiliary(1));
    const existential = finiteBe.has(thereAux) || (have.has(thereAux) && word(skipVerbAdverbs(2, limit)) === 'been');
    const initialAux = normalizedAuxiliary(0);
    const possibleInversion = auxiliaries.has(initialAux) && nounPhrase(1, true, false);
    const invertedOrder = possibleInversion &&
      (finiteBe.has(initialAux) || complementOfHelper(0, possibleInversion.end, limit));
    const questionForm = question || whPronouns.has(beginning) || whAdverbs.has(beginning) || invertedOrder;
    const firstVerb = verbGroup(0, limit, 'base');
    const command = !questionForm && !suggestion && !existential &&
      (please || (firstVerb && !nounPhrase(0, true, false)));
    const start = suggestion || please || existential ? (please && word(1) === ',' ? 2 : 1) : 0;
    let clause = questionForm ? questionAt(limit) : parseClause(start, limit, { bare: command || suggestion || existential, existential });
    if (!clause && questionForm && !whPronouns.has(beginning) && !whAdverbs.has(beginning)) {
      // A declarative word order is also possible in a confirmation question.
      clause = parseClause(0, limit, {});
    }
    if (!clause) {
      const fragment = nounPhrase(0, true, false);
      if (fragment && fragment.end === limit) structure.push(nounMark(0, fragment, 'noun-phrase'));
      addIssue('noClause');
    } else {
      if (command || suggestion) result.construction = suggestion ? 'suggestion' : 'command';
      if (please) wordClasses.push(span(0, 1, 'politeness-marker'));
      if (trailingPlease) wordClasses.push(span(limit + 1, limit + 2, 'politeness-marker'));
      if (suggestion) {
        structure.push(span(0, 1, 'suggestion-marker'));
        wordClasses.push(span(0, 1, 'suggestion-marker'));
      }
      if (existential) {
        structure.push(span(0, 1, 'existential-marker'));
        wordClasses.push(span(0, 1, 'existential-marker'));
      }
      structure.push(...clause.marks);
      let index = clause.end;
      while (index < limit && !questionForm) {
        const conjunction = index + (word(index) === ',' ? 1 : 0);
        if (!coordinators.has(word(conjunction))) break;
        const nextClause = parseClause(conjunction + 1, limit, {});
        const continuation = nextClause || (word(index) !== ',' &&
          parseClause(conjunction + 1, limit, { bare: true, finite: true }));
        if (!continuation) break;
        if (!nextClause) {
          const predicate = continuation.marks.find(mark => mark.role === 'verb');
          if (predicate) predicate.sharedSubject = true;
        }
        wordClasses.push(span(conjunction, conjunction + 1, 'conjunction'));
        structure.push(...continuation.marks);
        index = continuation.end;
      }
      if (index < limit) addIssue('unmarked');
    }

    details.sort((a, b) => a.start - b.start);
    details.forEach(function (detail) {
      if (detail.preposition) wordClasses.push(detail.preposition, ...detail.modifiers);
      else if (detail.role !== 'time-adjunct') wordClasses.push(detail);
    });
    wordClasses.sort((a, b) => a.start - b.start);
    return result;
  }

  window.SentenceExplorerAnalyzer = { analyze: analyze };
})();
