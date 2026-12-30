/* 小凤  |  原创分层矢量角色，头饰与衣纹为形象设计。 */
window.FengPortrait=(()=>{
 const mirror=fn=>fn(1)+'<g transform="translate(220 0) scale(-1 1)">'+fn(-1)+'</g>'
 const beads=(x,y,n,col='#fcf1d0')=>Array.from({length:n},(_,i)=>'<circle cx="'+x+'" cy="'+(y+i*5.5)+'" r="2.4" fill="'+col+'" stroke="#796a69" stroke-width=".6"/>').join('')
 const star='<path d="M0 -9 Q1 -1 7 0 Q1 1 0 9 Q-1 1 -7 0 Q-1 -1 0 -9" fill="#fffbed"/>'
 const bloom='<g fill="url(#ffMetal)" stroke="#816057" stroke-width=".9">'+Array.from({length:6},(_,i)=>'<ellipse cy="-6" rx="3.7" ry="6.8" transform="rotate('+(i*60)+')"/>').join('')+'<circle r="4.3" fill="#c73228"/><circle cx="-1" cy="-1" r="1.5" fill="#ffb38b" stroke="none"/></g>'
 const eye=s=>`<path d="M53 119 Q65 111 80 114" stroke="#573035" stroke-width="3.5" stroke-linecap="round" fill="none"/>
 <g class="ff-eye">
 <ellipse cx="70" cy="141" rx="18" ry="21" fill="#fff6ef"/>
 <ellipse cx="71" cy="141" rx="15.8" ry="20" fill="url(#ffEye)" stroke="#351f2a" stroke-width="2.5"/>
 <ellipse cx="71" cy="139" rx="9" ry="14" fill="#231b2b"/>
 <path d="M60 152 Q71 162 82 150" fill="none" stroke="#ffcf77" stroke-width="2.6"/>
 <ellipse cx="${s===1?65:77}" cy="132" rx="5.6" ry="6.4" fill="#fff"/>
 <circle cx="${s===1?78:64}" cy="146" r="2.7" fill="#ffefdb"/>
 <path d="M88 136 C84 119 60 114 51 137 Q54 120 47 118 Q53 120 56 123 Q79 110 88 136" fill="#301b2b" stroke="#301b2b" stroke-width="2"/>
 </g>
 <ellipse cx="51" cy="158" rx="17" ry="10" fill="url(#ffCheek)"/>
 <path d="M43 158 l-2 4 M50 157 l-2 4 M57 156 l-2 4" stroke="#e97d6e" stroke-width="1.4" stroke-linecap="round"/>`
 const arm=`<g class="ff-hand">
 <path d="M72 214 Q53 194 43 198 L19 209 Q24 252 54 255 L73 244" fill="url(#ffCoat)" stroke="#241f32" stroke-width="3"/>
 <path d="M24 208 L47 200 L52 216 L30 225Z" fill="#ce422b" stroke="#fdd47d" stroke-width="2"/>
 <path d="M31 221 Q28 211 22 207 Q7 196 8 182 Q9 176 14 179 L18 186 L15 175 Q14 169 19 170 Q22 170 25 182 L23 170 Q24 163 29 167 L33 181 Q34 167 39 172 L40 193 Q45 183 49 188 C52 192 44 206 42 216 Z" fill="url(#ffSkin)" stroke="#763d38" stroke-width="2.4"/>
 <path d="M40 195 Q33 194 30 202" fill="none" stroke="#ce7058" stroke-width="1.5"/>
 <path d="M22 215 L43 207 L49 219 L27 228Z" fill="#e04433" stroke="#3b2637" stroke-width="2"/>
 <path d="M26 220 l17 -7" stroke="#ffd277" stroke-width="3"/>
 </g>`
 return `<svg xmlns="http://www.w3.org/2000/svg" class="feng-doll" aria-hidden="true" viewBox="0 0 220 270" style="fill:none;stroke:none;stroke-width:1">
 <defs>
 <linearGradient id="ffMetal" x1="0" x2=".7" y1="0" y2="1"><stop stop-color="#f8ffff"/><stop offset=".27" stop-color="#fff5d5"/><stop offset=".54" stop-color="#8e9ba8"/><stop offset=".85" stop-color="#ebf6f7"/><stop offset="1" stop-color="#bbb4ab"/></linearGradient>
 <radialGradient id="ffHair" cx=".35" cy=".2" r=".72"><stop stop-color="#53445a"/><stop offset=".48" stop-color="#30263e"/><stop offset="1" stop-color="#171529"/></radialGradient>
 <linearGradient id="ffCoat" x1="0" x2=".8" y1="0" y2="1"><stop stop-color="#294761"/><stop offset="1" stop-color="#0b172e"/></linearGradient>
 <linearGradient id="ffSkin" x1="0" x2="0" y1="0" y2="1"><stop stop-color="#ffbf8e"/><stop offset=".46" stop-color="#ffe4c1"/><stop offset=".81" stop-color="#ffdeb4"/><stop offset="1" stop-color="#efa17a"/></linearGradient>
 <radialGradient id="ffCheek"><stop stop-color="#fc7c78" stop-opacity=".85"/><stop offset="1" stop-color="#ff7570" stop-opacity="0"/></radialGradient>
 <linearGradient id="ffEye" x1="0" x2="0" y1="0" y2="1"><stop stop-color="#20192c"/><stop offset=".55" stop-color="#633439"/><stop offset="1" stop-color="#ee9445"/></linearGradient>
 </defs>
 <path d="M48 113 C4 200 27 253 76 251 L147 250 Q220 238 174 124" fill="url(#ffHair)" stroke="#181329" stroke-width="3"/>
 <path d="M50 262 L51 227 Q58 195 88 190 L132 190 Q168 198 180 234 L188 265 Q117 278 50 262Z" fill="url(#ffCoat)" stroke="#1b172d" stroke-width="3"/>
 <path d="M80 193 Q92 209 110 223 L143 197 L126 180 H93Z" fill="url(#ffSkin)"/>
 <path d="M70 196 L109 228 L147 196 L155 206 L124 230 L159 254 L154 264 L109 237 L65 207Z" fill="#cf382b" stroke="#f7b664" stroke-width="2.2"/>
 <path d="M75 199 L109 232 L147 202 M110 232 L156 259" stroke="#fff0c8" stroke-width="2" stroke-dasharray="3 4"/>
 <g transform="translate(111 228) scale(.8)">${bloom}</g>
 <path d="M135 226 l12 -6 L160 236 L147 240Z" fill="#ea6e46" stroke="#f4c283" stroke-width="2"/>
 <path d="M181 246 Q157 238 147 242 Q125 238 128 253 Q141 265 160 263Z" fill="#ffdab6" stroke="#703833" stroke-width="2.3"/>
 <path d="M171 229 Q195 246 189 260 Q181 270 152 264 L157 237Z" fill="url(#ffCoat)" stroke="#241b30" stroke-width="3"/>
 <path d="M163 238 L159 264" stroke="#e55942" stroke-width="7"/><path d="M163 238 L159 264" stroke="#f4c477" stroke-width="2"/>
 <g class="ff-head">
 <path d="M24 143 C2 56 63 31 107 30 C165 26 215 78 196 145 Q185 206 111 204 Q36 207 24 143Z" fill="url(#ffHair)" stroke="#201624" stroke-width="3"/>
 ${mirror(()=>'<ellipse cx="29" cy="149" rx="13" ry="16" fill="url(#ffSkin)" stroke="#673b38" stroke-width="2"/><ellipse cx="28" cy="150" rx="6" ry="9" fill="#e38870"/>')}
 <path d="M31 141 Q27 68 108 70 Q196 64 189 145 C185 219 35 218 31 141Z" fill="url(#ffSkin)" stroke="#512d34" stroke-width="2.6"/>
 ${mirror(eye)}
 <path d="M107 154 Q110 156 113 154" stroke="#de846b" stroke-width="2" stroke-linecap="round"/>
 <g class="ff-lips"><path d="M98 166 Q111 170 122 165 Q112 188 98 166Z" fill="#843742" stroke="#813438" stroke-width="2.2" stroke-linejoin="round"/><path d="M104 172 Q109 169 117 172 Q111 179 104 172" fill="#ff8d8a"/></g>
 <path d="M32 161 C3 128 29 42 95 59 Q197 39 190 152 Q176 151 172 110 Q152 106 133 81 Q138 100 149 104 C124 104 111 85 105 76 Q91 104 59 107 Q69 103 72 91 Q60 108 44 112 Q43 143 32 161Z" fill="url(#ffHair)" stroke="#221729" stroke-width="2.5"/>
 <path d="M42 96 Q53 81 74 75 M119 75 Q124 88 136 93 M82 93 Q90 88 94 79 M148 78 Q159 95 170 95" stroke="#806679" opacity=".52" stroke-width="3.4" stroke-linecap="round"/>
 ${mirror(()=>`<g><g class="ff-jewel">
 <path d="M24 95 Q16 125 23 157" stroke="#c8c0bb" stroke-width="2"/>${beads(22,108,8)}
 <path d="M23 154 Q9 177 23 185 Q37 177 23 154" fill="url(#ffMetal)" stroke="#50475a" stroke-width="1.8"/>
 <path d="M23 164 Q16 176 23 178 Q30 176 23 164" fill="#bc3024"/>
 <g transform="translate(36 169) scale(.8)">${bloom}</g>${beads(36,181,4)}
 </g>
 <path d="M25 92 Q9 65 22 44 Q26 57 42 55 Q37 46 41 35 Q47 44 64 44 L64 75Z" fill="#ab272b" stroke="#4b2435" stroke-width="2.8"/>
 <path d="M27 81 Q31 41 69 36 L88 57Z" fill="url(#ffMetal)" stroke="#5c4c51" stroke-width="2.2"/>
 <ellipse cx="39" cy="73" rx="10" ry="21" transform="rotate(36 39 73)" fill="#db472b" stroke="#ffd17a" stroke-width="2"/>
 <g transform="translate(26 92) scale(1.33)">${bloom}</g></g>`)}
 <ellipse cx="110" cy="43" rx="50" ry="34" fill="url(#ffHair)" stroke="#302032" stroke-width="3"/>
 <path d="M33 76 Q106 4 187 76 L180 88 Q111 32 40 88Z" fill="#bd3025" stroke="#542033" stroke-width="2.8"/>
 <path d="M37 74 Q110 10 183 74 M41 84 Q110 26 179 84" stroke="#ffd58d" stroke-width="2.1"/>
 ${mirror(()=>`<path d="M99 49 Q69 48 53 12 Q69 23 79 21 Q68 16 70 7 Q93 15 108 37Z" fill="url(#ffMetal)" stroke="#64525a" stroke-width="2"/>
 <path d="M66 22 Q83 38 101 41 M77 14 L96 30" stroke="#734f51" stroke-width="1.6"/>
 <g transform="translate(57 63) scale(.94)">${bloom}</g><g transform="translate(80 51) scale(.7)">${bloom}</g>
 <path d="M43 88 Q73 66 102 66" stroke="url(#ffMetal)" stroke-width="3" stroke-linecap="round" stroke-dasharray="2 5"/>`)}
 <path d="M110 3 Q89 23 110 34 Q131 23 110 3Z" fill="#e1452c" stroke="#efb15b" stroke-width="2"/>
 <g transform="translate(110 45) scale(1.73)">${bloom}</g>
 <path d="M110 59 l7 12 -7 10 -7 -10Z" fill="#ee5336" stroke="#ffe0a2" stroke-width="2"/>
 <g class="ff-glint" transform="translate(126 35)">${star}</g>
 </g>${arm}
 </svg>`
})()
