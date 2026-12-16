// The floor plans share a topology: four doorway columns and a central stair hall.
window.SchoolTourRoute = (() => {
  function build(rows) {
    const nodes = new Map();
    const connect = (a, b) => {
      a.links.push(b);
      b.links.push(a);
    };
    const add = (id, floor, x, y) => {
      const node = { id, floor, x, y, links: [] };
      nodes.set(id, node);
      return node;
    };
    const stairs = [];
    for (let floor = 0; floor < 2; floor++) {
      const hall = Array.from({ length: 5 }, (_, x) => add(`hall-${floor}-${x}`, floor, x, 2));
      hall.slice(1).forEach((node, index) => connect(hall[index], node));
      stairs.push(add(`stairs-${floor}`, floor, 2, 0));
      connect(stairs[floor], hall[2]);
      [1, 3].forEach((y, row) => {
        rows[floor * 2 + row].forEach((id, column) => {
          const x = column < 2 ? column : column + 1;
          connect(add(id, floor, x, y), hall[x]);
        });
      });
    }
    connect(...stairs);
    return nodes;
  }

  function pathBetween(nodes, start, end) {
    if (!nodes.has(start) || !nodes.has(end) || start === end) return [];
    const first = nodes.get(start);
    const target = nodes.get(end);
    const queue = [first];
    const previous = new Map([[first, null]]);
    for (const node of queue) {
      if (node === target) {
        const path = [];
        for (let step = target; step; step = previous.get(step)) path.push(step);
        return path.reverse();
      }
      for (const neighbor of node.links) {
        if (previous.has(neighbor)) continue;
        previous.set(neighbor, node);
        queue.push(neighbor);
      }
    }
    return [];
  }

  function directions(path, destination) {
    if (!path.length) return [];
    const result = [];
    let heading = null;
    let straight = false;
    const flush = () => {
      if (straight) result.push({ icon: 'straight', text: 'Go straight.' });
      straight = false;
    };
    // Start at the first hallway node, facing the next node on the route.
    for (let i = 2; i < path.length; i++) {
      const from = path[i - 1];
      const to = path[i];
      if (from.floor !== to.floor) {
        flush();
        const up = to.floor < from.floor;
        result.push({ icon: up ? 'stairs-up' : 'stairs-down', text: up ? 'Go up the stairs.' : 'Go down the stairs.' });
        heading = [0, 1]; // Face into the hallway on the destination floor.
        continue;
      }
      const direction = [Math.sign(to.x - from.x), Math.sign(to.y - from.y)];
      const turn = heading ? heading[0] * direction[1] - heading[1] * direction[0] : 0;
      if (i === path.length - 1) {
        flush();
        const side = turn < 0 ? 'left' : turn > 0 ? 'right' : 'ahead';
        const position = side === 'ahead' ? 'straight ahead' : `on your ${side}`;
        result.push({ icon: `destination-${side}`, text: `The ${destination} is ${position}.` });
        break;
      }
      if (turn) {
        flush();
        const side = turn < 0 ? 'left' : 'right';
        result.push({ icon: `turn-${side}`, text: `Turn ${side}.` });
      } else {
        straight = true;
      }
      heading = direction;
    }
    return result;
  }

  return { build, pathBetween, directions };
})();
