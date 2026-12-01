// Arrow Escape's trophy shelf, loaded when it is opened (keeps the page inside its size budget).
const LIST = [
  ['The first escape', 'Clear your first puzzle.'],
  ['A little perfection', 'Finish a puzzle with all three hearts.'],
  ['Finding your flow', 'Clear six different puzzles.'],
  ['A daily dose of calm', 'Complete a daily challenge.'],
  ['Every way out', 'Complete all twelve puzzles.'],
];
export const shelf = (earned, icon) => `<span class="eyebrow">LITTLE WINS, WELL EARNED</span><h2 id="modal-title">Your trophy shelf.</h2><p>${earned.filter(Boolean).length} of 5 milestones collected. Keep finding your way.</p>${LIST.map(([title, description], i) => `<div class="trophy-item${earned[i] ? ' earned' : ''}"><span>${icon}</span><div><strong>${title}${earned[i] ? ' ✓' : ''}</strong><small>${description}</small></div></div>`).join('')}`;
