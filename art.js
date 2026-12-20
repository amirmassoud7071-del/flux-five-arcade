function art(i){
const c=C[i],deep=['#386826','#aa255e','#4426ab','#dc5a19','#0950a7'][i],id='m'+i
const horns=[
'<path d="M69 114L24 57L61 65L50 25L110 87M171 114L216 57L179 65L190 25L130 87"/><path d="M96 72L128 18L126 44L148 40L115 85Z" fill="#fff994"/>',
'<path d="M38 129C18 3 222 3 202 129" fill="none" stroke-width="15"/><rect x="24" y="99" width="38" height="61" rx="17"/><rect x="178" y="99" width="38" height="61" rx="17"/><path fill="white" d="M103 65L116 35L130 52L149 30L145 74Z"/>',
'<path d="M46 122L33 29L106 82M194 122L207 29L134 82"/><path d="M58 92L49 56L85 87M182 92L191 56L155 87" fill="#ff91cb"/><path d="M120 29L144 65L120 94L96 65Z" fill="white"/>',
'<path d="M87 80L69 24L110 44L145 12L143 54L191 63L146 98Z" fill="#fff299"/><path fill="#ff7e3d" d="M55 118L9 99L31 147L65 156M185 118L231 99L209 147L175 156"/>',
'<path d="M73 86L51 43M165 89L189 39" stroke-width="9"/><circle cx="51" cy="40" r="13"/><circle cx="189" cy="40" r="13"/><rect x="91" y="31" width="58" height="56" rx="12" fill="white"/><path d="M108 70L120 44L132 70M113 62H127" fill="none"/>'][i]
return `<svg viewBox="0 0 240 230" aria-hidden="true"><defs><linearGradient id="${id}" x2=".3" y2="1"><stop stop-color="white"/><stop offset=".29" stop-color="${c}"/><stop offset=".8" stop-color="${c}"/><stop offset="1" stop-color="${deep}"/></linearGradient></defs>
<g fill="none" stroke="${c}" opacity=".45"><circle cx="120" cy="115" r="95"/><circle cx="120" cy="115" r="104" stroke-dasharray="2 9" stroke-width="4"/><ellipse cx="120" cy="115" rx="125" ry="54" transform="rotate(-32 120 115)"/></g>
<g fill="url(#${id})" stroke="#0b1024" stroke-width="6" stroke-linejoin="round" stroke-linecap="round" transform="rotate(${[-9,8,0,-13,7][i]} 120 120)">
<path d="M80 207L91 163H149L160 207L120 221Z"/><path fill="#151c34" d="M91 187L120 199L149 187L143 205L120 215L97 205Z"/>
${horns}<rect x="44" y="65" width="152" height="123" rx="${[38,62,46,61,28][i]}"/>
<path d="M73 92Q89 76 116 79" stroke="white" fill="none" opacity=".85"/>
<rect x="56" y="99" width="128" height="69" rx="33" fill="#11162c"/><path fill="#29314c" stroke="none" d="M65 132Q66 107 91 107H155Q173 108 176 124L116 114Z"/>
<g stroke="${c}" stroke-width="10" fill="none"><path d="${['M82 122L102 130L83 137M139 130L159 122L158 138','M81 137Q92 115 103 137M137 137Q148 115 159 137','M80 124L101 133L88 137M160 124L139 133L152 137','M94 124V138M148 124V138','M82 132H101M146 123V139'][i]}"/></g>
<path d="M112 146Q120 154 128 146" stroke="white" stroke-width="4" fill="none"/>
<g fill="url(#${id})"><rect x="36" y="169" width="49" height="40" rx="17" transform="rotate(-18 60 185)"/><rect x="155" y="169" width="49" height="40" rx="17" transform="rotate(18 180 185)"/></g></g>
<path fill="white" d="M23 148l4 11 10 4-10 4-4 11-4-11-10-4 10-4ZM219 62l3 8 8 3-8 3-3 8-3-8-8-3 8-3Z"/></svg>`}
