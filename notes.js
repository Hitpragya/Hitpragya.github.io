{
  const form = document.querySelector("#note-tools");
  const query = form.querySelector("input");
  const category = form.querySelector("select");
  const items = [...document.querySelectorAll("[data-category]")];
  function filterNotes() {
    const words = query.value.trim().toLowerCase().split(/\s+/);
    let total = 0;
    for (const item of items) {
      const text = item.textContent.toLowerCase();
      item.hidden = (category.value && category.value !== item.dataset.category) ||
        !words.every(word => text.includes(word));
      if (!item.hidden) total++;
    }
    form.querySelector("output").value = total ? total + (total === 1 ? " note" : " notes") : "No matches. Try clearing the filters.";
  }
  form.hidden = false;
  form.oninput = filterNotes;
  form.onsubmit = event => event.preventDefault();
  form.onreset = () => queueMicrotask(filterNotes);
  filterNotes();
}
