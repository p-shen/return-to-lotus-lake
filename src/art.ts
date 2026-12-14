// Temporary vector scenery. Keep repeated details deterministic between visits.
const repeat=(n:number,paint:(i:number)=>string)=>Array.from({length:n},(_,i)=>paint(i)).join('')
export function courtyard(){
  let seed=123
  const r=(n:number)=>((seed=seed*16807%2147483647)/2147483647)*n
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1920" height="1080" viewBox="0 0 960 540">
  <defs>
    <linearGradient id="water" x2="0" y2="1"><stop stop-color="#bddad0"/><stop offset="1" stop-color="#529793"/></linearGradient>
    <linearGradient id="land" x2=".4" y2="1"><stop stop-color="#a2b574"/><stop offset="1" stop-color="#ced18b"/></linearGradient>
    <linearGradient id="roof" x2="0" y2="1"><stop stop-color="#728280"/><stop offset="1" stop-color="#344e54"/></linearGradient>
    <g id="tree"><path d="M-8 0l-5 -70 20 6 3 64" fill="#694d35"/>
      ${repeat(80,i=>`<ellipse cx="${r(94)-47}" cy="${-34-i*.86}" rx="27" ry="22" fill="${['#365f49','#508052','#779948','#95b450'][Math.floor(i/20)]}"/>`)}</g>
  </defs>
  <rect width="960" height="540" fill="url(#water)"/>
  <path fill="#88b6ae" d="M0 50Q110 0 240 48T520 37Q620 -20 750 50Q850 -5 960 20V68H0"/>
  ${repeat(160,()=>`<rect x="${r(960)}" y="${70+r(97)}" width="${5+r(50)}" height="2" fill="#def1d4" opacity=".5"/>`)}
  ${repeat(55,i=>`<g transform="translate(${r(960)} ${110+r(55)})"><ellipse rx="18" ry="6" fill="#4f8971"/><ellipse cy="-2" rx="16" ry="5" fill="#94b665"/>${i%4?'':'<path fill="#ffd2bd" d="M0 0Q-11 0 -10 -12L-3 -8 0 -18 4 -8 11 -12Q10 0 0 0"/>'}</g>`)}
  <rect y="165" width="960" height="375" fill="url(#land)"/>
  <path d="M0 166H960" stroke="#897c58" stroke-width="10"/>
  <path stroke="#ebcf98" stroke-width="100" fill="none" d="M299 252V338Q381 390 590 307L753 134M478 335V550"/>
  <path fill="#edcf99" d="M158 281H636V419H158z"/>
  ${repeat(1700,()=>`<ellipse cx="${r(960)}" cy="${177+r(370)}" rx="${r(5)}" ry="1.4" fill="${r(1)>.5?'#fff6cd':'#695834'}" opacity=".24"/>`)}
  ${repeat(9,i=>`<rect x="695" y="${84+i*10}" width="117" height="9" fill="#ba8759" stroke="#7b5341"/>`)}
  <use href="#tree" x="60" y="221"/><use href="#tree" x="909" y="198"/>
  <g fill="#9e633b" stroke="#684230" stroke-width="4">
  <rect x="535" y="174" width="106" height="41"/><path d="M535 193H641M535 204H641M541 215v7M635 215v7"/>
  <rect x="72" y="358" width="110" height="68"/><path d="M72 389H182M125 358V426"/>
  <rect x="690" y="270" width="180" height="116" fill="#965e43" stroke="#c38950" stroke-width="9"/>
  </g>
  ${repeat(12,i=>`<ellipse cx="${84+i%4*27}" cy="${360+Math.floor(i/4)*23}" rx="11" ry="12" fill="#edbb6e" stroke="#994936"/>`)}
  ${repeat(24,i=>`<g transform="translate(${704+i%8*21} ${295+Math.floor(i/8)*34})"><path d="M0 0L-10 -22 -2 -11 3 -30 4 -12 11 -20 2 0" fill="#366941"/><path stroke="#bcdb69" stroke-width="3" d="M1 0L-3 -20"/></g>`)}
  <rect x="119" y="158" width="348" height="135" rx="9" fill="#846243" opacity=".42"/>
  <rect x="125" y="132" width="330" height="150" fill="#7e422e"/>
  <rect x="141" y="160" width="298" height="86" fill="#422f2c"/>
  ${repeat(9,i=>`<rect x="${155+i*32}" y="171" width="23" height="44" fill="#eab76a" opacity=".6"/>`)}
  <path d="M110 175Q152 137 158 96H422Q430 137 470 175Z" fill="url(#roof)"/>
  ${repeat(32,i=>`<path d="M${159+i*8.4} 96L${113+i*11.4} 176" stroke="#243f48" opacity=".5" stroke-width="4"/>`)}
  <path d="M98 163 Q120 187 290 182T482 163M144 89 Q158 98 290 97T436 89" fill="none" stroke="#303e41" stroke-width="10"/>
  <path d="M122 241H458" stroke="#dda363" stroke-width="15"/>
  ${repeat(2,i=>`<g transform="translate(${153+i*275} 198)"><ellipse rx="14" ry="19" fill="#d64930"/><ellipse rx="6" ry="17" fill="#fc7944"/><path d="M0 18v13" stroke="#f5b743" stroke-width="4"/></g>`)}
  ${repeat(4,i=>`<g transform="translate(${208+i*41} 228)"><rect x="-18" y="-9" width="36" height="15" fill="#c7823d"/><ellipse cy="-9" rx="18" ry="7" fill="#f4ce89" stroke="#b57634"/></g>`)}
  ${repeat(14,i=>`<use href="#tree" x="${i<7?i*61:610+(i-7)*65}" y="${canopyY(i)}"/>`)}
  </svg>`
}
function canopyY(i:number){return 618+Math.sin(i*2)*16}
