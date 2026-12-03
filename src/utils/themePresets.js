export const THEME_PRESETS = [
  {id:'default',name:'Default (Blue)',dark:'#89b4fa',light:'#1e66f5'},
  {id:'red',name:'Red',dark:'#f38ba8',light:'#d20f39'},
  {id:'green',name:'Green',dark:'#a6e3a1',light:'#40a02b'},
  {id:'yellow',name:'Yellow',dark:'#f9e2af',light:'#df8e1d'},
  {id:'pink',name:'Pink',dark:'#f5c2e7',light:'#ea76cb'},
  {id:'sapphire',name:'Sapphire',dark:'#74c7ec',light:'#209fb5'},
];

const channels = hex => hex.slice(1).match(/../g).map(value=>parseInt(value,16));
const mix = (from,to,amount) => '#'+channels(from).map((value,i)=>Math.round(value+(channels(to)[i]-value)*amount).toString(16).padStart(2,'0')).join('');
const luminance = hex => channels(hex).map(value=>value/255).map(value=>value<=.04045?value/12.92:((value+.055)/1.055)**2.4).reduce((sum,value,i)=>sum+value*[.2126,.7152,.0722][i],0);

export function getThemeVariables(id,theme='light') {
  const preset=THEME_PRESETS.find(preset=>preset.id===id);
  if(!preset)return {};
  const color=preset[theme==='dark'?'dark':'light'];
  let action=mix(color,'#000000',.12);
  // This shade needs 4.5:1 for white button text and links on light page backgrounds.
  for(let amount=.16;(luminance('#eff1f5')+.05)/(luminance(action)+.05)<4.5;amount+=.04)action=mix(color,'#000000',amount);
  const shades={50:mix(color,'#ffffff',.94),100:mix(color,'#ffffff',.8),200:mix(color,'#ffffff',.6),300:mix(color,'#ffffff',.35),400:mix(color,'#ffffff',.16),500:color,600:action,700:mix(action,'#000000',.15),800:mix(action,'#000000',.3),900:mix(action,'#000000',.55),950:mix(action,'#000000',.75)};
  return Object.fromEntries(Object.entries(shades).map(([shade,value])=>['--color-primary-'+shade,value]));
}
