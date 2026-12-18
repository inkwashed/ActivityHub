// Map rows list room IDs from left to right. All lesson language stays in English.
window.SchoolTour = (() => {
  const mediaVersion = '6902480aebe2';
  const asset = path => `${path}?v=${mediaVersion}`;
  const mapRows = [
    ['science', 'cooking', 'computer', 'music'],
    ['art', 'library', 'classroom', 'lunch'],
    ['nurse', 'teachers', 'principal', 'restroom'],
    ['gym', 'entrance', 'office', 'playground']
  ];
  const rooms = [
    ['library', 'library', 'We can read books.', 'read books'],
    ['classroom', 'classroom', 'We study with our class.', 'study with our class'],
    ['computer', 'computer room', 'We can use computers.', 'use computers'],
    ['music', 'music room', 'We can play the piano.', 'play the piano'],
    ['art', 'arts and crafts room', 'We can paint pictures.', 'paint pictures'],
    ['science', 'science room', 'We can do experiments.', 'do experiments'],
    ['cooking', 'cooking room', 'We can cook food.', 'cook food'],
    ['lunch', 'lunch room', 'We can eat lunch here.', 'eat lunch'],
    ['nurse', 'nurse’s office', 'We can rest here when we feel sick.', 'feel sick'],
    ['teachers', 'teachers’ office', 'Teachers work at their desks here.', 'work at their desks'],
    ['principal', 'principal’s office', 'Our principal meets visitors here.', 'meets visitors'],
    ['office', 'school office', 'School staff help visitors here.', 'help visitors'],
    ['entrance', 'entrance', 'We change our shoes here.', 'change our shoes'],
    ['restroom', 'restroom', 'We can wash our hands here.', 'wash our hands'],
    ['playground', 'playground', 'We can play outside.', 'play outside'],
    ['gym', 'gym', 'We can play basketball.', 'play basketball']
  ].map(([id, label, blurb, phrase]) => ({
    id, label, model: [`This is the ${label}.`, blurb], clue: blurb, phrase,
    art: asset(`art/${id}.webp`),
    audio: {
      model: asset(`audio/${id}-model.mp3`),
      clue: asset(`audio/${id}-clue.mp3`),
      name: asset(`audio/${id}-name.mp3`),
      phrase: asset(`audio/${id}-phrase.mp3`)
    }
  }));
  return { mediaVersion, mapRows, rooms, targetAudio: asset('audio/target.mp3') };
})();
