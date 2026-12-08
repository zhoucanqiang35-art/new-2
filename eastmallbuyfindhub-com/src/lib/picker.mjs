export function closePickers(event) {
  for (const picker of document.querySelectorAll('.findhub-picker[open]')) {
    if (!picker.contains(event.target)) picker.open = false;
  }
}

document.addEventListener('click', closePickers);
document.addEventListener('keydown', (event) => {
  if (event.key !== 'Escape') return;
  const picker = document.activeElement?.closest('.findhub-picker[open]');
  if (picker) {
    picker.open = false;
    picker.querySelector('summary')?.focus();
  }
});
