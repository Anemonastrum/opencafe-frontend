import {useLanguage} from '../context/LanguageContext';
import {Card} from './AdminUI';
import {useThemeProvider} from '../utils/ThemeContext';
import {THEME_PRESETS} from '../utils/themePresets';

export default function ThemeSettings(){const {t}=useLanguage();
  const {currentTheme,currentPreset,changeCurrentPreset,presetStorageError}=useThemeProvider();
  return <Card title={t("Theme settings")}>
    <fieldset><legend className="sr-only">{t("Color preset")}</legend>
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {THEME_PRESETS.map(preset=><label key={preset.id} className="flex items-center gap-3 rounded-xl border border-gray-200 dark:border-gray-700 p-3 cursor-pointer has-checked:border-primary-600 dark:has-checked:border-primary-300 has-checked:ring-1 has-checked:ring-primary-600 dark:has-checked:ring-primary-300">
          <input className="form-radio shrink-0" type="radio" name="theme-preset" value={preset.id} checked={currentPreset===preset.id} onChange={()=>changeCurrentPreset(preset.id)}/>
          <span aria-hidden="true" className="size-8 shrink-0 rounded-full border border-black/10" style={{backgroundColor:preset[currentTheme]}}/>
          <span className="font-medium text-gray-800 dark:text-gray-100">{t(preset.name)}</span>
        </label>)}
      </div>
    </fieldset>
    {presetStorageError&&<p role="status" className="mt-4 text-sm text-yellow-700 dark:text-yellow-400">{t("Theme applied, but could not be saved in this browser.")}</p>}
  </Card>;
}
