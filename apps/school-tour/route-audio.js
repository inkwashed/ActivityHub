// Preview-only School Tour pieces; approved turns stay in the shared library.
window.SchoolTourRouteAudio = (() => {
  const base = document.currentScript.src;
  const pieces = {
    'Go straight.': 'go-straight',
    'Go up the stairs.': 'go-up-the-stairs',
    'Go down the stairs.': 'go-down-the-stairs'
  };
  const local = id => new URL(`audio/${id}.mp3?v=${SchoolTour.mediaVersion}`, base).href;
  function resolve(text) {
    const lines = text.match(/[^.!?]+[.!?]/g);
    if (!lines || lines.join('').replace(/\s/g, '') !== text.replace(/\s/g, '')) return null;
    const urls = [];
    for (const raw of lines) {
      const line = raw.trim();
      if (pieces[line]) { urls.push(local(pieces[line])); continue; }
      if (/^Turn (left|right)\.$/.test(line)) {
        const clip = window.ActivityHubAudio?.resolve(line);
        if (!clip) return null;
        urls.push(clip); continue;
      }
      const destination = /^The (.+) is (on your left|on your right|straight ahead)\.$/.exec(line);
      const room = destination && SchoolTour.rooms.find(room => room.label === destination[1]);
      if (!room) return null;
      urls.push(local('route-the'), new URL(room.audio.name, base).href, local(`is-${destination[2].replaceAll(' ', '-')}`));
    }
    return urls.length ? urls : null;
  }
  return { resolve };
})();
