// Enumerate Boolean cubes, then cover the required ones with the fewest
// terms, breaking ties by the total number of literals.
export function minimizeMap(names, values) {
  const size = 2 ** names.length;
  let required = 0;
  values.forEach((v,i) => { if (v === 1) required |= 1 << i; });
  const cubes = [];
  for (let mask = 0; mask < size; mask++) {
    for (let bits = 0; bits < size; bits++) {
      if ((bits & mask) !== bits) continue;
      const cells = [];
      let cover = 0;
      for (let i = 0; i < size; i++) {
        if ((i & mask) !== bits) continue;
        cells.push(i);
        if (values[i] === 1) cover |= 1 << i;
      }
      if (!cover || cells.some(i => values[i] === 0)) continue;
      const fixed = [], varying = [], literals = [];
      names.forEach((name,j) => {
        const bit = 1 << (names.length - j - 1);
        if (!(mask & bit)) { varying.push(name); return; }
        fixed.push(name + '=' + Number(Boolean(bits & bit)));
        literals.push((bits & bit ? '' : '!') + name);
      });
      cubes.push({mask,bits,cells,cover,fixed,varying,term:literals.join(' & ') || '1'});
    }
  }
  const primes = cubes.filter(c => !cubes.some(p => p.mask !== c.mask &&
    (p.mask & c.mask) === p.mask && (p.mask & c.bits) === p.bits));
  const memo = new Map([[0,{groups:[],cost:0}]]);
  function solve(remaining) {
    if (memo.has(remaining)) return memo.get(remaining);
    const first = remaining & -remaining;
    let best;
    for (const p of primes) {
      if (!(p.cover & first)) continue;
      const tail = solve(remaining & ~p.cover);
      const groups = [p,...tail.groups], cost = p.fixed.length + tail.cost;
      if (!best || groups.length < best.groups.length ||
        (groups.length === best.groups.length && cost < best.cost)) best = {groups,cost};
    }
    memo.set(remaining,best);
    return best;
  }
  const {groups} = solve(required);
  return {groups, expression:groups.map(g=>g.term).join(' | ') || '0'};
}
