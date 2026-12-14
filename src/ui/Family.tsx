import { TableNotes } from './Table'
import { GrowingNotes } from './GrowingUp'
import { act, panel } from '../game/session'
import { time, familyTable } from '../content'
import { availableScenes, breakfastLine, supperTime } from '../sim/story'
import type { World } from '../sim/model'
import { Icon } from './Icons'

export function invitation(w: World) {
  return availableScenes(w, 'grandma').includes('supper')
}

export function Invitation({ w }: { w: World }) {
  const { lotus, meal } = w.story
  if (meal) return null
  if (!invitation(w))
    return (
      <p className="notice">
        {!lotus
          ? 'Grandma set aside a bowl of fresh lotus seeds. Visit her at the bench by the lake.'
          : !w.helper.hired
            ? w.successful >= 2
              ? 'Someone at the counter has offered to help. Stop by after service.'
              : 'A neighbor is watching the counter. Finish two services with a sale to meet them.'
            : 'Grandma wants to go for a walk together. Let your assistant make a sale while you visit the lake, garden or cart.'}
      </p>
    )
  const skip = w.tick < supperTime
  return (
    <div className="notice invite">
      <h3>A place at the table</h3>
      <p>“There’s room for one more at the hotpot. Come tonight or another evening.”</p>
      {w.service ? (
        <p>Finish service first. Your place is saved.</p>
      ) : (
        <>
          {w.preorder?.day === w.day && <p>Joining now will miss this morning’s pickup.</p>}
          <button onClick={() => act({ type: 'supper' })}>
            Join supper {skip && '· advance to ' + time(supperTime)}
          </button>
        </>
      )}
    </div>
  )
}

export function FamilyNotes({ w }: { w: World }) {
  const { lotus, meal } = w.story
  return (
    <details className="line">
      <summary>Family notebook</summary>
      <p>Grandma gave me her apron. Now she can walk with her friends in the mornings.</p>
      <p>
        <b>Tuanzi</b> · {familyTable.tuanzi} Steam them or pan-fry them.
      </p>
      {w.town && (
        <p>
          <b>Rice noodles</b> · {familyTable.noodles}
        </p>
      )}
      {w.household.usual > 0 && (
        <p>
          <b>The household basket</b> · Two tuanzi for home
          {w.household.visited ? ', three when a guest stays.' : '. Sometimes a tea for the walk.'}
        </p>
      )}
      {lotus && (
        <p>
          <b>By the lake · Day {lotus.day}</b>
          <br />
          {lotus.choice === 'quiet'
            ? 'We sat with a bowl of fresh lotus seeds and watched a boat drift past.'
            : 'We shared fresh lotus seeds. Grandma told me about the long way home.'}
        </p>
      )}
      {w.awayReceipt && (
        <p>
          <b>
            Our first {w.awayReceipt.tick < 360 * 30 ? 'morning' : 'afternoon'} away · Day{' '}
            {w.awayReceipt.day}
          </b>
          <br />
          {time(w.awayReceipt.tick)} · Assistant · {w.awayReceipt.detail} · +{w.awayReceipt.delta}{' '}
          coins
        </p>
      )}
      {meal && (
        <p>
          <b>Supper with Grandma · Day {meal.day}</b>
          <br />
          Grass carp and seasonal vegetables filled the hotpot.
          <br />
          {breakfastLine(w)}
        </p>
      )}
      <GrowingNotes w={w} />
      <TableNotes w={w} />
    </details>
  )
}

export function ByTheLake({ w }: { w: World }) {
  const lotus = w.story.lotus
  return (
    <>
      <p className="kicker">
        <Icon name="lotus" /> Grandma · Lakeside bench
      </p>
      {!lotus ? (
        <>
          <p>
            “Look at all these fresh lotus seeds. I’ve been eating them since I sat down and the
            bowl’s still full. Here, take a handful.”
          </p>
          <button onClick={() => act({ type: 'lotus', choice: 'quiet' })}>
            Sit quietly together
          </button>
          <button className="soft" onClick={() => act({ type: 'lotus', choice: 'talk' })}>
            Ask about her walk
          </button>
        </>
      ) : (
        <>
          <p>
            {w.panel === 'seeds'
              ? lotus.choice === 'quiet'
                ? 'You sit shoulder to shoulder until a boat slips past the willows. Without looking, Grandma tips the last few seeds into your palm.'
                : '“My friends took the long way round. I almost ran back to see to the steamer. Then I remembered who had my apron.”'
              : w.story.meal
                ? '“Next time, bring two bowls. I’ve picked enough for the whole table.”'
                : invitation(w)
                  ? '“There’s hotpot at home. We’ll squeeze in one more stool whenever you’re ready.”'
                  : w.shift
                    ? '“Listen. Someone else is minding the kettle. Stay here a little longer.”'
                    : '“I thought I’d miss the rush. Now I get to hear how everyone’s morning went.”'}
          </p>
          <button onClick={() => panel('')}>
            Back to the lake <Icon name="arrow" />
          </button>
        </>
      )}
    </>
  )
}

export function Supper({ w }: { w: World }) {
  const quiet = w.story.lotus?.choice === 'quiet'
  return (
    <>
      <p className="kicker">
        <Icon name="lotus" /> Family supper · Day {w.day}
      </p>
      {w.panel === 'supper' && (
        <>
          <p>
            Grass carp and seasonal vegetables fill the hotpot. Every stool is taken. Then the whole
            table shuffles sideways. Grandma pats the little gap beside her.
          </p>
          <button onClick={() => act({ type: 'stool' })}>Pull up a stool</button>
        </>
      )}
      {w.panel === 'stool' && (
        <>
          <p>“Who opened up this morning?” Grandma asks, reaching for a bowl.</p>
          <p>{breakfastLine(w)}</p>
          <button onClick={() => act({ type: 'pass' })}>Pass the bowl</button>
        </>
      )}
      {w.panel === 'meal' && (
        <>
          <p>
            {quiet
              ? '“I liked that quiet spell by the water,” she says. “Listen to this lot. We may need another one tomorrow.”'
              : '“Tomorrow we’ll take the long way back together,” she says. “They know how to open without us now.”'}
          </p>
          <button onClick={() => act({ type: 'linger' })}>Linger over supper</button>
          <button className="soft" onClick={() => panel('')}>
            Return to the courtyard
          </button>
        </>
      )}
      {w.panel === 'linger' && (
        <>
          <p>
            Someone reaches across you for the last bowl. You stay until the lanterns come on all
            along the lake.
          </p>
          <p className="note">
            A seat at the table · Chapter complete. Keep playing at your own pace.
          </p>
          <button onClick={() => act({ type: 'rest' })}>Rest until morning</button>
          <button className="soft" onClick={() => panel('')}>
            Stay up
          </button>
        </>
      )}
    </>
  )
}
