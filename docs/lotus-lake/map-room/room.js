const find = (selector) => document.querySelector(selector)
const finalists = maps.slice(0, 3)
const tabs = find('.tabs')
const art = find('#art')
const pins = find('#pins')
const dialog = find('dialog')
const toggle = find('#toggle')
let selected, at
const num = (i) => String(i).padStart(2, '0')
tabs.innerHTML = finalists
  .map(({ id, name }, i) => '<a href="#' + id + '"><b>' + num(i + 1) + '</b>' + name + '</a>')
  .join('')

function showStop(index) {
  const stops = tours[selected].stops
  at = (index + stops.length) % stops.length
  for (const [i, btn] of [...pins.children].entries()) btn.setAttribute('aria-pressed', i === at)
  const [, , title, story] = stops[at]
  find('#count').textContent = 'A day here   /   ' + num(at + 1) + ' of ' + num(stops.length)
  find('#scene').innerHTML = '<h2>' + title + '</h2><p>' + story + '</p>'
}

function openPainting(index) {
  const { id, name, score, votes: ranks } = finalists[index]
  selected = id
  const { tag, intro, alt, stops, test } = tours[id]
  for (const link of tabs.children) link.toggleAttribute('aria-current', link.hash === '#' + id)
  art.src = id + '.webp'
  art.alt = alt
  find('#intro').innerHTML =
    '<div class="eyebrow">No. ' +
    num(index + 1) +
    ' &nbsp; / &nbsp; ' +
    tag +
    ' &nbsp; / &nbsp; ' +
    score +
    ' points</div><h1>' +
    name +
    '</h1><p>' +
    intro +
    '</p>'
  find('#test').innerHTML = '<b>First playtest</b> &nbsp;' + test
  find('#why').href = '#review-' + id
  find('#why').title = 'Ranks from the three reviewers — ' + ranks.join(', ')
  pins.replaceChildren()
  for (const [i, [x, y, label]] of stops.entries()) {
    const marker = document.createElement('button')
    marker.textContent = i + 1
    marker.title = label
    marker.setAttribute('aria-label', 'Stop ' + (i + 1) + ' · ' + label)
    marker.style.left = x + '%'
    marker.style.top = y + '%'
    marker.onclick = () => showStop(i)
    pins.append(marker)
  }
  showStop(0)
}

function sketch([land, road, extra, dots, key]) {
  const draw = (line, stroke, size, dash = '') =>
    line
      ? '<path d="' +
        line +
        '" fill="none" stroke="' +
        stroke +
        '" stroke-width="' +
        size +
        '" stroke-linejoin="round" stroke-linecap="round" stroke-dasharray="' +
        dash +
        '"/>'
      : ''
  return (
    '<figure><svg role="img" aria-label="' +
    key +
    '" viewBox="0 0 320 200"><rect width="320" height="200" fill="#78b9b8"/>' +
    '<path d="' +
    land +
    '" fill-rule="evenodd" fill="#b9cd95" stroke="#f7dc9a" stroke-width="4"/>' +
    draw(road, '#916943', 7) +
    draw(road, '#fff1c8', 4) +
    draw(extra, '#94452f', 4, '5 6') +
    dots
      .map(([x, y], i) =>
        i
          ? '<circle cx="' +
            x +
            '" cy="' +
            y +
            '" r="5" stroke="#fdf1cc" stroke-width="2" fill="#18473c"/>'
          : '<g transform="translate(' +
            x +
            ',' +
            y +
            ')" stroke="#fff3d4" stroke-width="2" fill="#b83e1e"><path d="M-10 -2L0 -11L10 -2V9H-10Z"/><path d="M0 9V1" stroke-width="4"/></g>',
      )
      .join('') +
    '</svg><figcaption><b>' +
    key +
    '</b><br>Red roof · café &nbsp; / &nbsp; Dots · landmarks' +
    (extra ? '<br>Dashes · alternate routes' : '') +
    '</figcaption></figure>'
  )
}

for (const { id, name, score, votes: ranks, desc } of maps) {
  const details = document.createElement('details')
  details.id = 'candidate-' + id
  const summary =
    '<summary class="line"><span class="title"><small>' +
    id +
    '</small>' +
    name +
    '</span>' +
    ranks.map((r) => '<span class="' + (r <= 3 ? 'placed' : '') + '">' + r + '</span>').join('') +
    '<span class="points">' +
    score +
    '</span><i aria-hidden="true"></i></summary>'
  const pitch =
    '<div class="pitch">' +
    sketch(plans[id]) +
    '<div>' +
    desc.map((p) => '<p>' + p + '</p>').join('') +
    (tours[id] ? '<a href="#' + id + '">See the illustrated walk →</a>' : '') +
    '</div></div>'
  const reviews =
    '<div class="reviews">' +
    votes
      .map(
        ({ role, notes }, i) =>
          '<article><h3>' +
          role +
          ' &nbsp;<b>#' +
          ranks[i] +
          '</b></h3><p>' +
          notes[ranks[i] - 1] +
          '</p></article>',
      )
      .join('') +
    '</div>'
  details.innerHTML = summary + pitch + reviews
  find('#rows').append(details)
}

function render() {
  const key = location.hash.slice(1)
  const review = key.startsWith('review-')
    ? document.getElementById('candidate-' + key.slice(7))
    : null
  const table = key === 'ballots' || !!review
  find('#finalists').hidden = table
  find('#ballots').hidden = !table
  const links = document.querySelectorAll('nav a')
  links[0].toggleAttribute('aria-current', !table)
  links[1].toggleAttribute('aria-current', table)
  if (!table) {
    openPainting(
      Math.max(
        0,
        finalists.findIndex((m) => m.id === key),
      ),
    )
    links[0].href = '#' + selected
  }
  if (review) {
    review.open = true
    review.scrollIntoView()
    review.querySelector('summary').focus({ preventScroll: true })
  } else window.scrollTo(0, 0)
}
toggle.onclick = () => {
  pins.hidden = !pins.hidden
  toggle.setAttribute('aria-pressed', !pins.hidden)
  toggle.textContent = pins.hidden ? 'Show stops' : 'Hide stops'
}
find('#prev').onclick = () => showStop(at - 1)
find('#next').onclick = () => showStop(at + 1)
find('#expand').onclick = () => {
  const image = dialog.querySelector('img')
  image.src = art.src
  image.alt = art.alt
  dialog.showModal()
}
dialog.onclick = (e) => {
  if (e.target === dialog) dialog.close()
}
window.addEventListener('hashchange', render)
render()
