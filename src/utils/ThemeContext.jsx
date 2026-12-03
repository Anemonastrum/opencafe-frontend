import { createContext, useContext, useState, useLayoutEffect } from 'react';
import { THEME_PRESETS, getThemeVariables } from './themePresets';

const presetKey='opencafe-theme-preset';
const ThemeContext = createContext({
  currentTheme: 'light',
  changeCurrentTheme: () => {},
  currentPreset: 'default',
  changeCurrentPreset: () => {},
  presetStorageError: false,
});

export default function ThemeProvider({children}) {
  const [theme,setTheme]=useState(()=>{try{return localStorage.getItem('theme')==='dark'?'dark':'light';}catch{return 'light';}});
  const [preset,setPreset]=useState(()=>{
    try{const id=localStorage.getItem(presetKey);return {id:THEME_PRESETS.some(preset=>preset.id===id)?id:'default',error:false};}
    catch{return {id:'default',error:true};}
  });
  const changeCurrentTheme = newTheme => {
    setTheme(newTheme);
    try{localStorage.setItem('theme',newTheme);}catch{/* Keep mode usable when browser storage is blocked. */}
  };
  const changeCurrentPreset = id => {
    if(!THEME_PRESETS.some(preset=>preset.id===id))return;
    let error=false;
    try{localStorage.setItem(presetKey,id);}catch{error=true;}
    setPreset({id,error});
  };

  useLayoutEffect(()=>{
    const variables=getThemeVariables(preset.id,theme),style=document.documentElement.style;
    document.documentElement.dataset.themePreset=preset.id;
    for(const [name,value] of Object.entries(variables))style.setProperty(name,value);
    return ()=>{for(const name of Object.keys(variables))style.removeProperty(name);delete document.documentElement.dataset.themePreset;};
  },[preset.id,theme]);

  useLayoutEffect(() => {
    document.documentElement.classList.add('**:transition-none!');
    if (theme === 'light') {
      document.documentElement.classList.remove('dark');
      document.documentElement.style.colorScheme = 'light';
    } else {
      document.documentElement.classList.add('dark');
      document.documentElement.style.colorScheme = 'dark';
    }
    const transitionTimeout = setTimeout(() => {
      document.documentElement.classList.remove('**:transition-none!');
    }, 1);
    return () => clearTimeout(transitionTimeout);
  }, [theme]);

  return <ThemeContext.Provider value={{currentTheme:theme,changeCurrentTheme,currentPreset:preset.id,changeCurrentPreset,presetStorageError:preset.error}}>{children}</ThemeContext.Provider>;
}

export const useThemeProvider = () => useContext(ThemeContext);
