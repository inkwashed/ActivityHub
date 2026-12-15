const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const context = { window: {} };
const source = path.join(__dirname, '../apps/sentence-explorer/analyzer.js');
vm.runInNewContext(fs.readFileSync(source, 'utf8'), context);
const analyze = context.window.SentenceExplorerAnalyzer.analyze;

function marks(sentence, view) {
  const list = analyze(sentence)[view];
  let end = 0;
  return Array.from(list, item => {
    assert.ok(item.start >= end, 'Spans should follow source order and not overlap.');
    assert.equal(sentence.slice(item.start, item.end), item.text);
    end = item.end;
    return [item.role, item.text, item.target || ''];
  });
}

const dog = 'The small dog runs quickly.';
assert.deepEqual(marks(dog, 'structure'), [['subject', 'The small dog', ''], ['verb', 'runs', '']]);
assert.deepEqual(marks(dog, 'details'), [['adjective', 'small', 'dog'], ['adverb', 'quickly', 'runs']]);
assert.deepEqual(marks('I bought a red bag.', 'structure').at(-1), ['object', 'a red bag', '']);
assert.deepEqual(marks('I bought a red bag.', 'details'), [['adjective', 'red', 'bag']]);
assert.deepEqual(marks('She is happy.', 'structure').at(-1), ['complement', 'happy', '']);
assert.deepEqual(marks('She is happy.', 'details'), [['adjective', 'happy', 'She']]);
assert.equal(analyze('She is happy.').structure.at(-1).describesSubject, true);
assert.deepEqual(marks('She is here.', 'structure').at(-1), ['adverb', 'here', '']);
assert.deepEqual(marks('He is a teacher.', 'structure').at(-1), ['complement', 'a teacher', '']);

for (const verb of ["'m", '’m', ' am']) {
  const sentence = `I${verb} a big fan of his work.`;
  assert.deepEqual(marks(sentence, 'structure'), [
    ['subject', 'I', ''], ['verb', verb.trim(), ''], ['complement', 'a big fan of his work', '']
  ]);
  const result = analyze(sentence);
  const phrase = result.structure[2].children[0];
  assert.deepEqual([phrase.role, phrase.text, phrase.target], ['preposition', 'of his work', 'fan']);
  assert.deepEqual(marks(sentence, 'wordClasses').slice(2), [
    ['article', 'a', 'fan'], ['adjective', 'big', 'fan'], ['noun', 'fan', ''],
    ['preposition', 'of', ''], ['possessive-determiner', 'his', 'work'], ['noun', 'work', '']
  ]);
  assert.equal(result.issues.length, 0);
}

assert.deepEqual(marks('She is a member of the club.', 'structure').at(-1),
  ['complement', 'a member of the club', '']);
assert.deepEqual(marks('A friend of mine found a piece of paper.', 'structure'), [
  ['subject', 'A friend of mine', ''], ['verb', 'found', ''], ['object', 'a piece of paper', '']
]);
assert.deepEqual(marks('She is a teacher in the library.', 'structure').at(-1),
  ['preposition', 'in the library', '']);

const giraffes = 'Giraffes can clean their ears with their long tongues.';
assert.deepEqual(marks(giraffes, 'structure'), [
  ['subject', 'Giraffes', ''], ['verb', 'can clean', ''], ['object', 'their ears', ''],
  ['preposition', 'with their long tongues', '']
]);
assert.deepEqual(Array.from(analyze(giraffes).issues), ['attachment']);

const preschool = analyze('Children in the preschool classroom nap after lunch.');
assert.deepEqual(Array.from(preschool.structure, mark => mark.role), ['subject', 'verb', 'preposition']);
assert.equal(preschool.structure[0].embedded.target, 'Children');
assert.equal(preschool.structure[2].temporal, true);
assert.equal(preschool.wordClasses.find(mark => mark.text === 'preschool classroom').role, 'compound-noun');
assert.equal(preschool.issues.length, 0);
assert.deepEqual(marks('They were napping.', 'structure').at(-1), ['verb', 'were napping', '']);

const library = 'We can read books in the library.';
assert.deepEqual(marks(library, 'structure'), [['subject', 'We', ''], ['verb', 'can read', ''], ['object', 'books', ''], ['preposition', 'in the library', '']]);
assert.equal(analyze(library).details[0].preposition.text, 'in');
assert.equal(analyze(library).issues.length, 0);
assert.equal(analyze(library).structure.at(-1).locative, true);
assert.deepEqual(marks('The small dog can read books quickly in the quiet library.', 'wordClasses'), [
  ['article', 'The', 'dog'],
  ['adjective', 'small', 'dog'], ['noun', 'dog', ''], ['auxiliary', 'can', ''],
  ['verb', 'read', ''], ['noun', 'books', ''], ['adverb', 'quickly', 'read'],
  ['preposition', 'in', ''], ['article', 'the', 'library'], ['adjective', 'quiet', 'library'], ['noun', 'library', '']
]);
assert.deepEqual(marks('I saw him.', 'wordClasses'), [['pronoun', 'I', ''], ['verb', 'saw', ''], ['pronoun', 'him', '']]);
const soup = 'The soup on the stove smells wonderful.';
assert.deepEqual(marks(soup, 'structure'), [['subject', 'The soup on the stove', ''], ['verb', 'smells', ''], ['complement', 'wonderful', '']]);
assert.equal(analyze(soup).structure[0].embedded.text, 'on the stove');
assert.equal(analyze(soup).structure[0].embedded.target, 'soup');
assert.deepEqual(marks(soup, 'wordClasses').map(([role, text]) => [role, text]), [
  ['article', 'The'], ['noun', 'soup'], ['preposition', 'on'], ['article', 'the'],
  ['noun', 'stove'], ['verb', 'smells'], ['adjective', 'wonderful']
]);
assert.deepEqual(marks('The dog looks happy.', 'structure').at(-1), ['complement', 'happy', '']);

const telescope = 'I saw the boy with a telescope.';
assert.deepEqual(marks(telescope, 'structure').at(-1), ['preposition', 'with a telescope', '']);
assert.deepEqual(marks(telescope, 'details'), [['preposition', 'with a telescope', '']]);
assert.equal(analyze(telescope).details[0].target, undefined);
assert.ok(analyze(telescope).issues.includes('attachment'));

assert.deepEqual(marks('The young birds are singing softly.', 'structure'), [['subject', 'The young birds', ''], ['verb', 'are singing', '']]);
assert.deepEqual(marks('The young birds are singing softly.', 'details').at(-1), ['adverb', 'softly', 'singing']);
assert.deepEqual(marks('The birds sang very softly.', 'details'), [['adverb', 'very', 'softly'], ['adverb', 'softly', 'sang']]);
assert.deepEqual(marks('  The tall girl\n can read\n a long book.  ', 'structure'), [
  ['subject', 'The tall girl', ''], ['verb', 'can read', ''], ['object', 'a long book', '']
]);
const repeated = 'The red dog saw the red dog.';
assert.deepEqual(marks(repeated, 'details'), [['adjective', 'red', 'dog'], ['adjective', 'red', 'dog']]);
assert.equal(analyze(repeated).details[1].start, repeated.lastIndexOf('red'));

assert.ok(analyze('The small dog').issues.includes('noClause'));
assert.ok(analyze('She is').issues.includes('incomplete'));
assert.ok(analyze('I bought a').issues.includes('unmarked'));
assert.ok(!analyze('I bought a').structure.some(mark => mark.role === 'object'));
assert.ok(analyze('The dog sleeps a book.').issues.includes('unmarked'));
assert.ok(!analyze('The dog sleeps a book.').structure.some(mark => mark.role === 'object'));
assert.ok(analyze('I bought a bag. She smiled.').issues.includes('sentenceLimit'));
assert.equal(analyze('What did she buy?').issues.length, 0);
assert.ok(!analyze('I bought a dog house.').structure.some(mark => mark.role === 'object'));
assert.ok(analyze('x'.repeat(1300)).issues.includes('tooLong'));

const classroom = 'We don’t study next to the cafeteria.';
assert.deepEqual(marks(classroom, 'structure'), [
  ['subject', 'We', ''], ['verb', 'don’t study', ''], ['preposition', 'next to the cafeteria', '']
]);
assert.equal(analyze(classroom).details[0].preposition.text, 'next to');
assert.deepEqual(marks("I can't borrow 2 worksheets.", 'structure').at(-1), ['object', '2 worksheets', '']);
assert.deepEqual(marks('She isn’t ready.', 'structure').at(-1), ['complement', 'ready', '']);
for (const country of ['America', 'Brazil', 'Kenya', 'India', 'New Zealand', 'the United States']) {
  const sentence = 'They live in ' + country + '.';
  assert.deepEqual(marks(sentence, 'structure').at(-1), ['preposition', 'in ' + country, '']);
  assert.equal(analyze(sentence).structure.at(-1).locative, true);
}
assert.deepEqual(marks('We visited Buenos Aires.', 'structure').at(-1), ['object', 'Buenos Aires', '']);
assert.deepEqual(marks('Cape Town looks beautiful.', 'structure')[0], ['subject', 'Cape Town', '']);
assert.ok(!analyze('I wrote to Alex.').details.some(mark => mark.locative));
assert.equal(analyze("We couldn't.").structure.length, 0);

const teacher = 'I want to be a teacher.';
assert.deepEqual(marks(teacher, 'structure'), [
  ['subject', 'I', ''], ['verb', 'want', ''], ['infinitive', 'to be a teacher', '']
]);
assert.equal(analyze(teacher).structure.at(-1).embedded.role, 'complement');
assert.equal(analyze(teacher).structure.at(-1).embedded.text, 'a teacher');
assert.equal(analyze(teacher).issues.length, 0);
assert.deepEqual(marks(teacher, 'wordClasses').map(([role, text]) => [role, text]), [
  ['pronoun', 'I'], ['verb', 'want'], ['infinitive-marker', 'to'], ['verb', 'be'],
  ['article', 'a'], ['noun', 'teacher']
]);
assert.equal(analyze('We hope to visit the museum.').structure.at(-1).embedded.role, 'object');
assert.equal(analyze('She plans to travel.').structure.at(-1).text, 'to travel');
assert.equal(analyze('I want to be happy.').structure.at(-1).embedded.describesSubject, true);
assert.ok(analyze('I want to be.').issues.includes('incomplete'));
assert.equal(analyze('I went to school.').structure.at(-1).role, 'preposition');

const tried = analyze('I tried to visit Oslo this winter.');
assert.equal(tried.structure[2].embedded.text, 'Oslo');
assert.equal(tried.structure[3].role, 'time-adjunct');
assert.equal(tried.structure[3].text, 'this winter');
assert.equal(tried.wordClasses.at(-1).role, 'noun');
assert.equal(tried.issues.length, 0);
const planned = analyze('I plan to visit Oslo in winter.');
assert.equal(planned.structure.at(-1).role, 'preposition');
assert.equal(planned.structure.at(-1).temporal, true);
assert.equal(planned.issues.length, 0);
assert.equal(analyze('I like this winter.').structure.at(-1).role, 'object');
assert.equal(analyze('She visited her aunt last weekend.').structure.at(-1).role, 'time-adjunct');

const familySentence = 'The waiter is a musician.';
assert.deepEqual(marks(familySentence, 'structure'), [
  ['subject', 'The waiter', ''], ['verb', 'is', ''], ['complement', 'a musician', '']
]);
assert.equal(analyze(familySentence).issues.length, 0);

for (const [sentence, expected] of [
  ['Her cousin became an engineer.', [
    ['subject', 'Her cousin', ''], ['verb', 'became', ''], ['complement', 'an engineer', '']
  ]],
  ['The librarian has repaired three microphones.', [
    ['subject', 'The librarian', ''], ['verb', 'has repaired', ''], ['object', 'three microphones', '']
  ]],
  ['The geese disappeared near the lake.', [
    ['subject', 'The geese', ''], ['verb', 'disappeared', ''], ['preposition', 'near the lake', '']
  ]],
  ['My wife was packing a suitcase yesterday.', [
    ['subject', 'My wife', ''], ['verb', 'was packing', ''], ['object', 'a suitcase', '']
  ]],
  ['Their grandfather can fix the shelves.', [
    ['subject', 'Their grandfather', ''], ['verb', 'can fix', ''], ['object', 'the shelves', '']
  ]],
  ['Her sister hopes to become a journalist.', [
    ['subject', 'Her sister', ''], ['verb', 'hopes', ''], ['infinitive', 'to become a journalist', '']
  ]]
]) {
  assert.deepEqual(marks(sentence, 'structure'), expected, sentence);
  assert.equal(analyze(sentence).issues.length, 0, sentence);
}
const pairedComplement = 'The soup tastes sweet and slightly spicy.';
assert.deepEqual(marks(pairedComplement, 'structure').at(-1), ['complement', 'sweet and slightly spicy', '']);
assert.deepEqual(marks(pairedComplement, 'wordClasses').slice(-4), [
  ['adjective', 'sweet', 'The soup'], ['conjunction', 'and', ''],
  ['adverb', 'slightly', 'spicy'], ['adjective', 'spicy', 'The soup']
]);
assert.equal(analyze(pairedComplement).issues.length, 0);
assert.equal(analyze('The scientist is nervous and the pilot smiled.').issues.length, 0);

assert.deepEqual(marks('My three books are yours.', 'wordClasses'), [
  ['possessive-determiner', 'My', 'books'], ['determiner', 'three', 'books'],
  ['noun', 'books', ''], ['verb', 'are', ''], ['possessive-pronoun', 'yours', '']
]);
assert.deepEqual(marks('These books are his.', 'wordClasses'), [
  ['determiner', 'These', 'books'], ['noun', 'books', ''], ['verb', 'are', ''],
  ['possessive-pronoun', 'his', '']
]);
assert.deepEqual(marks('His is red.', 'wordClasses')[0], ['possessive-pronoun', 'His', '']);
assert.deepEqual(marks('His dog saw her cat.', 'wordClasses').filter(([role]) => role === 'possessive-determiner'), [
  ['possessive-determiner', 'His', 'dog'], ['possessive-determiner', 'her', 'cat']
]);
assert.deepEqual(marks('I saw her yesterday.', 'wordClasses').at(-2), ['pronoun', 'her', '']);
assert.deepEqual(marks('He bought some bread this morning.', 'wordClasses').filter(([role]) => role === 'determiner'), [
  ['determiner', 'some', 'bread'], ['determiner', 'this', 'morning']
]);
assert.deepEqual(marks('I saw a dog.', 'wordClasses')[2], ['article', 'a', 'dog']);

// Each entry checks the entire tree, so extra objects, subjects, and other false labels also fail.
function checkTree(sentence, nodes, lower = 0, upper = sentence.length) {
  return Array.from(nodes, mark => {
    assert.ok(mark.start >= lower && mark.end > mark.start && mark.end <= upper, sentence);
    assert.equal(sentence.slice(mark.start, mark.end), mark.text, sentence);
    lower = mark.end;
    const children = mark.children || (mark.embedded ? [mark.embedded] : []);
    const item = [mark.role, mark.text];
    if (children.length) item.push(checkTree(sentence, children, mark.start, mark.end));
    return item;
  });
}

const bank = [
  ['Reading is fun.', [['subject', 'Reading', [['ing-clause', 'Reading', [['verb', 'Reading']]]]], ['verb', 'is'], ['complement', 'fun']]],
  ['Swimming in the pool is fun.', [['subject', 'Swimming in the pool', [['ing-clause', 'Swimming in the pool',
    [['verb', 'Swimming'], ['preposition', 'in the pool']]]]], ['verb', 'is'], ['complement', 'fun']]],
  ['I’d like a sandwich.', [['subject', 'I'], ['verb', '’d like'], ['object', 'a sandwich']]],
  ['We’d like a sandwich.', [['subject', 'We'], ['verb', '’d like'], ['object', 'a sandwich']]],
  ['I’d already eaten lunch.', [['subject', 'I'], ['verb', '’d already eaten'], ['object', 'lunch']]],
  ['She’ll go home.', [['subject', 'She'], ['verb', '’ll go'], ['adverb', 'home']]],
  ['I’d like a sandwich, please.', [['subject', 'I'], ['verb', '’d like'], ['object', 'a sandwich']]],
  ['The boys’ hats are blue.', [['subject', 'The boys’ hats'], ['verb', 'are'], ['complement', 'blue']]],
  ["The teachers' bags are red.", [['subject', "The teachers' bags"], ['verb', 'are'], ['complement', 'red']]],
  ['I bought a book and a pen.', [['subject', 'I'], ['verb', 'bought'], ['object', 'a book and a pen']]],
  ['I found a key and a sticker.', [['subject', 'I'], ['verb', 'found'], ['object', 'a key and a sticker']]],
  ['John and Mary play tennis.', [['subject', 'John and Mary'], ['verb', 'play'], ['object', 'tennis']]],
  ['Mia and Leo read books.', [['subject', 'Mia and Leo'], ['verb', 'read'], ['object', 'books']]],
  ['She likes reading and writing.', [['subject', 'She'], ['verb', 'likes'], ['verb-complement', 'reading and writing',
    [['ing-clause', 'reading', [['verb', 'reading']]], ['ing-clause', 'writing', [['verb', 'writing']]]]]]],
  ['She enjoys reading books and writing stories.', [['subject', 'She'], ['verb', 'enjoys'], ['verb-complement', 'reading books and writing stories',
    [['ing-clause', 'reading books', [['verb', 'reading'], ['object', 'books']]], ['ing-clause', 'writing stories', [['verb', 'writing'], ['object', 'stories']]]]]]],
  ['How old are you?', [['complement', 'How old'], ['verb', 'are'], ['subject', 'you']]],
  ['How tall is the tree?', [['complement', 'How tall'], ['verb', 'is'], ['subject', 'the tree']]],
  ['How many books do you have?', [['object', 'How many books'], ['auxiliary', 'do'], ['subject', 'you'], ['verb', 'have']]],
  ['How much water do you drink?', [['object', 'How much water'], ['auxiliary', 'do'], ['subject', 'you'], ['verb', 'drink']]],
  ['How much does it cost?', [['verb-complement', 'How much'], ['auxiliary', 'does'], ['subject', 'it'], ['verb', 'cost']]],
  ['How much did the book cost?', [['verb-complement', 'How much'], ['auxiliary', 'did'], ['subject', 'the book'], ['verb', 'cost']]],
  ['Go straight for two blocks.', [['verb', 'Go'], ['preposition', 'for two blocks']]],
  ['Walk for three miles.', [['verb', 'Walk'], ['preposition', 'for three miles']]],
  ['We waited for an hour.', [['subject', 'We'], ['verb', 'waited'], ['preposition', 'for an hour']]],
  ['They slept for two hours.', [['subject', 'They'], ['verb', 'slept'], ['preposition', 'for two hours']]],
  ['She is good at math.', [['subject', 'She'], ['verb', 'is'], ['complement', 'good at math', [['preposition', 'at math']]]]],
  ['He is very good at science.', [['subject', 'He'], ['verb', 'is'], ['complement', 'very good at science', [['preposition', 'at science']]]]],
  ['Reading comic books is fun.', [['subject', 'Reading comic books', [['ing-clause', 'Reading comic books', [['verb', 'Reading'], ['object', 'comic books']]]]],
    ['verb', 'is'], ['complement', 'fun']]],
  ['The painting is beautiful.', [['subject', 'The painting'], ['verb', 'is'], ['complement', 'beautiful']]],
  ['She enjoys walking.', [['subject', 'She'], ['verb', 'enjoys'], ['verb-complement', 'walking', [['ing-clause', 'walking', [['verb', 'walking']]]]]]],
  ['She enjoys walking to school.', [['subject', 'She'], ['verb', 'enjoys'],
    ['verb-complement', 'walking to school', [['ing-clause', 'walking to school', [['verb', 'walking'], ['preposition', 'to school']]]]]]],
  ['She wasn’t good at reading.', [['subject', 'She'], ['verb', 'wasn’t'],
    ['complement', 'good at reading', [['preposition', 'at reading', [['ing-clause', 'reading', [['verb', 'reading']]]]]]]]],
  ['He’s good at fixing bikes.', [['subject', 'He'], ['verb', '’s'], ['complement', 'good at fixing bikes',
    [['preposition', 'at fixing bikes', [['ing-clause', 'fixing bikes', [['verb', 'fixing'], ['object', 'bikes']]]]]]]]],
  ['Reading is my favorite hobby.', [['subject', 'Reading', [['ing-clause', 'Reading', [['verb', 'Reading']]]]],
    ['verb', 'is'], ['complement', 'my favorite hobby']]],
  ['Reading comic books is my favorite hobby.', [['subject', 'Reading comic books',
    [['ing-clause', 'Reading comic books', [['verb', 'Reading'], ['object', 'comic books']]]]],
    ['verb', 'is'], ['complement', 'my favorite hobby']]],
  ['She was reading.', [['subject', 'She'], ['verb', 'was reading']]],
  ['She enjoys the painting.', [['subject', 'She'], ['verb', 'enjoys'], ['object', 'the painting']]],
  ['It wasn’t worth reading.', [['subject', 'It'], ['verb', 'wasn’t'],
    ['complement', 'worth reading', [['ing-clause', 'reading', [['verb', 'reading']]]]]]],
  ['It’s worth reading the whole book.', [['subject', 'It'], ['verb', '’s'],
    ['complement', 'worth reading the whole book', [['ing-clause', 'reading the whole book', [['verb', 'reading'], ['object', 'the whole book']]]]]]],
  ["She's not worth fighting.", [['subject', 'She'], ['verb', "'s not"],
    ['complement', 'worth fighting', [['ing-clause', 'fighting', [['verb', 'fighting']]]]]]],
  ['She’s not worth looking for.', [['subject', 'She'], ['verb', '’s not'],
    ['complement', 'worth looking for', [['ing-clause', 'looking for', [['verb', 'looking'], ['stranded-preposition', 'for']]]]]]],
  ['The book is well worth reading.', [['subject', 'The book'], ['verb', 'is'],
    ['complement', 'well worth reading', [['ing-clause', 'reading', [['verb', 'reading']]]]]]],
  ['The book is worth picking up.', [['subject', 'The book'], ['verb', 'is'],
    ['complement', 'worth picking up', [['ing-clause', 'picking up', [['verb', 'picking'], ['verb-particle', 'up']]]]]]],
  ['Is it worth visiting the museum?', [['verb', 'Is'], ['subject', 'it'],
    ['complement', 'worth visiting the museum', [['ing-clause', 'visiting the museum', [['verb', 'visiting'], ['object', 'the museum']]]]]]],
  ['The baby laughed.', [['subject', 'The baby'], ['verb', 'laughed']]],
  ['The puppy sneezed!', [['subject', 'The puppy'], ['verb', 'sneezed']]],
  ['The baby hugged the bear.', [['subject', 'The baby'], ['verb', 'hugged'], ['object', 'the bear']]],
  ['The child caught a rabbit.', [['subject', 'The child'], ['verb', 'caught'], ['object', 'a rabbit']]],
  ['The soup tastes salty.', [['subject', 'The soup'], ['verb', 'tastes'], ['complement', 'salty']]],
  ['The milk smells sour.', [['subject', 'The milk'], ['verb', 'smells'], ['complement', 'sour']]],
  ['I tasted the soup.', [['subject', 'I'], ['verb', 'tasted'], ['object', 'the soup']]],
  ['We smelled the flowers.', [['subject', 'We'], ['verb', 'smelled'], ['object', 'the flowers']]],
  ['This is the library.', [['subject', 'This'], ['verb', 'is'], ['complement', 'the library']]],
  ['Those are my notebooks.', [['subject', 'Those'], ['verb', 'are'], ['complement', 'my notebooks']]],
  ['The books are on the shelf.', [['subject', 'The books'], ['verb', 'are'], ['preposition', 'on the shelf']]],
  ['The cups were in the cupboard.', [['subject', 'The cups'], ['verb', 'were'], ['preposition', 'in the cupboard']]],
  ['Mia gave Leo a sticker.', [['subject', 'Mia'], ['verb', 'gave'], ['recipient', 'Leo'], ['object', 'a sticker']]],
  ['The guide handed him a map.', [['subject', 'The guide'], ['verb', 'handed'], ['recipient', 'him'], ['object', 'a map']]],
  ['The guide gave the guide a guide.', [['subject', 'The guide'], ['verb', 'gave'], ['recipient', 'the guide'], ['object', 'a guide']]],
  ['Mia gave a sticker to Leo.', [['subject', 'Mia'], ['verb', 'gave'], ['object', 'a sticker'], ['preposition', 'to Leo']]],
  ['The guide sent the map to the teacher.', [['subject', 'The guide'], ['verb', 'sent'], ['object', 'the map'], ['preposition', 'to the teacher']]],
  ['They painted the door blue.', [['subject', 'They'], ['verb', 'painted'], ['object', 'the door'], ['object-complement', 'blue']]],
  ['She wiped the table clean.', [['subject', 'She'], ['verb', 'wiped'], ['object', 'the table'], ['object-complement', 'clean']]],
  ['They painted the blue door.', [['subject', 'They'], ['verb', 'painted'], ['object', 'the blue door']]],
  ['She wiped the clean table.', [['subject', 'She'], ['verb', 'wiped'], ['object', 'the clean table']]],
  ['Do you have a pencil?', [['auxiliary', 'Do'], ['subject', 'you'], ['verb', 'have'], ['object', 'a pencil']]],
  ['Did the class finish the worksheet', [['auxiliary', 'Did'], ['subject', 'the class'], ['verb', 'finish'], ['object', 'the worksheet']]],
  ['Who found the key?', [['subject', 'Who'], ['verb', 'found'], ['object', 'the key']]],
  ['Who broke the mirror?', [['subject', 'Who'], ['verb', 'broke'], ['object', 'the mirror']]],
  ['What did Mia find?', [['object', 'What'], ['auxiliary', 'did'], ['subject', 'Mia'], ['verb', 'find']]],
  ['Which book did the teacher borrow?', [['object', 'Which book'], ['auxiliary', 'did'], ['subject', 'the teacher'], ['verb', 'borrow']]],
  ['What are the children reading?', [['object', 'What'], ['auxiliary', 'are'], ['subject', 'the children'], ['verb', 'reading']]],
  ['Where do sea turtles live?', [['question-adjunct', 'Where'], ['auxiliary', 'do'], ['subject', 'sea turtles'], ['verb', 'live']]],
  ['When did the train stop?', [['question-adjunct', 'When'], ['auxiliary', 'did'], ['subject', 'the train'], ['verb', 'stop']]],
  ['Where are the cups?', [['question-adjunct', 'Where'], ['verb', 'are'], ['subject', 'the cups']]],
  ['How can you be so rude?', [['question-adjunct', 'How'], ['auxiliary', 'can'], ['subject', 'you'], ['verb', 'be'], ['complement', 'so rude']]],
  ['Why is the room so cold?', [['question-adjunct', 'Why'], ['verb', 'is'], ['subject', 'the room'], ['complement', 'so cold']]],
  ['What are you looking at?', [['prepositional-object', 'What'], ['auxiliary', 'are'], ['subject', 'you'], ['verb', 'looking'], ['stranded-preposition', 'at']]],
  ['Who were you talking to?', [['prepositional-object', 'Who'], ['auxiliary', 'were'], ['subject', 'you'], ['verb', 'talking'], ['stranded-preposition', 'to']]],
  ['Which book did the class work on?', [['prepositional-object', 'Which book'], ['auxiliary', 'did'], ['subject', 'the class'], ['verb', 'work'], ['stranded-preposition', 'on']]],
  ['What did you pick up?', [['object', 'What'], ['auxiliary', 'did'], ['subject', 'you'], ['verb', 'pick'], ['verb-particle', 'up']]],
  ['She doesn’t like carrots', [['subject', 'She'], ['verb', 'doesn’t like'], ['object', 'carrots']]],
  ["We didn't close the windows.", [['subject', 'We'], ['verb', "didn't close"], ['object', 'the windows']]],
  ['She does not like milk.', [['subject', 'She'], ['verb', 'does not like'], ['object', 'milk']]],
  ['She has been reading the book.', [['subject', 'She'], ['verb', 'has been reading'], ['object', 'the book']]],
  ['He will have been reading.', [['subject', 'He'], ['verb', 'will have been reading']]],
  ['Please open your books', [['verb', 'open'], ['object', 'your books']]],
  ['Please, brush your teeth!', [['verb', 'brush'], ['object', 'your teeth']]],
  ["Don't touch the hot pan!", [['verb', "Don't touch"], ['object', 'the hot pan']]],
  ['Let’s save the sea turtles', [['suggestion-marker', 'Let’s'], ['verb', 'save'], ['object', 'the sea turtles']]],
  ["Let's close the window!", [['suggestion-marker', "Let's"], ['verb', 'close'], ['object', 'the window']]],
  ['The window was broken by the ball', [['subject', 'The window'], ['verb', 'was broken'], ['preposition', 'by the ball']]],
  ['The cake was baked by the baker.', [['subject', 'The cake'], ['verb', 'was baked'], ['preposition', 'by the baker']]],
  ['The letters have been delivered.', [['subject', 'The letters'], ['verb', 'have been delivered']]],
  ['There are two pencils on the desk', [['existential-marker', 'There'], ['verb', 'are'], ['subject', 'two pencils'], ['preposition', 'on the desk']]],
  ['There was a chair near the door.', [['existential-marker', 'There'], ['verb', 'was'], ['subject', 'a chair'], ['preposition', 'near the door']]],
  ['She looked up the word.', [['subject', 'She'], ['verb', 'looked up'], ['object', 'the word']]],
  ['She looked up the address.', [['subject', 'She'], ['verb', 'looked up'], ['object', 'the address']]],
  ['She looked up the hill.', [['subject', 'She'], ['verb', 'looked'], ['preposition', 'up the hill']]],
  ['We looked up the road.', [['subject', 'We'], ['verb', 'looked'], ['preposition', 'up the road']]],
  ['She looked it up.', [['subject', 'She'], ['verb', 'looked'], ['object', 'it'], ['verb-particle', 'up']]],
  ['He picked the pencil up.', [['subject', 'He'], ['verb', 'picked'], ['object', 'the pencil'], ['verb-particle', 'up']]],
  ['We practice after lunch.', [['subject', 'We'], ['verb', 'practice'], ['preposition', 'after lunch']]],
  ['The class waited before lunch.', [['subject', 'The class'], ['verb', 'waited'], ['preposition', 'before lunch']]],
  ['We practice after we eat.', [['subject', 'We'], ['verb', 'practice'], ['time-clause', 'after we eat', [['subject', 'we'], ['verb', 'eat']]]]],
  ['The class waited before we left.', [['subject', 'The class'], ['verb', 'waited'], ['time-clause', 'before we left', [['subject', 'we'], ['verb', 'left']]]]],
  ['We practice in winter.', [['subject', 'We'], ['verb', 'practice'], ['preposition', 'in winter']]],
  ['The class travels in spring.', [['subject', 'The class'], ['verb', 'travels'], ['preposition', 'in spring']]],
  ['We practice this winter.', [['subject', 'We'], ['verb', 'practice'], ['time-adjunct', 'this winter']]],
  ['The class travels next spring.', [['subject', 'The class'], ['verb', 'travels'], ['time-adjunct', 'next spring']]],
  ['I packed my bag and left.', [['subject', 'I'], ['verb', 'packed'], ['object', 'my bag'], ['verb', 'left']]],
  ['The boy drew a picture and smiled.', [['subject', 'The boy'], ['verb', 'drew'], ['object', 'a picture'], ['verb', 'smiled']]],
  ['I packed my bag, and Leo closed the door.', [['subject', 'I'], ['verb', 'packed'], ['object', 'my bag'], ['subject', 'Leo'], ['verb', 'closed'], ['object', 'the door']]],
  ['The boy drew a picture, but the girl read a book.', [['subject', 'The boy'], ['verb', 'drew'], ['object', 'a picture'], ['subject', 'the girl'], ['verb', 'read'], ['object', 'a book']]],
  ['The book that Mia borrowed is funny.', [
    ['subject', 'The book that Mia borrowed', [['relative-clause', 'that Mia borrowed', [['subject', 'Mia'], ['verb', 'borrowed']]]]],
    ['verb', 'is'], ['complement', 'funny']
  ]],
  ['The key that\n the teacher found was old.', [
    ['subject', 'The key that\n the teacher found', [['relative-clause', 'that\n the teacher found', [['subject', 'the teacher'], ['verb', 'found']]]]],
    ['verb', 'was'], ['complement', 'old']
  ]],
  ['The fox that chased the rabbit was tired.', [
    ['subject', 'The fox that chased the rabbit', [['relative-clause', 'that chased the rabbit', [['subject', 'that'], ['verb', 'chased'], ['object', 'the rabbit']]]]],
    ['verb', 'was'], ['complement', 'tired']
  ]],
  ['I think she likes music.', [['subject', 'I'], ['verb', 'think'], ['content-clause', 'she likes music', [['subject', 'she'], ['verb', 'likes'], ['object', 'music']]]]],
  ['We know that the lesson starts.', [['subject', 'We'], ['verb', 'know'], ['content-clause', 'that the lesson starts', [['subject', 'the lesson'], ['verb', 'starts']]]]]
];

for (const apostrophe of ["'", '’']) {
  for (const [sentence, suffix, expansion, subject] of [
    ['I@d like a sandwich.', 'd', 'would', 'I'], ['We@d like a sandwich, please.', 'd', 'would', 'We'],
    ['I@d already eaten lunch.', 'd', 'had', 'I'], ['He@d been reading.', 'd', 'had', 'He'],
    ['She@ll go home.', 'll', 'will', 'She'], ['They@ll walk to school.', 'll', 'will', 'They']
  ]) {
    const result = analyze(sentence.replace('@', apostrophe));
    assert.deepEqual(Array.from(result.issues), []);
    assert.deepEqual(Array.from(result.wordClasses.slice(0, 2), mark => [mark.role, mark.text, mark.expansion]),
      [['pronoun', subject, undefined], ['auxiliary', apostrophe + suffix, expansion]]);
  }
  const unclear = analyze(`I${apostrophe}d read the book.`);
  assert.deepEqual(Array.from(unclear.issues), ['ambiguousD']);
  assert.equal(unclear.wordClasses[1].text, apostrophe + 'd');
  assert.equal(unclear.wordClasses[1].expansion, undefined);
  assert.equal(unclear.wordClasses[1].role, 'ambiguous-contraction');
}
assert.deepEqual(wordRoles('The boys’ hats are blue.').slice(0, 4), [
  ['article', 'The'], ['noun', 'boys'], ['possessive-marker', '’'], ['noun', 'hats']
]);
assert.deepEqual(wordRoles('I’d like a sandwich, please.').at(-1), ['politeness-marker', 'please']);
assert.ok(analyze('I’d like a sandwich. Please sit.').issues.includes('sentenceLimit'));
assert.ok(analyze('I’d like a sandwich ' + 'now '.repeat(35) + ', please.').issues.includes('sentenceLimit'));
assert.deepEqual(Array.from(analyze('She likes reading and writing.').wordClasses.filter(word => word.gerund), word => word.text), ['reading', 'writing']);
assert.deepEqual(wordRoles('How many books do you have?').slice(0, 3), [
  ['question-adverb', 'How'], ['determiner', 'many'], ['noun', 'books']
]);
for (const [sentence, expected] of [
  ['Go straight for two blocks.', 'distance'], ['Walk for three miles.', 'distance'],
  ['We waited for an hour.', 'duration'], ['They slept for two hours.', 'duration']
]) {
  const phrase = analyze(sentence).structure.at(-1);
  assert.equal(phrase.role, 'preposition');
  assert.equal(phrase.distance, expected === 'distance');
  assert.equal(phrase.duration, expected === 'duration');
}
for (const [sentence, object, location] of [
  ['She saw the girl in the park.', 'the girl', 'in the park'],
  ['They watched the dog in the garden.', 'the dog', 'in the garden']
]) {
  const result = analyze(sentence);
  assert.deepEqual(Array.from(result.issues), ['attachment']);
  assert.deepEqual(checkTree(sentence, result.structure).slice(-2), [['object', object], ['preposition', location]]);
  assert.equal(result.structure.at(-1).locative, false);
}

const worthListening = analyze('The song is worth listening to, and the book is worth reading.');
assert.equal(worthListening.issues.length, 0);
const worthPreposition = worthListening.structure[2].children[0].children.at(-1);
assert.deepEqual([worthPreposition.text, worthPreposition.target, worthPreposition.subjectLinked], ['to', 'The song', true]);
assert.deepEqual(marks('She’s not worth looking for.', 'wordClasses').slice(2), [
  ['negation', 'not', '’s'], ['adjective', 'worth', 'She'], ['verb', 'looking', ''], ['preposition', 'for', '']
]);
assert.ok(!analyze('The book is worth quickly.').structure.some(mark => mark.role === 'complement'));
assert.deepEqual(wordRoles('She wasn’t good at reading.'), [
  ['pronoun', 'She'], ['verb', 'wasn’t'], ['adjective', 'good'], ['preposition', 'at'], ['verb', 'reading']
]);
assert.deepEqual(wordRoles('Reading is my favorite hobby.')[0], ['verb', 'Reading']);
for (const [sentence, gerund] of [
  ['Reading comic books is my favorite hobby.', 'Reading'], ['She enjoys walking.', 'walking'],
  ['He’s good at fixing bikes.', 'fixing'], ['It wasn’t worth reading.', 'reading'],
  ['Being heard is important.', 'Being']
]) {
  assert.deepEqual(Array.from(analyze(sentence).wordClasses.filter(word => word.gerund), word => word.text), [gerund]);
}
assert.ok(!analyze('She was reading.').wordClasses.some(word => word.gerund));
assert.ok(!analyze('She enjoys the painting.').wordClasses.some(word => word.gerund));
assert.deepEqual(wordRoles('She enjoys the painting.').at(-1), ['noun', 'painting']);
assert.equal(analyze('She enjoys walking.').structure.at(-1).target, 'enjoys');

for (const [sentence, expected] of bank) {
  const result = analyze(sentence);
  assert.deepEqual(checkTree(sentence, result.structure), expected, sentence);
  assert.deepEqual(Array.from(result.issues), [], sentence);
  marks(sentence, 'wordClasses');
}

function wordRoles(sentence) {
  return marks(sentence, 'wordClasses').map(([role, text]) => [role, text]);
}

for (const [sentence, term] of [
  ['Reading comic books is fun.', 'comic books'],
  ['I packed two old comic books.', 'comic books'],
  ['I bought a comic  book.', 'comic  book'],
  ['The School Bus stopped.', 'School Bus'],
  ['Two school buses stopped.', 'school buses'],
  ['She packed a lunch box.', 'lunch box'],
  ['She packed two lunch boxes.', 'lunch boxes'],
  ['We visited the train station.', 'train station'],
  ['We visited two train stations.', 'train stations'],
  ['The bus drivers waited.', 'bus drivers']
]) {
  const result = analyze(sentence);
  const start = sentence.indexOf(term);
  const end = start + term.length;
  const overlapping = result.wordClasses.filter(mark => mark.start < end && mark.end > start);
  assert.deepEqual(Array.from(overlapping, mark => [mark.role, mark.start, mark.end, mark.text]),
    [['compound-noun', start, end, term]], sentence);
  assert.equal(result.issues.length, 0, sentence);
}
assert.deepEqual(wordRoles('I packed two old comic books.').slice(-3), [
  ['determiner', 'two'], ['adjective', 'old'], ['compound-noun', 'comic books']
]);
assert.deepEqual(checkTree('I packed two old comic books.', analyze('I packed two old comic books.').structure).at(-1),
  ['object', 'two old comic books']);
assert.deepEqual(wordRoles('We watched a comic performance.').slice(-3), [
  ['article', 'a'], ['adjective', 'comic'], ['noun', 'performance']
]);
assert.deepEqual(wordRoles('I bought books and pencils.').slice(-3), [
  ['noun', 'books'], ['conjunction', 'and'], ['noun', 'pencils']
]);

assert.deepEqual(wordRoles('Do you have a pencil?'), [
  ['auxiliary', 'Do'], ['pronoun', 'you'], ['verb', 'have'], ['article', 'a'], ['noun', 'pencil']
]);
assert.deepEqual(marks('How can you be so rude?', 'wordClasses'), [
  ['question-adverb', 'How', ''], ['auxiliary', 'can', ''], ['pronoun', 'you', ''],
  ['verb', 'be', ''], ['adverb', 'so', 'rude'], ['adjective', 'rude', 'you']
]);
assert.deepEqual(marks('Why is the room so cold?', 'wordClasses'), [
  ['question-adverb', 'Why', ''], ['verb', 'is', ''], ['article', 'the', 'room'],
  ['noun', 'room', ''], ['adverb', 'so', 'cold'], ['adjective', 'cold', 'the room']
]);
assert.deepEqual(wordRoles('What are you looking at?'), [
  ['pronoun', 'What'], ['auxiliary', 'are'], ['pronoun', 'you'], ['verb', 'looking'], ['preposition', 'at']
]);
assert.deepEqual(wordRoles('Who were you talking to?'), [
  ['pronoun', 'Who'], ['auxiliary', 'were'], ['pronoun', 'you'], ['verb', 'talking'], ['preposition', 'to']
]);
assert.deepEqual(marks('What are you looking at?', 'structure').filter(([role]) => role.includes('preposition')), [
  ['prepositional-object', 'What', 'at'], ['stranded-preposition', 'at', 'What']
]);
assert.equal(analyze('How can you be so rude?').structure[1].modal, true);
assert.equal(analyze('How can you be so rude?').structure[3].linking, true);
assert.equal(analyze('How can you be so rude?').wordClasses[3].linking, true);
assert.equal(analyze('What are you looking at?').wordClasses[3].linking, false);
assert.deepEqual(wordRoles('She has been\n reading the book.'), [
  ['pronoun', 'She'], ['auxiliary', 'has'], ['auxiliary', 'been'], ['verb', 'reading'], ['article', 'the'], ['noun', 'book']
]);
assert.deepEqual(wordRoles('She does not like milk.'), [
  ['pronoun', 'She'], ['auxiliary', 'does'], ['negation', 'not'], ['verb', 'like'], ['noun', 'milk']
]);
assert.equal(analyze('She doesn’t like carrots.').wordClasses[1].negative, true);
assert.equal(analyze('She doesn’t like carrots.').wordClasses[1].expansion, 'does not');
assert.equal(analyze('Can’t you swim?').wordClasses[0].expansion, 'Cannot');
assert.equal(analyze('I tasted the soup.').wordClasses[1].linking, false);
assert.equal(analyze('The soup tastes salty.').wordClasses[2].linking, true);
assert.equal(analyze('Mia gave a sticker to Leo.').structure.at(-1).recipient, true);
assert.equal(analyze('The window was broken by the ball.').structure[1].passive, true);
assert.equal(analyze('The window was broken by the ball.').structure.at(-1).agent, true);
assert.equal(analyze('There are two pencils on the desk.').structure[0].locative, undefined);
assert.equal(analyze('There are two pencils on the desk.').structure[2].existential, true);
assert.equal(analyze('There are two pencils on the desk.').structure.at(-1).locative, true);
assert.equal(analyze('We practice after lunch.').structure.at(-1).temporal, true);
assert.equal(analyze('Please open your books.').construction, 'command');
assert.equal(analyze('Let’s save the sea turtles.').construction, 'suggestion');
assert.equal(analyze('I packed my bag and left.').structure.at(-1).sharedSubject, true);
assert.equal(analyze('I packed my bag, and Leo closed the door.').structure.at(-2).sharedSubject, undefined);
assert.deepEqual(wordRoles('She looked it up.'), [['pronoun', 'She'], ['verb', 'looked'], ['pronoun', 'it'], ['particle', 'up']]);
assert.deepEqual(wordRoles('She looked up the hill.').slice(2), [['preposition', 'up'], ['article', 'the'], ['noun', 'hill']]);

const vocabularyCases = [
  ['That sounds crazy', 'complement', 'crazy', [['adjective', 'crazy', 'That']]],
  ['That sounds strange', 'complement', 'strange', [['adjective', 'strange', 'That']]],
  ['Those sound weird.', 'complement', 'weird', [['pronoun', 'Those', ''], ['verb', 'sound', '']]],
  ['That idea is stupid', 'complement', 'stupid', [['adjective', 'stupid', 'That idea']]],
  ['She looks weird', 'complement', 'weird', [['adjective', 'weird', 'She']]],
  ['The room is noisy', 'complement', 'noisy', [['adjective', 'noisy', 'The room']]],
  ['That was a stupid mistake', 'complement', 'a stupid mistake', [
    ['article', 'a', 'mistake'], ['adjective', 'stupid', 'mistake'], ['noun', 'mistake', '']
  ]],
  ['Turn on the light', 'object', 'the light', [['particle', 'on', ''], ['noun', 'light', '']]],
  ['This bag is light', 'complement', 'light', [['adjective', 'light', 'This bag']]],
  ['The light is bright.', 'subject', 'The light', [['noun', 'light', '']]],
  ['We checked the light switches.', 'object', 'the light switches', [['compound-noun', 'light switches', '']]],
  ['They lit the candle.', 'object', 'the candle', [['verb', 'lit', ''], ['noun', 'candle', '']]],
  ['The explanation is boring.', 'complement', 'boring', [['noun', 'explanation', ''], ['adjective', 'boring', 'The explanation']]],
  ['The quizzes were simple.', 'complement', 'simple', [['noun', 'quizzes', ''], ['adjective', 'simple', 'The quizzes']]],
  ['Can you correct the wrong answers?', 'object', 'the wrong answers', [
    ['verb', 'correct', ''], ['adjective', 'wrong', 'answers'], ['noun', 'answers', '']
  ]],
  ['The correct answers are clear.', 'subject', 'The correct answers', [
    ['adjective', 'correct', 'answers'], ['adjective', 'clear', 'The correct answers']
  ]],
  ['The smart student noticed a weird shape.', 'object', 'a weird shape', [
    ['adjective', 'smart', 'student'], ['adjective', 'weird', 'shape']
  ]],
  ['The square table is messy.', 'subject', 'The square table', [
    ['adjective', 'square', 'table'], ['adjective', 'messy', 'The square table']
  ]],
  ['The pupil is embarrassed.', 'complement', 'embarrassed', [['adjective', 'embarrassed', 'The pupil']]],
  ['The room is noisier', 'complement', 'noisier', [['adjective', 'noisier', 'The room']]],
  ['The room is the noisiest', 'complement', 'the noisiest', [['adjective', 'noisiest', 'The room']]],
  ['That is the most annoying sound.', 'complement', 'the most annoying sound', [
    ['adverb', 'most', 'annoying'], ['adjective', 'annoying', 'sound'], ['noun', 'sound', '']
  ]],
  ['The room is noisier than the hallway', 'complement', 'noisier than the hallway', [
    ['adjective', 'noisier', 'The room'], ['preposition', 'than', ''], ['noun', 'hallway', '']
  ]],
  ['The noisiest room is upstairs.', 'subject', 'The noisiest room', [
    ['adjective', 'noisiest', 'room'], ['adverb', 'upstairs', '']
  ]],
  ['We moved to a very noisy room.', 'preposition', 'to a very noisy room', [
    ['adverb', 'very', 'noisy'], ['adjective', 'noisy', 'room']
  ]],
  ['The class correctly copied the questions.', 'verb', 'correctly copied', [
    ['adverb', 'correctly', 'copied'], ['verb', 'copied', ''], ['noun', 'questions', '']
  ]],
  ['She has explained the instructions.', 'verb', 'has explained', [
    ['auxiliary', 'has', ''], ['verb', 'explained', ''], ['noun', 'instructions', '']
  ]],
  ['We were dropping the markers.', 'object', 'the markers', [['verb', 'dropping', ''], ['noun', 'markers', '']]],
  ['The class practises spelling.', 'verb', 'practises', [['verb', 'practises', ''], ['noun', 'spelling', '']]],
  ['They compared the batteries.', 'object', 'the batteries', [['verb', 'compared', ''], ['noun', 'batteries', '']]],
  ['We need some chalk.', 'object', 'some chalk', [['determiner', 'some', 'chalk'], ['noun', 'chalk', '']]],
  ['The students agreed immediately.', 'verb', 'agreed', [['verb', 'agreed', ''], ['adverb', 'immediately', 'agreed']]],
  ['The teacher is agreeing.', 'verb', 'is agreeing', [['auxiliary', 'is', ''], ['verb', 'agreeing', '']]],
  ['She has understood the question.', 'verb', 'has understood', [['verb', 'understood', ''], ['noun', 'question', '']]]
];
for (const [sentence, role, phrase, expectedWords] of vocabularyCases) {
  const analysis = analyze(sentence);
  assert.deepEqual(Array.from(analysis.issues), [], sentence);
  assert.ok(checkTree(sentence, analysis.structure).some(([label, text]) => label === role && text === phrase), sentence);
  const words = marks(sentence, 'wordClasses');
  for (const expected of expectedWords) {
    assert.ok(words.some(word => word.every((value, index) => value === expected[index])), `${sentence}: ${expected.join(' ')}`);
  }
}
assert.deepEqual(wordRoles('Turn on the light'), [['verb', 'Turn'], ['particle', 'on'], ['article', 'the'], ['noun', 'light']]);
assert.deepEqual(wordRoles('That sounds crazy'), [['pronoun', 'That'], ['verb', 'sounds'], ['adjective', 'crazy']]);
assert.equal(analyze('This bag is light').structure.some(mark => mark.role === 'object'), false);
assert.equal(analyze('That was a stupid mistake').structure.some(mark => mark.role === 'object'), false);
assert.equal(analyze('The room is noisier').wordClasses.some(mark => mark.role === 'noun' && mark.text === 'noisier'), false);
assert.ok(analyze('The students agreed a ruler.').issues.includes('unmarked'));
assert.equal(analyze('The students agreed a ruler.').structure.some(mark => mark.role === 'object'), false);
assert.equal(analyze('We need informations.').structure.some(mark => mark.role === 'object'), false);
const unknownDescription = analyze('That sounds flurpy.');
assert.ok(unknownDescription.issues.includes('unmarked'));
assert.ok(!unknownDescription.wordClasses.some(mark => mark.text === 'flurpy'));
assert.ok(!unknownDescription.structure.some(mark => mark.role === 'complement'));
const unknownNounModifier = analyze('The flurpy room is cold.');
assert.ok(unknownNounModifier.issues.includes('noClause'));
assert.ok(!unknownNounModifier.wordClasses.some(mark => mark.text === 'flurpy'));

for (const sentence of ['The big red bag.', 'The small brown rabbit.']) {
  const result = analyze(sentence);
  assert.deepEqual(checkTree(sentence, result.structure), [['noun-phrase', sentence.slice(0, -1)]]);
  assert.deepEqual(wordRoles(sentence).map(([role]) => role), ['article', 'adjective', 'adjective', 'noun']);
  assert.deepEqual(Array.from(result.issues), ['noClause']);
}
for (const sentence of [telescope, 'I saw the teacher with binoculars.']) {
  const result = analyze(sentence);
  const phrase = result.structure.at(-1);
  assert.equal(phrase.role, 'preposition');
  for (const name of ['target', 'recipient', 'agent', 'locative']) assert.ok(!phrase[name], sentence);
  assert.deepEqual(Array.from(result.issues), ['attachment']);
}
assert.equal(analyze('The window was broken yesterday.').structure.some(mark => mark.role === 'object'), false);
assert.equal(analyze('We visited Neral Bay.').structure.at(-1).text, 'Neral Bay');
assert.ok(analyze('The book that she slept is funny.').issues.includes('noClause'));
assert.ok(analyze('Can you pass the pen? Can you open the door?').issues.includes('sentenceLimit'));

const contractionCases = [
  ['She@ my best friend.', [['subject', 'She'], ['verb', '@'], ['complement', 'my best friend']], 'verb', 'is'],
  ['She@ ready.', [['subject', 'She'], ['verb', '@'], ['complement', 'ready']], 'verb', 'is'],
  ['Maya@ ready.', [['subject', 'Maya'], ['verb', '@'], ['complement', 'ready']], 'verb', 'is'],
  ['She@ reading a book.', [['subject', 'She'], ['verb', '@ reading'], ['object', 'a book']], 'auxiliary', 'is'],
  ['She@ already eaten lunch.', [['subject', 'She'], ['verb', '@ already eaten'], ['object', 'lunch']], 'auxiliary', 'has'],
  ['Maya@ been reading a book.', [['subject', 'Maya'], ['verb', '@ been reading'], ['object', 'a book']], 'auxiliary', 'has'],
  ['Maya@ bag is blue.', [['subject', 'Maya@ bag'], ['verb', 'is'], ['complement', 'blue']], 'possessive-marker'],
  ['She@ finished.', [['subject', 'She'], ['ambiguous-contraction', '@']], 'ambiguous-contraction'],
  ['He@ here.', [['subject', 'He'], ['verb', '@'], ['adverb', 'here']], 'verb', 'is'],
  ['It@ cold.', [['subject', 'It'], ['verb', '@'], ['complement', 'cold']], 'verb', 'is'],
  ['That@ my bag.', [['subject', 'That'], ['verb', '@'], ['complement', 'my bag']], 'verb', 'is'],
  ['What@ your name?', [['complement', 'What'], ['verb', '@'], ['subject', 'your name']], 'verb', 'is'],
  ['What@ happened?', [['subject', 'What'], ['verb', '@ happened']], 'auxiliary', 'has']
];
const expandedFriend = analyze('She is my best friend.');
for (const ending of ["'s", '’s']) {
  for (const [input, expected, role, expansion] of contractionCases) {
    const sentence = input.replace('@', ending);
    const result = analyze(sentence);
    assert.deepEqual(checkTree(sentence, result.structure), expected.map(([label, text]) => [label, text.replace('@', ending)]), sentence);
    marks(sentence, 'wordClasses');
    const suffix = result.wordClasses.find(word => word.joined);
    assert.equal(suffix.text, ending, sentence);
    assert.equal(suffix.role, role, sentence);
    assert.equal(suffix.expansion, expansion, sentence);
    assert.equal(suffix.negative, role === 'verb' || role === 'auxiliary' ? false : undefined, sentence);
    assert.deepEqual(Array.from(result.issues), role === 'ambiguous-contraction' ? ['ambiguousContraction'] : [], sentence);
  }
  const friend = analyze('She' + ending + ' my best friend.');
  assert.equal(friend.structure[1].linking, true);
  assert.equal(friend.wordClasses[1].linking, true);
  assert.deepEqual(Array.from(friend.wordClasses.slice(2), mark => [mark.role, mark.text, mark.target]),
    Array.from(expandedFriend.wordClasses.slice(2), mark => [mark.role, mark.text, mark.target]));
  const negative = analyze('She isn' + ending[0] + 't ready.');
  assert.deepEqual(Array.from(negative.issues), []);
  assert.equal(negative.wordClasses[1].negative, true);
  assert.equal(negative.wordClasses[1].linking, true);
}

for (const helper of [' are', "'re", '’re']) {
  const destination = 'We' + helper + ' going to the moon.';
  const analysis = analyze(destination);
  assert.deepEqual(checkTree(destination, analysis.structure), [
    ['subject', 'We'], ['verb', helper.trim() + ' going'], ['preposition', 'to the moon']
  ]);
  assert.deepEqual(Array.from(analysis.issues), []);
  assert.equal(analysis.structure.at(-1).locative, true);
  assert.deepEqual(wordRoles(destination), [
    ['pronoun', 'We'], ['auxiliary', helper.trim()], ['verb', 'going'],
    ['preposition', 'to'], ['article', 'the'], ['noun', 'moon']
  ]);
  if (helper !== ' are') assert.equal(analysis.wordClasses[1].expansion, 'are');
}
const plannedAction = 'We’re going to read a book.';
assert.deepEqual(checkTree(plannedAction, analyze(plannedAction).structure), [
  ['subject', 'We'], ['verb', '’re going'], ['infinitive', 'to read a book', [['object', 'a book']]]
]);
assert.ok(wordRoles(plannedAction).some(([role, text]) => role === 'infinitive-marker' && text === 'to'));
for (const [sentence, expansion] of [["They're ready.", 'are'], ['You’re reading.', 'are'], ["I'm here.", 'am'], ['I’m cold.', 'am']]) {
  assert.deepEqual(Array.from(analyze(sentence).issues), [], sentence);
  assert.equal(analyze(sentence).wordClasses[1].expansion, expansion, sentence);
}

for (const helper of [' is', "'s", '’s']) {
  const sentence = 'He' + helper + ' not who you think he is.';
  const analysis = analyze(sentence);
  assert.deepEqual(checkTree(sentence, analysis.structure), [
    ['subject', 'He'], ['verb', helper.trim() + ' not'],
    ['complement', 'who you think he is', [
      ['complement', 'who'], ['subject', 'you'], ['verb', 'think'],
      ['content-clause', 'he is', [['subject', 'he'], ['verb', 'is']]]
    ]]
  ]);
  assert.deepEqual(Array.from(analysis.issues), []);
  assert.equal(analysis.structure.at(-1).children[0].target, 'is');
  assert.deepEqual(wordRoles(sentence), [
    ['pronoun', 'He'], ['verb', helper.trim()], ['negation', 'not'], ['pronoun', 'who'],
    ['pronoun', 'you'], ['verb', 'think'], ['pronoun', 'he'], ['verb', 'is']
  ]);
}
const nominalWhCases = [
  ['I know who she is.', 'content-clause', 'who she is', [
    ['complement', 'who'], ['subject', 'she'], ['verb', 'is']
  ]],
  ['I know who found the key.', 'content-clause', 'who found the key', [
    ['subject', 'who'], ['verb', 'found'], ['object', 'the key']
  ]],
  ['This is what you wanted.', 'complement', 'what you wanted', [
    ['object', 'what'], ['subject', 'you'], ['verb', 'wanted']
  ]]
];
for (const [sentence, role, phrase, children] of nominalWhCases) {
  const result = analyze(sentence);
  assert.deepEqual(checkTree(sentence, result.structure).at(-1), [role, phrase, children]);
  assert.deepEqual(Array.from(result.issues), []);
}
const whQuestion = 'Who do you think he is?';
assert.deepEqual(checkTree(whQuestion, analyze(whQuestion).structure), [
  ['complement', 'Who'], ['auxiliary', 'do'], ['subject', 'you'], ['verb', 'think'],
  ['content-clause', 'he is', [['subject', 'he'], ['verb', 'is']]]
]);
assert.deepEqual(Array.from(analyze(whQuestion).issues), []);
assert.ok(analyze('I know who she slept.').issues.includes('unmarked'));

const relativeThat = analyze('The book that the teacher borrowed is funny.').wordClasses.find(word => word.text === 'that');
const contentThat = analyze('I think that she likes music.').wordClasses.find(word => word.text === 'that');
const objectThat = analyze('He did that.').wordClasses.find(word => word.text === 'that');
assert.equal(relativeThat.relative, true);
assert.equal(contentThat.clauseMarker, true);
assert.ok(!objectThat.relative && !objectThat.clauseMarker);

const worthReading = analyze('The book wasn’t worth reading.').structure.at(-1);
assert.equal(worthReading.worth, true);
assert.deepEqual(checkTree('The book wasn’t worth reading.', [worthReading]), [
  ['complement', 'worth reading', [['ing-clause', 'reading', [['verb', 'reading']]]]]
]);

const negativeForms = [
  ['ca', 'can', 'read.', true], ['could', 'could', 'read.', true],
  ['might', 'might', 'leave.', true], ['must', 'must', 'leave.', true],
  ['sha', 'shall', 'go.', true], ['should', 'should', 'leave.', true],
  ['wo', 'will', 'leave.', true], ['would', 'would', 'leave.', true],
  ['do', 'do', 'read.'], ['does', 'does', 'read.'], ['did', 'did', 'read.'],
  ['has', 'has', 'eaten.'], ['have', 'have', 'eaten.'], ['had', 'had', 'eaten.'],
  ['is', 'is', 'ready.'], ['are', 'are', 'ready.'],
  ['was', 'was', 'ready.'], ['were', 'were', 'ready.']
];
for (const apostrophe of ["'", '’']) {
  for (const [stem, base, ending, modal = false] of negativeForms) {
    const contracted = stem + 'n' + apostrophe + 't';
    const sentence = 'They ' + contracted + ' ' + ending;
    const result = analyze(sentence);
    assert.deepEqual(Array.from(result.issues), [], sentence);
    const mark = result.wordClasses.find(word => word.text === contracted);
    assert.equal(sentence.slice(mark.start, mark.end), contracted, sentence);
    assert.equal(mark.negative, true, sentence);
    assert.equal(mark.modal, modal, sentence);
    assert.equal(mark.expansion, base === 'can' ? 'cannot' : base + ' not', sentence);
    assert.equal(mark.role, /^(is|are|was|were)$/.test(base) ? 'verb' : 'auxiliary', sentence);
  }
  const expandedHave = analyze('We' + apostrophe + 've not finished.');
  assert.deepEqual(Array.from(expandedHave.issues), []);
  assert.equal(expandedHave.wordClasses[1].expansion, 'have');
  assert.equal(expandedHave.wordClasses[2].role, 'negation');
}
const cannot = analyze('We cannot be late.');
assert.deepEqual(Array.from(cannot.issues), []);
assert.equal(cannot.wordClasses[1].text, 'cannot');
assert.equal(cannot.wordClasses[1].modal, true);
assert.equal(cannot.wordClasses[1].negative, true);

for (const [sentence, subject] of [
  ['There’s no problem.', 'no problem'],
  ["There's been a problem.", 'a problem'],
  ['Isn’t there a problem?', 'a problem'],
  ['Hasn’t there been a problem?', 'a problem'],
  ['Are there not any books?', 'any books']
]) {
  const result = analyze(sentence);
  assert.deepEqual(Array.from(result.issues), [], sentence);
  assert.ok(result.structure.some(mark => mark.role === 'existential-marker' && /^there$/i.test(mark.text)), sentence);
  assert.ok(result.structure.some(mark => mark.role === 'subject' && mark.text === subject), sentence);
}
const possessiveAndNegative = analyze('The dog’s legs aren’t long.');
assert.deepEqual(Array.from(possessiveAndNegative.issues), []);
assert.equal(possessiveAndNegative.wordClasses.find(word => word.text === '’s').role, 'possessive-marker');
assert.equal(possessiveAndNegative.wordClasses.find(word => word.text === 'aren’t').negative, true);

const egg = analyze('El Psy Kongroo.');
assert.equal(egg.easterEgg, true);
assert.equal(egg.issues.length + egg.structure.length + egg.wordClasses.length, 0);
assert.equal(analyze('El Psy Kongroo!').easterEgg, undefined);
assert.equal(analyze('I saw El Psy Kongroo.').easterEgg, undefined);
assert.equal(analyze('El Psy Kongroo. The soup tastes sweet.').easterEgg, undefined);

console.log('Sentence Explorer analyzer checks passed.');
