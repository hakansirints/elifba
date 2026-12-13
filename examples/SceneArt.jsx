import React from 'react';

// Each scene owns its gradient IDs so the four illustrations can be displayed together.
const repeat = (count, draw) => Array.from({ length: count }, (_, i) => draw(i));
const gold = '#ffc75e';
const ivory = '#fff2d6';
const shade = 'var(--shade)';
const mid = 'var(--mid)';
const bright = 'var(--bright)';
const deep = 'var(--deep)';

function Gradients({ id }) {
  const ranges = {
    sky: ['var(--zenith)', 'var(--horizon)', 'var(--mist)'],
    pond: ['var(--mist)', 'var(--water)', mid],
    hill: ['var(--leaf)', 'var(--hill)'],
    lawn: ['var(--leaf)', mid, shade],
    gold: ['#ffed97', '#ffc454', '#b86a15'],
    wall: ['#fff8df', 'var(--wall)','#c48a5c'],
    roof: [bright, mid, deep],
    cover: [mid, shade, deep],
    wood: ['#edb75f', '#b96937', '#663421'],
  };
  return <defs>
    {Object.entries(ranges).map(([name, stops]) => {
      const horizontal = ['roof','wall','cover','wood'].includes(name);
      return <linearGradient key={name} id={id+name} x2={horizontal ? '100%' : '0%'} y2={horizontal ? '30%' : '100%'}>
        {stops.map((color,i) => <stop key={i} offset={i/(stops.length-1)} stopColor={color}/>)}
      </linearGradient>;
    })}
    <radialGradient id={id+'glow'}>
      <stop stopColor="#fffbd0" stopOpacity=".96"/>
      <stop offset=".38" stopColor="#ffd16d" stopOpacity=".44"/>
      <stop offset="1" stopColor="#ffc970" stopOpacity="0"/>
    </radialGradient>
    <pattern id={id+'tile'} patternUnits="userSpaceOnUse" width="12" height="12">
      <path d="M6 0 12 6 6 12 0 6Z M0 0H12V12H0Z" fill="none" stroke="#ffe09b" strokeWidth=".65" opacity=".8"/>
    </pattern>
  </defs>;
}

function Crescent({x, y, size=1, color=gold}) {
  return <path transform={`translate(${x} ${y}) scale(${size})`} fill={color}
    d="M2-12A12 12 0 1 0 12 4 10 10 0 1 1 2-12Z"/>;
}

function Star({x,y,r=5,color=ivory}) {
  return <path fill={color} transform={`translate(${x} ${y}) scale(${r/8})`} d="M0-9Q1-1 7 0 1 1 0 9-1 1-7 0-1-1 0-9"/>;
}

function Sky({n, paint, dark}) {
  const x = [0,267,254,307,250][n];
  const y = [0,47,85,58,51][n];
  return <>
    <path d="M0 0H620V220H0Z" fill={paint('sky')}/>
    <circle cx={x} cy={y} r={n===2?98:62} fill={paint('glow')} opacity={dark ? .5:.84}/>
    {dark ? <Crescent x={x} y={y} size={1.6} color="#ffefb0"/>
      : <circle cx={x} cy={y} r={n===2?36:20} fill="#fffadc"/>}
    {dark && repeat(44,i=><circle key={i} cx={(i*89+31)%615} cy={(i*37+7)%110} r={.6+(i%3)*.28} fill={ivory} opacity={.35+.14*(i%5)}/>)}
    {[[198,37],[327,24],[530,65],[147,56],[369,50],[492,19],[224,85],[278,12]].map(([a,b],i)=>
      <Star key={i} x={a+4*n} y={b} r={i%2?4:6} color="var(--star)"/>)}
    {[[142,70,1.1],[291,66,.64],[475,38,.85],[369,92,.88],[52,43,.8]].map(([a,b,s],i)=>
      <g key={i} opacity={dark ? .16:.65} transform={`translate(${a+n*7} ${b+i*n}) scale(${s})`} fill="#fff9ed">
        <path d="M-51 0q1-5 16-5Q-33-17-18-14Q-4-42 17-17Q33-19 35-6Q51-6 55 0Z"/>
        <rect x="-30" y="4" width="66" height="2" rx="1"/><rect x="39" y="4" width="10" height="2" rx="1"/>
      </g>)}
    {!dark && <path d="M216 48q7 0 10 6q4-7 11-7m-40 12q5-1 8 4q3-5 8-5m120-24q5 0 8 4q4-6 9-6" fill="none" stroke={shade} strokeWidth="1.8" opacity=".74"/>}
    <path d="M0 152Q92 103 166 130T303 91Q336 70 401 111T551 88T659 130V220H0Z" fill="var(--ridge)" opacity=".73"/>
    <path d="M0 148Q139 161 239 122T420 112T622 101V220H0Z" fill="var(--hill)" opacity=".77"/>
    <path d="M0 155Q89 116 211 137Q327 155 419 118T620 122V220H0Z" fill={paint('hill')}/>
  </>;
}

function Cypress({x,y,s}) {
  return <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path fill={deep} d="M-2 0V-22H2V0Z"/>
    <path fill={shade} d="M0-82C-6-69-27-6 0-8Q24-6 0-82Z"/>
    <path fill="var(--leaf)" d="M0-82Q-23-18-3-10L-6-31L-2-26L-4-48L-1-44Z"/>
  </g>;
}

function Garden({paint, path=true}) {
  return <>
    <path d="M0 178Q205 154 347 165T620 132V220H0Z" fill={paint('lawn')}/>
    <path d="M34 185Q257 163 329 176T620 166V220H0Z" fill="var(--hill)" opacity=".64"/>
    {path && <>
      <path d="M408 161C474 177 362 170 393 187S362 199 321 220H192Q234 197 323 194C456 190 265 177 385 171Q417 169 400 161Z" fill="var(--path)"/>
      <path d="M408 165Q438 170 385 174M282 204Q329 195 371 197" fill="none" stroke={ivory} strokeWidth="2" opacity=".54"/>
    </>}
    {repeat(55,i=><ellipse key={i} cx={110+(i*157)%509} cy={175+(i*73)%47} rx={1+i%3} ry="1.1" fill={i%4?ivory:gold} opacity=".53"/>)}
  </>;
}

function Flowers({x,y,s=1,tulip=false}) {
  return <g transform={`translate(${x} ${y}) scale(${s})`}>
    {repeat(7,i=><g key={i} transform={`translate(${i*13} ${i%2*4}) rotate(${(i%4-2)*9}) scale(${.65+(i*7%5)/9})`}>
      <path d="M0 0Q-16-3-19-24Q-7-21 0-4Q3-23 16-27Q16-9 0 0" fill={i%2?'var(--leaf)':mid}/>
      <path d="M0 0V-30" stroke={shade} strokeWidth="2.6"/>
      <g transform="translate(0 -30)" fill={['var(--petal)',ivory,'#ffb946','var(--blossom)'][i%4]}>
        {tulip ? <>
          <path d="M-9-9Q-9 12 0 10Q11 10 9-9L5-4L0-13L-4-5Z"/>
          <path d="M-9-9Q4-2 2 9Q-8 12-9-9" fill="#fff" opacity=".25"/>
        </> : <>
          {repeat(5,k=><ellipse key={k} cy="-5" rx="3.5" ry="5.5" transform={`rotate(${k*72})`}/>)}
          <circle r="3.6" fill={gold}/>
        </>}
      </g>
    </g>)}
  </g>;
}

function Canopy({flowers=false}) {
  return <>
    <path d="M636 211Q595 176 609 107Q616 34 539-20M610 98Q593 40 488 17M581 51L629-13" stroke={deep} strokeWidth="27" fill="none"/>
    <path d="M620 209Q595 172 607 100Q607 34 534-20M596 70Q569 41 508 26" stroke={mid} opacity=".55" strokeWidth="6" fill="none"/>
    {[[493,5],[547,20],[458,-6],[521,-14],[584,4],[630,32],[625,73]].map(([x,y],i)=>
      <g key={i} transform={`translate(${x} ${y})`}>
        <circle r={24+i%3*3} fill={i%2?shade:'var(--hill)'}/>
        {repeat(10,j=><g key={j} transform={`rotate(${36*j}) translate(0 ${17+(j*13)%20})`}>
          <path d="M0 15Q-14 3 0-11Q13 1 0 15" fill={[mid,'var(--leaf)',shade,bright][(j+i)%4]}/>
          <path d="M0 10V-6" stroke={ivory} opacity=".36"/>
          {flowers && j%2===0 && <g fill={i%2?'var(--petal)':'var(--blossom)'}>
            {repeat(5,k=><circle key={k} cy="5" r="4.3" transform={`rotate(${k*72})`}/>)}<circle r="2.7" fill="#ffe38d"/>
          </g>}
        </g>)}
      </g>)}
  </>;
}
function Minaret({x,y,s=1,paint}) {
  return <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M-9 0L-5-127H5L9 0Z" fill={paint('wall')}/>
    <path d="M0-128V-152" stroke={gold} strokeWidth="2"/>
    <circle cy="-151" r="2" fill={gold}/>
    <path d="M-7-125L0-149 7-125Z" fill={paint('roof')}/>
    <path d="M-7-125H7M-6-118H6" stroke={gold} strokeWidth="2"/>
    {[-102,-70].map(b=><g key={b} transform={`translate(0 ${b})`}>
      <path d="M-7 9-12 0H12L7 9Z" fill={paint('gold')}/>
      <path d="M-11 0V-6H11V0Z" fill={ivory}/>
      <path d="M-11 0H11M-11-6H11" stroke={shade} strokeWidth="1.5"/>
      {repeat(5,k=><path key={k} d={`M${k*4-8} -1v-4`} stroke={mid} strokeWidth="2"/>)}
      <rect x="-2" y="-15" width="4" height="7" rx="2" fill={shade}/>
    </g>)}
    <path d="M-5-57V-4M-2-57V-4M2-57V-4" stroke={ivory} strokeWidth="1.5"/>
  </g>;
}

function Dome({x,y,s=1,paint}) {
  return <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M0-49V-66" stroke={gold} strokeWidth="3"/>
    <Crescent x={0} y={-71} size={.67}/>
    <circle cy="-58" r="3" fill={gold}/>
    <path d="M-53 0Q-53-37 0-53Q53-36 53 0Z" fill={paint('roof')} stroke={shade} strokeWidth="1.5"/>
    {[-43,-29,-14,0,14,29,43].map(k=><path key={k} d={`M0-53Q${k}-33 ${k} 0`} fill="none" stroke="#fff3cd" opacity=".42" strokeWidth="1.6"/>)}
    <path d="M-54-4H54V2H-54Z" fill={paint('gold')}/>
    <path d="M-55 2H55" stroke={deep} strokeWidth="2"/>
    <path d="M-39-21Q-31-37-11-42" stroke={ivory} opacity=".45" strokeWidth="3" fill="none"/>
  </g>;
}

function Arch({x,y,s=1,paint,door=false}) {
  return <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M-7 0V-12Q-7-18 0-22Q7-18 7-12V0Z" stroke="#ce9252" strokeWidth="2.4" fill={door?deep:shade}/>
    <path d="M-4-1V-11Q-4-16 0-18Q4-16 4-11V-1Z" fill={door?paint('wood'):paint('gold')}/>
    <path d="M0-17V0" stroke={door?gold:shade} strokeWidth=".8"/>
    {door && <path d="M-3-7h1m4 0h1" stroke={gold} strokeLinecap="round" strokeWidth="1"/>}
  </g>;
}

function Mosque({x,y,s=1,paint,wide=false}) {
  return <g transform={`translate(${x} ${y}) scale(${s})`}>
    <ellipse rx="121" ry="7" cy="3" fill={deep} opacity=".26"/>
    {wide && [-114,114].map(p=><Minaret key={p} paint={paint} x={p} y={0} s={.81}/>)}
    {[-83,83].map(p=><Minaret key={p} paint={paint} x={p} y={0} s={1.04}/>)}
    {[-65,65].map(p=><g key={p}>
      <rect x={p-34} y="-46" width="68" height="46" fill={paint('wall')}/>
      <Dome paint={paint} x={p} y={-46} s={.63}/>
      {[-19,0,19].map(d=><Arch key={d} paint={paint} x={p+d} y={-9} s={.9}/>)}
    </g>)}
    <rect x="-52" y="-79" width="104" height="79" fill={paint('wall')}/>
    <Dome paint={paint} x={0} y={-78}/>
    {repeat(9,i=><Arch key={i} paint={paint} x={i*11-44} y={-59} s={.49}/>)}
    <path d="M-54-55H54M-100-3H100" stroke={shade} strokeWidth="4"/>
    {[-39,39].map(p=><Arch key={p} paint={paint} x={p} y={-13} s={1.14}/>)}
    <path d="M-25 0V-49L0-60L25-49V0Z" fill={ivory} stroke="#cd9448" strokeWidth="2"/>
    <Arch paint={paint} x={0} y={-2} s={2.25} door/>
    <path d="M-28 1H28M-34 5H34" stroke={ivory} strokeWidth="3"/>
  </g>;
}

function Lantern({x,y,s,paint}) {
  return <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M0-120V-26" stroke={gold} strokeWidth="2.5"/>
    <circle cy="-23" r="5" stroke={gold} strokeWidth="2" fill="none"/>
    <circle r="41" fill={paint('glow')}/>
    <path d="M-15-9L0-22 15-9 10 16 0 23-10 16Z" fill={paint('roof')} stroke={gold} strokeWidth="2"/>
    <path d="M-10-6H10L7 12H-7Z" fill="#ffef97"/>
    <path d="M-4-7V13M4-7V13M-15-9H15M-11 15H11M0 22V30" stroke="#ce7b18" strokeWidth="2"/>
    <circle cy="31" r="3" fill={gold}/>
    <Star x={0} y={3} r={5} color="white"/>
  </g>;
}

function MosqueGarden({paint}) {
  return <>
    {[[270,166,.55],[293,164,.86],[307,165,.59],[524,165,.74],[550,174,1.05],[562,175,.72]].map(([x,y,s],i)=>
      <Cypress key={i} x={x} y={y} s={s} />)}
    <Garden paint={paint}/>
    <Mosque x={413} y={165} paint={paint} s={.88}/>
    <Canopy flowers/>
    <Flowers x={475} y={193} s={.62}/>
    <Flowers x={210} y={206} s={.58}/>
    <Flowers x={512} y={223} s={1.12} tulip/>
    <Flowers x={430} y={230} s={.83}/>
  </>;
}

function Waterfront({paint}) {
  return <>
    <path d="M0 148H620V220H0Z" fill={paint('pond')}/>
    <path d="M266 150L292 140H464L511 150Z" fill={shade}/>
    <path d="M330 151L435 151L476 220H291Z" opacity=".17" fill={gold}/>
    {repeat(52,i=><rect key={i} x={142+(i*137)%395} y={151+(i*17)%69}
      width={6+(i*19)%42} height={1+i%2} rx="1" opacity={i%3 ? .54 : .85}
      fill={i%3 ? ivory : gold}/>)}
    <Mosque x={375} y={141} s={.74} wide paint={paint}/>
    <path d="M126 202Q215 190 265 220H126ZM390 220Q468 190 526 193L620 168V220Z" fill={shade}/>
    <path d="M477-8Q524 34 615 15M512-8Q549 21 630 0" fill="none" stroke={gold} strokeWidth="2"/>
    <path d="M565-9Q584 48 632 51" fill="none" stroke={gold} strokeWidth="3"/>
    <Lantern paint={paint} x={492} y={64} s={1.18}/>
    <Lantern paint={paint} x={551} y={110} s={2.25}/>
    <Lantern paint={paint} x={601} y={84} s={.86}/>
    <Flowers x={459} y={230} s={.92}/>
    <Flowers x={548} y={216} s={.85} tulip/>
    <Flowers x={172} y={222} s={.67}/>
  </>;
}

function Quran({paint}) {
  return <>
    <path d="M0 134Q238 148 620 131V220H0Z" fill={paint('pond')}/>
    <Mosque x={309} y={137} s={.21} paint={paint}/>
    <path d="M245 139Q290 128 356 139Z" fill={shade}/>
    {repeat(39,i=><path key={i} d={`M${112+(i*71)%338} ${144+(i*19)%72}h${5+(i*17)%30}`} stroke={ivory} strokeWidth={i%3?1.2:2} opacity={i%2 ? .32:.75}/>)}
    <path d="M109 220Q222 208 376 183T620 117V220Z" fill={paint('lawn')}/>
    <Canopy flowers/>
    <ellipse cx="451" cy="211" rx="128" ry="8" fill={deep} opacity=".35"/>
    <g transform="translate(440 164)" strokeLinejoin="round">
      {[-1,1].map(side=><g key={side} transform={`scale(${side} 1)`}>
        <path d="M-110-31L-99-42L85 42L83 52L57 52Z" fill={paint('wood')} stroke="#753518" strokeWidth="2.5"/>
        <path d="M-109-33L81 49" stroke="#ffcd75" strokeWidth="4"/>
        {repeat(6,i=><circle key={i} cx={14+i*10} cy={12+i*4.4} r="1.7" fill="#ffd493"/>)}
      </g>)}
      <circle cy="12" r="8" fill={paint('gold')} stroke="#803e1c" strokeWidth="3"/>
      <g transform="translate(-36 -128) skewX(-19) rotate(9)">
        <path d="M7 6H134V118H7Z" fill={deep} stroke={shade} strokeWidth="3"/>
        <path d="M2 3H128L132 112H5Z" fill="#ffe1a3" stroke="#9e6128" strokeWidth="2"/>
        <path d="M4 108H130M4 111H130" stroke="#bf843e"/>
        <rect width="126" height="105" rx="4" fill={paint('cover')} stroke={deep} strokeWidth="3"/>
        <rect x="4" y="4" width="118" height="97" rx="2" fill="none" stroke={gold} strokeWidth="2.5"/>
        <rect x="9" y="9" width="108" height="87" fill={paint('tile')} opacity=".32"/>
        <rect x="9" y="9" width="108" height="87" fill="none" stroke={gold}/>
        {[[10,10,1,1],[116,10,-1,1],[10,95,1,-1],[116,95,-1,-1]].map(([x,y,a,b],i)=>
          <path key={i} transform={`translate(${x} ${y}) scale(${a} ${b})`} d="M0 24V0H24Q21 8 13 8Q13 15 8 14Q8 21 0 24M4 4V12L12 4Z" fill={gold} fillRule="evenodd"/>)}
        <g transform="translate(63 52.5)" stroke={gold} fill={shade}>
          <circle r="27" strokeWidth="1.6"/>
          {repeat(8,i=><path key={i} d="M0-35Q15-22 0-10Q-15-22 0-35ZM0-29Q-6-23 0-17Q6-23 0-29Z" transform={`rotate(${i*45})`} fillRule="evenodd" strokeWidth="1.4"/>)}
          <path d="M0-15L5-10L11-11L10-5L15 0L10 5L11 11L5 10L0 15L-5 10L-11 11L-10 5L-15 0L-10-5L-11-11L-5-10Z" fill={gold}/>
          <circle r="7" fill={deep}/><circle r="2" fill={gold}/>
        </g>
      </g>
    </g>
    <Flowers x={296} y={226} s={.71}/>
    <Flowers x={539} y={217} s={1.02} tulip/>
  </>;
}
function Kaaba({paint}) {
  return <>
    <path d="M0 143H620V220H0Z" fill="var(--court)"/>
    {repeat(10,i=><path key={i} d={`M421 140L${(i-3)*128} 220`} stroke={ivory} opacity=".42"/>)}
    <path d="M115 168H620M109 202H620" stroke={ivory} strokeWidth="2" opacity=".34"/>
    {[306,550].map(x=><Minaret key={x} paint={paint} x={x} y={153} s={.9}/>)}
    {[278,576].map(x=><Minaret key={x} paint={paint} x={x} y={153} s={.67}/>)}
    {repeat(15,i=><g key={i} transform={`translate(${183+i*31} 158)`}>
      <path d="M-16 0V-52H16V0Z" fill={paint('wall')}/>
      <path d="M-12 0V-14Q-12-24 0-29Q12-24 12-14V0Z" fill={shade}/>
      <path d="M-9 0V-14Q-9-22 0-25Q9-22 9-14V0Z" fill={paint('gold')}/>
      <path d="M-15-33H15M-16-51H16" stroke={mid} strokeWidth="3"/>
      <path d="M-10-37V-46M-5-37V-46M0-37V-46M5-37V-46M10-37V-46" stroke={shade} strokeWidth="2.8"/>
      <Dome paint={paint} x={0} y={-52} s={.25}/>
    </g>)}
    <ellipse cx="432" cy="187" rx="131" ry="13" fill={deep} opacity=".29"/>
    <g transform="translate(431 58)" strokeLinejoin="round">
      <path d="M-82 14L0-10L75 11L0 28Z" fill="#4a4756"/>
      {[-1,1].map(side=><g key={side} transform={`matrix(${side} ${side<0?-.17:-.22} 0 1 0 28) scale(${side<0?1:.91} 1)`}>
        <rect width="82" height="111" fill={side<0?'#292836':'#141321'}/>
        {repeat(7,i=><path key={i} d={`M${3+i*11} 0v108`} stroke="#fff4e6" strokeWidth="2.5" opacity=".04"/>)}
        <path d="M0 16H82V30H0Z" fill={paint('gold')}/>
        <path d="M0 19H82M0 27H82" stroke="#764113" strokeWidth="1.5"/>
        {repeat(10,i=><path key={i} transform={`translate(${4+i*8} 23)`} d="M-3 0L0-2 3 0 0 2Z" fill="#9c5e1b"/>)}
        <path d="M0 104H82V110H0Z" fill="#c6a378"/>
        {[11,41,71].map(p=><g key={p}>
          <path d={`M${p-8} 35h16v6h-16Z`} fill="#d89e44"/>
          <Star x={p} y={47} r={3.5} color={gold}/>
        </g>)}
      </g>)}
      <g transform="matrix(-1 -.17 0 1 -11 61)">
        <rect width="25" height="58" fill="#dab95f" stroke="#11101c" strokeWidth="3"/>
        <rect x="3" y="4" width="19" height="51" fill={paint('gold')} stroke="#8f561c"/>
        <path d="M12.5 4V55M3 17H22" stroke="#8f561c"/>
        {[7.5,17.5].map(x=><g key={x}>{[11,26,38,49].map(y=><circle key={y} cx={x} cy={y} r="2.7" fill="none" stroke="#9e6128"/>)}</g>)}
      </g>
    </g>
    <path d="M525 220Q562 195 563 155Q585 182 570 197Q575 130 615 111Q618 164 592 182L620 168V220Z" fill={shade}/>
    <path d="M567 220Q590 198 611 146M559 220Q555 200 534 191M585 220L618 196" stroke={bright} strokeWidth="4" fill="none"/>
    <Flowers x={208} y={225} s={.88}/>
    <Lantern paint={paint} x={587} y={43} s={.9}/>
  </>;
}

export default function SceneArt({ chapter, dark }) {
  const id = 'view-' + chapter + '-';
  const paint = key => 'url(#' + id + key + ')';
  return <svg viewBox="0 0 620 220" preserveAspectRatio="xMaxYMid meet" className="art" aria-hidden="true">
    <Gradients id={id}/>
    <Sky n={chapter} paint={paint} dark={dark}/>
    {chapter===1 ? <MosqueGarden paint={paint}/> : chapter===2 ? <Waterfront paint={paint}/>
      : chapter===3 ? <Quran paint={paint}/> : <Kaaba paint={paint}/>}
  </svg>;
}
