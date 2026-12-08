export function horizonHours(steps, intervalMinutes) {
  if (!Number.isInteger(steps) || steps <= 0 || !Number.isFinite(intervalMinutes) || intervalMinutes <= 0) return null;
  return steps * intervalMinutes / 60;
}

export function matchesPaper(paper, category, query) {
  return (category === 'all' || paper.category.split(' ').includes(category))
    && paper.search.toLocaleLowerCase().includes(query.trim().toLocaleLowerCase());
}
