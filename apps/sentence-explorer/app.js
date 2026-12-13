(function () {
  'use strict';

  const form = document.getElementById('sentence-form');
  const input = document.getElementById('sentence');
  const status = document.getElementById('result-status');
  const diagram = document.getElementById('diagram');
  const notes = document.getElementById('notes');
  const issues = document.getElementById('issues');
  const stale = document.getElementById('stale');
  const historyList = document.getElementById('history');
  const historyEmpty = document.getElementById('history-empty');
  const resetHistory = document.getElementById('reset-history');
  const resetLabel = resetHistory.querySelector('span');
  const saveDiagram = document.getElementById('share');
  const canPreview = typeof document.getElementById('share-dialog').showModal === 'function';
  const t = window.ActivityHubI18n.t;
  const viewTray = document.getElementById('diagram-views');
  const viewButtons = viewTray.querySelectorAll('[data-view]');
  const historyKey = 'letseigo.sentence-explorer.history';
  const historyLimit = 5;
  let current = null;
  let view = viewTray.querySelector('[aria-pressed="true"]').dataset.view;
  let history = readHistory();
  let historySnapshot = null;
  let exampleInput = false;

  function syncViewButtons() {
    viewButtons.forEach(function (button) {
      button.setAttribute('aria-pressed', String(button.dataset.view === view));
    });
  }

  function readHistory() {
    try {
      const saved = JSON.parse(window.sessionStorage.getItem(historyKey));
      if (Array.isArray(saved)) {
        const sentences = saved.filter(function (sentence) {
          return typeof sentence === 'string' && sentence.trim() && sentence.length <= 1200;
        }).map(function (sentence) { return sentence.trim(); });
        return Array.from(new Set(sentences)).slice(0, historyLimit);
      }
    } catch {
      // Temporary browser storage can be unavailable.
    }
    return [];
  }

  function saveHistory() {
    try {
      if (history.length) window.sessionStorage.setItem(historyKey, JSON.stringify(history));
      else window.sessionStorage.removeItem(historyKey);
    } catch {
      // The active page can still keep and restore its own history.
    }
  }

  const labels = {
    'ambiguous-contraction': 'Is or has',
    subject: 'Subject',
    verb: 'Verb',
    auxiliary: 'Helping verb',
    negation: 'Negation',
    object: 'Direct object',
    'prepositional-object': 'Object of the preposition',
    'stranded-preposition': 'Preposition',
    recipient: 'Indirect object',
    complement: 'Subject complement',
    'object-complement': 'Object complement',
    infinitive: 'Infinitive clause',
    'ing-clause': '-ing clause',
    'verb-complement': 'Verb complement',
    'time-adjunct': 'Time adjunct',
    'time-clause': 'Time clause',
    'adverbial-clause': 'Adverbial clause',
    'relative-clause': 'Relative clause',
    'content-clause': 'Content clause',
    'question-adjunct': 'Question word',
    'noun-phrase': 'Noun phrase',
    'verb-particle': 'Verb particle',
    'suggestion-marker': 'Suggestion',
    'existential-marker': 'Existential there',
    adjective: 'Adjective',
    adverb: 'Adverb',
    preposition: 'Prepositional phrase'
  };

  const explanations = {
    'ambiguous-contraction': 'This ending can stand for “is” or “has” here.',
    subject: 'This tells us who or what the sentence is about.',
    verb: 'This tells us what happens or connects the subject to a description.',
    auxiliary: 'This helps the main verb form a question, a negative, or a tense.',
    negation: 'This makes the verb or statement negative.',
    object: 'This tells us who or what receives the action.',
    'prepositional-object': 'This is the object of the preposition {word}, which comes later in the question.',
    'stranded-preposition': 'This preposition goes with {word} at the start of the question.',
    recipient: 'This tells us who receives what is given, sent, or shown.',
    complement: 'This tells us who or what the subject is.',
    'object-complement': 'This describes what the object becomes or is like after the action.',
    infinitive: 'This clause completes the main verb. It starts with “to” followed by the base form of a verb.',
    'ing-clause': 'This clause is built around an -ing form of a verb and names an action or activity.',
    'verb-complement': 'This completes the meaning of the verb.',
    'time-adjunct': 'This tells us when something happens.',
    'time-clause': 'This clause tells us when the main action happens. It has its own subject and verb.',
    'adverbial-clause': 'This clause gives a reason or condition for the main action.',
    'relative-clause': 'This clause describes the noun it follows.',
    'content-clause': 'This clause tells us what someone thinks, says, or knows.',
    'question-adjunct': 'This asks about time, place, reason, or manner.',
    'noun-phrase': 'These words form a group around a noun.',
    'verb-particle': 'This word works with the verb even when the object comes between them.',
    'suggestion-marker': 'This introduces a suggestion that includes the speaker.',
    'existential-marker': 'This introduces something that exists or is present.',
    adjective: 'This describes {word}.',
    adverb: 'This adds detail to {word}.'
  };
  const wordLabels = {
    'ambiguous-contraction': 'Is or has', 'possessive-marker': 'Possessive ending',
    noun: 'Noun', 'compound-noun': 'Compound noun', verb: 'Verb', adjective: 'Adjective', adverb: 'Adverb',
    preposition: 'Preposition', article: 'Article', pronoun: 'Pronoun',
    determiner: 'Determiner', 'possessive-determiner': 'Possessive determiner',
    'possessive-pronoun': 'Possessive pronoun',
    'infinitive-marker': 'Infinitive marker', conjunction: 'Conjunction',
    auxiliary: 'Helping verb', negation: 'Negation', particle: 'Verb particle', 'question-adverb': 'Question adverb',
    'politeness-marker': 'Politeness marker', 'suggestion-marker': 'Suggestion marker',
    'existential-marker': 'Existential there'
  };
  const shortLabels = {
    'Direct object': 'direct obj.',
    'Object of the preposition': 'obj. of prep.',
    'Question adverb': 'question adv.',
    'Indirect object': 'indirect obj.',
    'Subject complement': 'subj. comp.',
    'Object complement': 'obj. comp.',
    'Helping verb': 'helper',
    'Helping verb with negation': 'helper + not',
    'Existential there': 'exist. there',
    'Politeness marker': 'polite marker',
    'Infinitive clause': 'inf. clause',
    'Infinitive marker': 'inf. marker',
    'Conjunction': 'conj.',
    'Preposition': 'prep.',
    'Determiner': 'det.',
    'Possessive determiner': 'poss. det.',
    'Possessive pronoun': 'poss. pron.',
    'Prepositional phrase': 'prep. phrase',
    'Recipient phrase': 'recipient phrase',
    'Agent phrase': 'agent phrase'
  };

  function labelFor(mark, isWord) {
    if (mark.hadOrWould) return 'Had or would';
    if (isWord && mark.gerund) return 'Gerund';
    if (isWord && mark.role === 'auxiliary' && mark.negative) return 'Helping verb with negation';
    if (mark.modal) return 'Modal helper';
    if (!isWord && mark.linking) return 'Linking verb';
    if (!isWord && mark.recipient) return 'Recipient phrase';
    if (!isWord && mark.agent) return 'Agent phrase';
    return (isWord ? wordLabels : labels)[mark.role];
  }

  function diagramLabel(mark, isWord) {
    const label = labelFor(mark, isWord);
    return (document.documentElement.lang === 'en' && shortLabels[label]) || t(label).toLowerCase();
  }

  const wordExplanations = {
    'ambiguous-contraction': explanations['ambiguous-contraction'],
    'possessive-marker': 'This ending shows who {word} belongs to or is associated with.',
    noun: 'This names a person, place, thing, or idea.',
    'compound-noun': 'These words work together as one noun.',
    pronoun: 'This stands for a person or thing.',
    article: 'This introduces the noun {word}.',
    determiner: 'This helps specify which {word} we mean or how many there are.',
    'possessive-determiner': 'This tells us who {word} belongs to or is associated with.',
    'possessive-pronoun': 'This shows who something belongs to and stands in for a noun phrase.',
    verb: 'This is a verb. It can express an action or a state, or help another verb.',
    preposition: 'This begins a phrase that shows a relationship, such as place or time.',
    'infinitive-marker': 'Here, “to” introduces the base form of a verb.',
    conjunction: 'This connects words, phrases, or clauses.',
    'question-adverb': explanations['question-adjunct'],
    auxiliary: explanations.auxiliary,
    negation: explanations.negation,
    particle: explanations['verb-particle'],
    'politeness-marker': 'This makes the request more polite.',
    'suggestion-marker': explanations['suggestion-marker'],
    'existential-marker': explanations['existential-marker'],
    adjective: explanations.adjective,
    adverb: explanations.adverb
  };
  let selected;
  const selectionHints = {
    structure: 'Select a phrase to see how it works.',
    words: 'Select a word to see how it works.',
    both: 'Select a word or phrase to see how it works.'
  };
  const constructionHints = {
    command: 'In this command, “you” is understood.',
    suggestion: 'This suggestion includes the speaker.'
  };
  const questionHints = {
    where: 'This asks where something happens or is located.',
    when: 'This asks when something happens.',
    why: 'This asks for a reason.',
    how: 'This asks how something happens.'
  };

  function clearExplanation() {
    selected = null;
    const construction = current && constructionHints[current.analysis.construction];
    notes.textContent = construction ? t(construction) + ' ' + t(selectionHints[view]) : t(selectionHints[view]);
  }

  function expandedSelection(mark, isWord) {
    if (isWord) return mark.expansion;
    if (mark.role !== 'verb' && mark.role !== 'auxiliary') return;
    const contractions = current.analysis.wordClasses.filter(word =>
      word.expansion && word.start >= mark.start && word.end <= mark.end);
    if (!contractions.length) return;
    let offset = 0;
    let expanded = '';
    contractions.forEach(function (word) {
      expanded += mark.text.slice(offset, word.start - mark.start) + word.expansion;
      offset = word.end - mark.start;
    });
    return expanded + mark.text.slice(offset);
  }

  function explanationHighlight(text) {
    const highlight = element('mark', 'note-selection', text);
    highlight.lang = 'en';
    return highlight;
  }

  function isGerundHead(verb, word) {
    return verb.role === 'verb' && word.gerund && word.start >= verb.start && word.end <= verb.end;
  }

  function subjectGerundContext(marks, word) {
    for (const [index, mark] of marks.entries()) {
      const children = mark.children || (mark.embedded ? [mark.embedded] : []);
      if (mark.role === 'subject' && children.some(clause => clause.role === 'ing-clause' &&
          clause.children.some(verb => isGerundHead(verb, word)))) {
        const verb = marks[index + 1];
        const complement = marks[index + 2];
        return { subject: mark, description: verb?.linking && complement?.describesSubject ? `${verb.text} ${complement.text}` : '' };
      }
      if (word.start >= mark.start && word.end <= mark.end) {
        const context = subjectGerundContext(children, word);
        if (context) return context;
      }
    }
    return null;
  }

  function explainGerund(body, word) {
    const context = subjectGerundContext(current.analysis.structure, word);
    if (!context) {
      body.textContent = t('This is an -ing form of a verb. It heads a clause that names an action or activity.');
      return;
    }
    const { subject, description } = context;
    const activity = element('strong', '', subject.text[0].toLowerCase() + subject.text.slice(1));
    activity.lang = 'en';
    const template = description ? 'Here, {activity} names the activity that {description}.'
      : 'Here, {activity} names the activity the sentence is about.';
    const [before, after] = t(template).split('{activity}');
    body.append(t('{word} is an -ing verb form.').replace('{word}', () => word.text), ' ', before,
      activity, after.replace('{description}', () => description));
  }

  function explain(button, mark, isWord) {
    if (selected) selected.setAttribute('aria-pressed', 'false');
    selected = button;
    selected.setAttribute('aria-pressed', 'true');
    notes.textContent = '';
    const label = labelFor(mark, isWord);
    const colorClass = isWord ? 'note-word word-' + mark.role : 'role-' + mark.role;
    const title = element('strong', 'note-role ' + colorClass, t(label).toLowerCase());
    notes.append(title, ' ', explanationHighlight(mark.text));
    const expansion = expandedSelection(mark, isWord);
    if (expansion) {
      const arrow = element('span', '', '→');
      arrow.setAttribute('aria-hidden', 'true');
      notes.append(' ', arrow, element('span', 'sr-only', t('expands to')), ' ', explanationHighlight(expansion));
    }
    const body = element('span', 'note-body');
    notes.append(body);
    const template = (isWord ? wordExplanations : explanations)[mark.role];
    if (mark.hadOrWould) {
      body.textContent = t('This ending could stand for “had” or “would” here.');
    } else if (isWord && mark.gerund) {
      explainGerund(body, mark);
    } else if (!isWord && mark.preposition) {
      appendExplanation(body, '{word} introduces this phrase.', '{word}', mark.preposition.text);
      if (mark.adjectiveTarget) {
        body.append(document.createTextNode(' '));
        appendExplanation(body, 'This phrase completes the adjective {word}.', '{word}', mark.adjectiveTarget);
      } else if (mark.target) {
        body.append(document.createTextNode(' '));
        appendExplanation(body, 'This tells us where {word} is.', '{word}', mark.target);
      } else if (mark.locative) {
        body.append(document.createTextNode(' ' + t('This gives a location.')));
      } else if (mark.distance) {
        body.append(document.createTextNode(' ' + t('This tells us how far.')));
      } else if (mark.duration) {
        body.append(document.createTextNode(' ' + t('This tells us how long.')));
      } else if (mark.temporal) {
        body.append(document.createTextNode(' ' + t(explanations['time-adjunct'])));
      } else if (mark.recipient) {
        body.append(document.createTextNode(' ' + t(explanations.recipient)));
      } else if (mark.agent) {
        body.append(document.createTextNode(' ' + t('This tells us who or what caused the action in the passive sentence.')));
      }
    } else if (!isWord && mark.role === 'verb-complement' && mark.target) {
      if (mark.activitySubject) {
        body.textContent = t('This tells us what {subject} {verb}.')
          .replace('{subject}', mark.activitySubject).replace('{verb}', mark.target);
      } else {
        appendExplanation(body, 'This clause names the activity that completes {word}.', '{word}', mark.target);
      }
    } else if (!isWord && mark.subjectLinked) {
      appendExplanation(body, 'The object of this preposition is understood from the subject {word}.', '{word}', mark.target);
    } else if (!isWord && mark.fronted) {
      appendExplanation(body, mark.role === 'complement'
        ? 'This word acts as the subject complement of {word} later in the clause.'
        : 'This word acts as the direct object of {word} later in the clause.', '{word}', mark.target);
    } else if (mark.locative) {
      body.append(document.createTextNode(t('This gives a location.')));
    } else if (mark.describesSubject) {
      body.append(document.createTextNode(t('This tells us what the subject is like.')));
    } else if (!isWord && mark.passive) {
      body.append(document.createTextNode(t('The subject receives the action in this passive sentence.')));
    } else if (!isWord && mark.sharedSubject) {
      body.append(document.createTextNode(t('This verb shares the earlier subject.')));
    } else if (!isWord && mark.role === 'question-adjunct' && questionHints[mark.questionWord]) {
      body.append(document.createTextNode(t(questionHints[mark.questionWord])));
    } else if (mark.negative) {
      body.append(document.createTextNode(t(isWord && mark.role === 'auxiliary'
        ? 'This combines a helping verb with “not”.' : explanations.negation)));
    } else if (mark.modal) {
      body.append(document.createTextNode(t('This helps express ability, possibility, or necessity.')));
    } else if (mark.target && template.includes('{word}')) {
      appendExplanation(body, template, '{word}', mark.target);
    } else if (mark.linking) {
      body.append(document.createTextNode(t('This verb links the subject to a description.')));
    } else if (template.includes('{word}')) {
      body.append(document.createTextNode(t('This adds detail to another word.')));
    } else {
      body.append(document.createTextNode(t(template)));
    }
  }

  function explanationButton(mark, isWord) {
    const button = element('button', isWord ? 'diagram-word word-' + mark.role : 'annotation-label');
    button.type = 'button';
    const label = labelFor(mark, isWord);
    const name = t(label).toLowerCase();
    button.setAttribute('aria-label', mark.text + ' — ' + name + ', ' + t(isWord ? 'word class' : 'sentence role'));
    button.setAttribute('aria-controls', 'notes');
    button.setAttribute('aria-pressed', 'false');
    button.addEventListener('click', function () { explain(button, mark, isWord); });
    return button;
  }

  const issueText = {
    ambiguousContraction: 'The contracted ending could mean “is” or “has” in this sentence.',
    ambiguousD: 'The contracted ending could mean “had” or “would” in this sentence.',
    empty: 'Enter a short English sentence to get started.',
    tooLong: 'Try a shorter sentence.',
    sentenceLimit: 'Try one short sentence with simple punctuation.',
    noClause: 'I couldn’t identify a complete clause. Try a short sentence with familiar words.',
    attachment: 'I left the connection of a prepositional phrase undecided. It may describe the action or another part of the sentence.',
    unmarked: 'I could only identify part of this sentence. Unclear words or phrases are left unmarked.',
    incomplete: 'The verb may need more information to complete the sentence.'
  };

  function element(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  }

  function quoted(text) {
    const quote = element('span', '', '“' + text + '”');
    quote.lang = 'en';
    return quote;
  }

  function appendExplanation(container, template, token, word) {
    const parts = t(template).split(token);
    container.append(document.createTextNode(parts[0]), quoted(word), document.createTextNode(parts[1]));
  }

  function appendJoined(container, node, mark, previous) {
    if (mark.joined && previous?.end === mark.start) {
      const first = container.lastElementChild;
      const pair = element('span', 'joined-contraction');
      first.replaceWith(pair);
      pair.append(first, node);
    } else {
      container.append(node);
    }
  }

  function appendWords(container, text, start, end, wordClasses) {
    let position = start;
    let previous;
    wordClasses.forEach(function (word) {
      if (word.start < start || word.end > end) return;
      container.append(document.createTextNode(text.slice(position, word.start)));
      const label = element('rt', 'word-class-label', diagramLabel(word, true));
      label.lang = document.documentElement.lang;
      const ruby = element('ruby', 'word-class', word.text);
      if (word.joined && (/^['’](d|ll)?$/i.test(word.text))) ruby.dataset.joinedLabel = label.textContent;
      ruby.append(label);
      const button = explanationButton(word, true);
      button.append(ruby);
      appendJoined(container, button, word, previous);
      position = word.end;
      previous = word;
    });
    container.append(document.createTextNode(text.slice(position, end)));
  }

  function withoutDuplicateIngVerb(mark, children) {
    const [first] = children;
    return children.length === 1 && first.role === 'verb' && first.start === mark.start && first.end === mark.end ? [] : children;
  }

  function appendAnnotation(mark, text, wordClasses, punctuation) {
    const node = element('span', 'annotation role-' + mark.role);
    const phrase = element('span', 'annotation-text');
    let children = mark.children || (mark.embedded ? [mark.embedded] : []);
    if (mark.role === 'subject') {
      children = children.flatMap(child => child.role === 'ing-clause' ? child.children.filter(verb =>
        !current.analysis.wordClasses.some(word => isGerundHead(verb, word))) : [child]);
    } else if (mark.role === 'preposition' || mark.role === 'verb-complement') {
      children = children.flatMap(child => child.role === 'ing-clause' ? withoutDuplicateIngVerb(child, child.children) : [child]);
    }
    if (mark.role === 'ing-clause' || mark.role === 'verb-complement') children = withoutDuplicateIngVerb(mark, children);
    appendAnnotations(phrase, text, mark.start, mark.end, children, wordClasses);
    if (punctuation) phrase.append(element('span', 'annotation-punctuation', punctuation));
    node.append(phrase);
    const label = explanationButton(mark, false);
    label.textContent = diagramLabel(mark, false);
    label.lang = document.documentElement.lang;
    node.append(label);
    phrase.addEventListener('click', function (event) {
      if (!event.target.closest('button') && event.target.closest('.annotation') === node) {
        explain(label, mark, false);
      }
    });
    return node;
  }

  function appendAnnotations(container, text, start, end, marks, wordClasses, includePunctuation) {
    let position = start;
    let previous;
    marks.forEach(function (mark) {
      appendWords(container, text, position, mark.start, wordClasses);
      const next = text.charAt(mark.end);
      const punctuation = includePunctuation && /^[.!?]$/.test(next) ? next : '';
      appendJoined(container, appendAnnotation(mark, text, wordClasses, punctuation), mark, previous);
      position = mark.end + punctuation.length;
      previous = mark;
    });
    appendWords(container, text, position, end, wordClasses);
  }

  function visibleMarks(analysis) {
    return view === 'words' ? [] : analysis.structure;
  }

  function splitLinkingNegation(word) {
    if (!(word.linking && word.negative && /n['’]t$/i.test(word.text))) return [word];
    const split = word.end - 3;
    return [
      { ...word, end: split, text: word.text.slice(0, -3), negative: false, expansion: undefined },
      { role: 'negation', start: split, end: word.end, text: word.text.slice(-3), joined: true, expansion: 'not' }
    ];
  }

  function updateStatus() {
    const changed = current && current.text !== input.value;
    stale.hidden = !changed;
    let message;
    if (changed) message = 'The sentence changed. Select Diagram to update this result.';
    else if (!current) message = 'Your diagram will appear here.';
    else if (current.analysis.easterEgg) message = 'Worldline divergence detected.';
    else if (current.analysis.issues.indexOf('empty') !== -1) message = issueText.empty;
    else if (visibleMarks(current.analysis).length || (view !== 'structure' && current.analysis.wordClasses.length)) message = 'Diagram ready.';
    else message = 'No diagram could be made.';
    status.textContent = t(message);
  }

  function render() {
    diagram.textContent = '';
    clearExplanation();
    issues.textContent = '';
    diagram.hidden = true;
    saveDiagram.disabled = true;
    notes.hidden = true;
    issues.hidden = true;
    updateStatus();
    if (!current) return;
    const analysis = current.analysis;
    if (analysis.easterEgg) {
      diagram.textContent = current.text;
      diagram.hidden = false;
      saveDiagram.disabled = !canPreview;
      notes.textContent = t('The Organization has classified the grammar. Please try again in another timeline.');
      notes.hidden = false;
      return;
    }
    const marks = visibleMarks(analysis);
    const wordClasses = view === 'structure' ? [] : analysis.wordClasses.flatMap(splitLinkingNegation);
    analysis.issues.forEach(function (issue) {
      if (issue === 'empty' || (view === 'words' && issue === 'attachment')) return;
      issues.append(element('li', '', t(issueText[issue])));
    });
    issues.hidden = !issues.childElementCount;
    if (!current.text.trim() || analysis.issues.indexOf('tooLong') !== -1) return;
    diagram.hidden = false;
    saveDiagram.disabled = !canPreview;
    appendAnnotations(diagram, current.text, 0, current.text.length, marks, wordClasses, true);
    notes.hidden = !(marks.length || wordClasses.length);
  }

  function makeDiagram() {
    const text = input.value;
    current = { text: text, analysis: window.SentenceExplorerAnalyzer.analyze(text) };
    render();
  }

  function showSentence(text, isExample) {
    input.value = text;
    exampleInput = isExample;
    fitSentence();
    makeDiagram();
    input.focus();
  }

  function renderHistory() {
    historyList.textContent = '';
    historyList.hidden = !history.length;
    historyEmpty.hidden = !!history.length;
    const label = historySnapshot ? 'Restore' : 'Reset';
    resetLabel.dataset.i18n = label;
    resetLabel.textContent = t(label);
    resetHistory.disabled = !(history.length || historySnapshot);
    history.forEach(function (sentence) {
      const button = element('button', 'ah-button');
      button.type = 'button';
      button.lang = 'en';
      button.append(element('span', 'history-sentence', sentence));
      button.addEventListener('click', function () { showSentence(sentence, false); });
      historyList.append(button);
    });
  }

  resetHistory.addEventListener('click', function () {
    if (historySnapshot) {
      history = historySnapshot;
      historySnapshot = null;
    } else if (history.length) {
      historySnapshot = history;
      history = [];
    }
    saveHistory();
    renderHistory();
  });

  form.addEventListener('submit', function (event) {
    event.preventDefault();
    makeDiagram();
    const sentence = input.value.trim();
    if (!exampleInput && sentence && input.value.length <= 1200) {
      history = [sentence].concat(history.filter(function (item) { return item !== sentence; })).slice(0, historyLimit);
      historySnapshot = null;
      saveHistory();
      renderHistory();
    }
  });
  function fitSentence() {
    input.style.height = '0px';
    input.style.height = input.scrollHeight + 'px';
  }

  input.addEventListener('input', function () {
    exampleInput = false;
    fitSentence();
    updateStatus();
  });
  window.addEventListener('resize', fitSentence);
  if (typeof ResizeObserver === 'function') {
    let width = input.clientWidth;
    new ResizeObserver(function () {
      if (input.clientWidth === width) return;
      width = input.clientWidth;
      fitSentence();
    }).observe(input);
  }
  if (document.fonts) document.fonts.ready.then(fitSentence);
  viewButtons.forEach(function (button) {
    button.addEventListener('click', function () {
      view = button.dataset.view;
      try {
        window.localStorage.setItem(viewTray.dataset.storageKey, view);
      } catch {
        // The selection still applies to the current page.
      }
      syncViewButtons();
      render();
    });
  });

  const examples = [
    'The small dog runs quickly.',
    'The librarian repaired three microphones.',
    'We can read books in the library.',
    'The soup on the stove tastes sweet and slightly spicy.',
    'I want to be a teacher.'
  ];
  const exampleList = document.getElementById('examples');
  examples.forEach(function (example) {
    const button = element('button', 'ah-button', example);
    button.type = 'button';
    button.lang = 'en';
    button.addEventListener('click', function () {
      showSentence(example, true);
    });
    exampleList.append(button);
  });

  const languageButton = document.getElementById('language');
  const languageDialog = document.getElementById('language-dialog');
  const closeButton = languageDialog.querySelector('.dialog-close');
  const nativeDialog = typeof languageDialog.showModal === 'function';
  function closeLanguage() {
    if (nativeDialog) languageDialog.close();
    else {
      languageDialog.hidden = true;
      languageDialog.removeAttribute('open');
      languageButton.focus();
    }
  }
  if (!nativeDialog) {
    languageDialog.hidden = true;
    languageDialog.classList.add('language-fallback');
    languageButton.removeAttribute('aria-haspopup');
  }
  languageButton.addEventListener('click', function () {
    if (nativeDialog) languageDialog.showModal();
    else {
      languageDialog.hidden = false;
      languageDialog.setAttribute('open', '');
      closeButton.focus();
    }
  });
  closeButton.addEventListener('click', closeLanguage);
  languageDialog.addEventListener('close', function () { languageButton.focus(); });
  languageDialog.addEventListener('keydown', function (event) {
    if (!nativeDialog && event.key === 'Escape') closeLanguage();
  });
  document.addEventListener('activityhub:languagechange', render);
  window.BuilderPhoto({
    imageSelector: '#diagram-image',
    builder: function () { return diagram; },
    canvas: window.SentenceExplorerDiagramImage,
    messages: {
      making: 'Making your diagram image…',
      error: 'The diagram image could not be made. Close the preview and try again.'
    }
  });
  fitSentence();
  renderHistory();
  viewTray.removeAttribute('data-view-pending');
  render();
})();
