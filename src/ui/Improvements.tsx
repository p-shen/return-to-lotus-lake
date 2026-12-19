import { useState } from 'react'
import { countLabel, lastCrossing, minute, night, time, cookEnd } from '../content'
import { act, followGuide, panel } from '../game/session'
import { calendar, gatherings } from '../sim/calendar'
import { cookFee } from '../sim/cook'
import { boatEnd, boatSite, marketHosts, marketPlaces } from '../sim/map'
import {
  built,
  cargo,
  duration,
  fittingMinutes,
  projectKeys,
  projectProblem,
  projects,
  shopIds,
  visitProblem,
  workFor,
  type Project,
  type Shop,
} from '../sim/marketLane'
import { spendable } from '../sim/purchase'
import type { World } from '../sim/model'
import { Icon } from './Icons'
import { Dish } from './Dish'

const sign = (id: Shop) => marketPlaces.find((p) => p.id === id)!.name
const host = (id: Shop | 'quay') => marketHosts.find((h) => h.id === id)!
const seasonColours = {
  summer: 'Lotus red',
  autumn: 'Persimmon',
  winter: 'Winter berry',
  spring: 'Peach blossom',
}

function Face({ id }: { id: Shop | 'quay' }) {
  return (
    <span
      className="maker-face"
      aria-hidden="true"
      style={{ backgroundPositionX: (host(id).frame * 100) / 3 + '%' }}
    />
  )
}

export function Improvements({ w }: { w: World }) {
  return (
    <>
      <p className="kicker">
        <Icon name="shop" /> Improvements · Market lane
      </p>
      <h2>Who makes what?</h2>
      <p>
        {countLabel(spendable(w), 'coin')} available. Meet a neighbor once, then fit something
        together or leave the key for tomorrow. Each trip takes three minutes plus the walk.
      </p>
      {shopIds.map((id) => (
        <section className="maker-list" key={id}>
          <Face id={id} />
          <div>
            <h3>{sign(id)}</h3>
            {projectKeys
              .filter((key) => workFor[key] === id)
              .map((key) => (
                <div key={key} className="maker-price">
                  <span title={projects[key].benefit}>{projects[key].name}</span>
                  <b>
                    {built(w, key)
                      ? 'Installed'
                      : w.town!.lane.order === key
                        ? 'Tomorrow'
                        : projects[key].price + ' coins'}
                  </b>
                </div>
              ))}
            <button disabled={w.tick > lastCrossing} onClick={() => followGuide(id)}>
              <Icon name="map" />
              Visit {host(id).name}
            </button>
          </div>
        </section>
      ))}
      <button className="soft" onClick={() => panel('counter')}>
        Back to counter
      </button>
    </>
  )
}

const bench: Record<Project, string> = {
  canopy:
    '“Sit here. See that drip? If we stop the canvas at the table edge, it goes straight down the back of your neck.”',
  pantry:
    '“Let’s cut two more runners. Leave a finger’s width above the buns. They come out taller some days.”',
  shelf: '“Hold a tray with both hands. Now reach. There. That’s where your shelf belongs.”',
  irrigation:
    '“A long bamboo run and a little fall. Let’s pour from this end and see which bed drinks last.”',
  glasshouse:
    '“See how the glass fogs when I breathe on it? We’ll hinge these two panes so the beans can breathe too.”',
  secondOven:
    '“I ruined a good tray reaching past a hot one. Put the second door on the other side. Here, try it with my mitts.”',
  roaster:
    '“Let’s put the drum by the window. The first time I roasted in here, every shirt upstairs smelled of coffee.”',
  press:
    '“Try pulling the lever from your side. Good. Now I can set down a cup without you catching my wrist.”',
}

function Projects({ w, id }: { w: World; id: Shop }) {
  const [selected, select] = useState<Project | null>(null)
  const lane = w.town!.lane
  const maker = host(id).name
  const late = w.tick + fittingMinutes * minute > night
  const keys = projectKeys.filter((k) => workFor[k] === id)
  return (
    <section className="work-orders">
      <p className="kicker">
        <Icon name="shop" /> With {maker} · {countLabel(spendable(w), 'coin')} available
      </p>
      {!lane.visits[id] && (
        <p className="note">
          Share a few minutes with {maker} above. You can ask about the work any day after that.
        </p>
      )}
      {keys.map((key) => {
        const { name, price, benefit } = projects[key]
        const problem = projectProblem(w, key)
        if (built(w, key) || lane.order === key)
          return (
            <p className="maker-price" key={key}>
              <b>{name}</b> {problem}
            </p>
          )
        return (
          <div key={key} className="line">
            <div className="maker-price">
              <h3>{name}</h3>
              <b>{price} coins</b>
            </div>
            <p>{benefit}</p>
            {!lane.visits[id] ? null : problem ? (
              <small>{problem}</small>
            ) : selected !== key ? (
              <button className="soft" onClick={() => select(key)}>
                Ask about the {name.toLowerCase()}
              </button>
            ) : (
              <div className="notice">
                <p>{bench[key]}</p>
                <p>
                  Pay {price} now · {spendable(w) - price} coins left
                </p>
                <div className="actions">
                  <button
                    disabled={late}
                    onClick={() => {
                      act({ type: 'install', key, when: 'together' })
                      select(null)
                    }}
                  >
                    Fit together · {fittingMinutes} min
                  </button>
                  <button
                    className="soft"
                    disabled={!!lane.order}
                    onClick={() => {
                      act({ type: 'install', key, when: 'tomorrow' })
                      select(null)
                    }}
                  >
                    Leave the key · ready tomorrow
                  </button>
                </div>
                {lane.order && (
                  <small>The key is with {host(workFor[lane.order]).name} until morning.</small>
                )}
                {late && <small>Too late to fit it together tonight.</small>}
              </div>
            )}
          </div>
        )
      })}
    </section>
  )
}

function conversation(w: World, id: Shop) {
  const last = w.town!.lane.visits[id]
  const { season } = calendar(w)
  switch (id) {
    case 'joinery':
      return {
        heading: 'Hold the string',
        ask: !last
          ? '“Stand by the door. A bit higher. Can a tall fellow get his hat through there?” He ducks under his own measuring stick. “Good. Which paper shall we hang?”'
          : last.choice === 1
            ? '“Bo saw your blue lanterns from the bend. Says he could find our steps in a fog. Same again?”'
            : '“The schoolchildren drew our street yesterday. Seventeen lanterns. I only hung six.”',
        labels: [seasonColours[season] + ' lanterns', 'River blue lanterns'],
        reply: [
          'You hold the cord while he knots the first lantern. He lets go. The whole row bows to you.',
          'You both step out to see the blue against the tiles. From downriver, a straw hat waves.',
        ],
        effect:
          'Your colors hang in all three neighborhoods. On gathering days the whole street lights up.',
      }
    case 'noodleHouse':
      return {
        heading: 'Two stools, one burner',
        ask: !last
          ? 'Lan sets out flat rice noodles, stewed beef and clear, mild broth. “Our morning cook wants to teach a breakfast class. Show me how you’d start it. We’ve got one burner and two tuanzi left.”'
          : last.choice === 0
            ? '“Last time you lifted the lid, my glasses steamed up. Today you read the orders.”'
            : '“Listen. The fellow upstairs taps his foot when the pan starts singing. Let’s see if he’s home.”',
        labels: ['Share the steamed tuanzi', 'Crisp the bottoms in the pan'],
        reply: [
          'You tilt the lid away from Lan. Two children at the window try to catch the steam in their sleeves.',
          'A spoon taps the ceiling above you. Lan taps twice on the pan. The answering rhythm goes on until the broth is gone.',
        ],
        effect: 'Lan shares her staff meal. The ingredients are hers.',
      }
    case 'roastery':
      return {
        heading: 'The cup by the window',
        ask: !last
          ? '“My father started every morning with tea. I roast coffee for a living and I still reach for his tin.” Qiao pours two small cups. “Which one would you take on the boat?”'
          : last.choice === 0
            ? '“I rinsed Dad’s tin. The lid still smells of jasmine. Try the cup by the window first.”'
            : '“The beans popped just as the ferry sounded. I lost count.” Qiao grins. “Tell me how I did.”',
        labels: ['Sip the tea', 'Try the dark roast'],
        reply: [
          'A leaf uncurls in the bottom of your cup. Qiao turns hers around so you can see the matching stem.',
          'The coffee tastes like the crisp corner of a bun. Qiao writes that on a scrap of sackcloth and pins it above the drum.',
        ],
        effect: 'Qiao tells Bo which drink to keep aboard for you.',
      }
  }
}

export function ShopReply({ w, id }: { w: World; id: Shop }) {
  const last = w.town?.lane.visits[id]
  if (last?.day !== w.day) return null
  const chat = conversation(w, id)
  return (
    <>
      <p>{chat.reply[last.choice]}</p>
      <p className="note">{chat.effect} You can do this again tomorrow.</p>
    </>
  )
}

export function Shopfront({ w, id }: { w: World; id: Shop }) {
  const t = w.town!,
    last = t.lane.visits[id]
  const today = last?.day === w.day
  const chat = conversation(w, id)
  const problem = visitProblem(w, id)
  const title = sign(id)
  return (
    <>
      <p className="kicker">
        Market lane · {time(w.tick)} · {host(id).name}
      </p>
      <h2>{title}</h2>
      <section className={'shop-scene ' + id}>
        <Face id={id} />
      </section>
      <h3>{chat.heading}</h3>
      <div aria-live="polite">
        {today ? (
          <ShopReply w={w} id={id} />
        ) : (
          <>
            <p>{chat.ask}</p>
            <p className="note">
              {chat.effect} · {duration[id]} min · Free
            </p>
            <div className="actions">
              {([0, 1] as const).map((choice) => (
                <button
                  key={choice}
                  className={choice ? 'soft' : ''}
                  disabled={!!problem}
                  onClick={() => act({ type: 'sitDown', shop: id, choice })}
                >
                  {id === 'joinery' ? (
                    <span className={'lamp-swatch lamp-' + choice} />
                  ) : (
                    <Dish method={id === 'noodleHouse' ? 'tuanzi' : choice ? 'coffee' : 'tea'} />
                  )}
                  {chat.labels[choice]}
                </button>
              ))}
            </div>
            {problem && <p>{problem}</p>}
          </>
        )}
      </div>
      {id === 'noodleHouse' && last && !t.cook.hired && (
        <div className="notice">
          <h3>A note from the morning cook</h3>
          <p>
            “Lan showed me your {last.choice ? 'pan-fried' : 'steamed'} tuanzi. May I teach them in
            my class? I’d like to take a batch on mornings you need an extra pair of hands.”
          </p>
          <p>06:00–14:00 · {cookFee} coins per batch · Pay only for work ordered</p>
          {w.service || w.tick >= cookEnd ? (
            <small>Reply between services before 14:00.</small>
          ) : (
            <button onClick={() => act({ type: 'introduction' })}>Invite the cook to join</button>
          )}
        </div>
      )}
      <Projects w={w} id={id} />
      {id !== 'noodleHouse' && <button onClick={() => panel('')}>Walk on</button>}
    </>
  )
}

export function Merchant({ w }: { w: World }) {
  const lane = w.town!.lane
  const here = w.panel === boatSite(w)
  if (!here || w.tick >= boatEnd) {
    if (w.panel !== 'quay') return null
    return (
      <>
        <h2>Market steps</h2>
        <p>
          {w.tick >= boatEnd
            ? 'Bo has gone upriver. Tomorrow before 17:00, look for him at ' +
              (here ? 'the canal landing.' : 'these steps.')
            : 'Bo is at the boat landing on Canal lane until 17:00. Tomorrow he ties up here.'}
        </p>
        {w.tick < boatEnd && (
          <button onClick={() => followGuide('landing')}>Walk to the boat landing</button>
        )}
      </>
    )
  }
  const bought = lane.merchant?.day === w.day
  const { season } = calendar(w)
  const next = w.panel === 'quay' ? 'the boat landing' : 'the market steps'
  return (
    <section className="boat-merchant">
      <p className="kicker">Traveling merchant · Until 17:00</p>
      <div className="person-row">
        <Face id="quay" />
        <div>
          <h2>Bo’s little boat</h2>
          <p>
            {bought
              ? '“Tomorrow I tie up at ' + next + '. Wave if I go past.”'
              : lane.visits.roastery
                ? '“Qiao told me about your cup. Look under the cloth. I’ve saved one for you.”'
                : lane.merchant?.choice === 0
                  ? '“You took the first pick last time. Want to see what came in today?”'
                  : '“Go on, pick a parcel. One for each house. My boat sits low enough as it is.”'}
          </p>
        </div>
      </div>
      <div className="notice">
        {lane.call?.day === w.day ? (
          <p>
            {lane.call.choice === 0
              ? 'Knock, knock. Bo taps the hull twice in answer. “There. I’ll know it’s you even in a fog.”'
              : 'A duck calls. Bo takes the reed out of his mouth and looks up. Three more ducks have arrived.'}
          </p>
        ) : (
          <>
            <p>
              {!lane.call
                ? '“Half the town waves at me. Come up with a call of your own and I’ll always answer.”'
                : lane.call.choice === 0
                  ? 'Two knocks from the boat. “I knew that footstep.”'
                  : 'A quack from under the straw hat. “You brought the whole flock last time.”'}
            </p>
            <button className="soft" onClick={() => act({ type: 'signal', choice: 0 })}>
              Tap the wood twice
            </button>
            <button className="soft" onClick={() => act({ type: 'signal', choice: 1 })}>
              Call like a duck
            </button>
          </>
        )}
      </div>
      {bought ? (
        <p role="status">
          {
            w.ledger
              .filter((e) => e.day === w.day && e.kind === 'purchase' && e.playerZone === w.panel)
              .at(-1)?.detail
          }{' '}
          · Sent to your kitchen
        </p>
      ) : (
        <>
          <p>{countLabel(spendable(w), 'coin')} available · One parcel today</p>
          {cargo(w).map(({ name, price, have }, i) => (
            <div className="line maker-price" key={name}>
              <div>
                <h3>{name}</h3>
                <small>
                  {i ? 'From upriver' : season + ' harvest'} · {have}{' '}
                  {i ? 'in stock' : 'purchased portions left'}
                </small>
              </div>
              <button
                disabled={price > spendable(w)}
                onClick={() => act({ type: 'boatOrder', choice: i === 0 ? 0 : 1 })}
              >
                Buy {name.toLowerCase()} · {price}
              </button>
            </div>
          ))}
        </>
      )}
      <small>
        {gatherings[season]} · {season} days 7 and 8 at the stone bridge
      </small>
    </section>
  )
}
