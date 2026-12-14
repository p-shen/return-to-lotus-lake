import { useSettings, setPreference } from '../game/settings'
export function Preferences() {
  const settings = useSettings()
  return (
    <fieldset className="preferences">
      <legend>Sound & play</legend>
      {(['music', 'ambience'] as const).map((key) => (
        <label key={key}>
          {key === 'music' ? 'Music' : 'Ambience'}
          <input
            type="range"
            min="0"
            max="100"
            value={settings[key]}
            onChange={(e) => setPreference({ [key]: Number(e.target.value) })}
          />
          <span>{settings[key] ? settings[key] + '%' : 'Off'}</span>
        </label>
      ))}
      <div className="row choices">
        <label>
          Day length
          <select
            value={settings.pace}
            onChange={(e) => setPreference({ pace: e.target.value === '1' ? 1 : 0.5 })}
          >
            <option value="1">24 minutes</option>
            <option value="0.5">48 minutes</option>
          </select>
        </label>
        <label>
          <input
            type="checkbox"
            checked={settings.reduced}
            onChange={(e) => setPreference({ reduced: e.target.checked })}
          />
          Reduced motion
        </label>
      </div>
    </fieldset>
  )
}
