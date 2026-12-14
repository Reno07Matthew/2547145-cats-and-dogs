const buttons = [...document.querySelectorAll('button[data-team]')]
const message = document.querySelector('#message')
let saving = false
async function refresh(team) {
  if (saving) return
  saving = true
  buttons.forEach(button => button.disabled = true)
  try {
    const response = await fetch(team ? '/api/vote/' + team : '/api/poll', {method: team ? 'POST' : 'GET'})
    if (!response.ok) throw Error('Poll unavailable')
    const poll = await response.json()
    const total = poll.cats + poll.dogs
    for (const button of buttons) {
      const key = button.dataset.team
      const selected = key === poll.choice
      button.setAttribute('aria-pressed', selected)
      button.textContent = selected ? 'Selected ✓' : 'Vote ' + key.slice(0,-1) + ' ↗'
      document.getElementById(key).textContent = (key === 'cats' ? 'Cats' : 'Dogs') + ' · ' + poll[key]
    }
    document.querySelector('#total').textContent = total + (total === 1 ? ' ballot cast' : ' ballots cast')
    const bar = document.querySelector('#bar')
    bar.style.width = (total ? 100 * poll.cats / total : 0) + '%'
    bar.toggleAttribute('data-empty', !total)
    message.textContent = poll.choice ? 'Your vote is in. You can switch teams anytime.' : 'Choose a team to add your ballot.'
  } catch {
    message.textContent = 'Couldn’t reach the poll. Please try again.'
  } finally {
    saving = false
    buttons.forEach(button => button.disabled = false)
  }
}
buttons.forEach(button => button.onclick = () => refresh(button.dataset.team))
refresh()
setInterval(() => { if (!document.hidden) refresh() }, 10000)
