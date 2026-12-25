import fs from 'node:fs'
import {createHash} from 'node:crypto'
import sharp from 'sharp'
import subset from 'subset-font'
import * as icons from 'simple-icons'
import c from './config.json' with {type:'json'}

const folder='profile/cards/'
fs.mkdirSync(folder,{recursive:true})
const file='profile/data/github.json'
const cache=fs.existsSync(file) && JSON.parse(fs.readFileSync(file))
const sample=cache?.username!==c.username
const d=sample?{commits:93,pr:12,issue:5,stars:17,repos:9,primary:{},
  languages:{JavaScript:50,HTML:30,CSS:20},
  days:Array.from({length:365},(_,i)=>[new Date(Date.UTC(2025,0,i+1)).toISOString().slice(0,10),i*37%13%4])}:cache
const font=fs.readFileSync('node_modules/@fontsource/jetbrains-mono/files/jetbrains-mono-latin-600-normal.woff2')
const portrait=await sharp('profile/'+c.photo).rotate().resize(160,160)
  .extract({left:26,top:10,width:120,height:120})
  .greyscale().sharpen({sigma:1.1,m1:1,m2:1.6}).raw().toBuffer()
const glyphs={
 A:'0e11111f111111',B:'1e11111e11111e',C:'0f10101010100f',D:'1e11111111111e',
 E:'1f10101e10101f',F:'1f10101e101010',G:'0f10101711110f',H:'1111111f111111',
 I:'1f04040404041f',J:'0702020212120c',K:'11121418141211',L:'1010101010101f',
 M:'111b1515111111',N:'11191513111111',O:'0e11111111110e',P:'1e11111e101010',
 Q:'0e11111115120d',R:'1e11111e141211',S:'0f10100e01011e',T:'1f040404040404',
 U:'1111111111110e',V:'11111111110a04',W:'1111111515150a',X:'11110a040a1111',
 Y:'11110a04040404',Z:'1f01020408101f'}
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const seq=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('')
const css=`
@font-face{font-family:JB;src:url(data:font/woff2;base64,FONT) format("woff2")}
text{font:600 1px JB,monospace;font-variant-ligatures:none}
@media (prefers-reduced-motion:no-preference){
.a{transform-box:fill-box;transform-origin:center;animation:pop 12s ease-out infinite backwards;animation-delay:var(--t)}
.flip{animation-name:flip}.drop{animation-name:drop}.beam{animation-name:beam}.line{animation-name:line;transform-origin:top}.hot{animation-name:hot}
}
@keyframes pop{0%,97%,100%{opacity:0;transform:scale(.1)}3%{transform:scale(1.08)}5%,92%{opacity:1;transform:scale(1)}}
@keyframes flip{0%,97%,100%{opacity:0;transform:scaleX(0)}5%,92%{opacity:1;transform:scaleX(1)}}
@keyframes drop{0%,97%,100%{opacity:0;transform:translateY(-26px)}4%,92%{opacity:1;transform:translateY(0)}}
@keyframes line{0%,97%,100%{transform:scaleY(0)}10%,92%{transform:scaleY(1)}}
@keyframes beam{0%,95%,100%{opacity:0}3%,18%,90%{opacity:1}12%{opacity:.55}}
@keyframes hot{0%,95%,100%{opacity:0}2%,90%{opacity:1}}
`
const manifest=[]
for(const dark of [false,true]){
 const mode=dark?'dark':'light'
 const [bg,edge,ink,muted,...p]=(dark?'140A0B 2E1A1C FBF3EC A98F8B 24100F 5A0D12 9A1218 E1141A FF5A5E':'FBF3EC EAD3CC 1E0B0C 7A5E5A F1E2DD F7C6BF F08A80 E1141A 9A0B10').split(' ').map(x=>'#'+x)
 const red=dark?p[4]:p[3]
 const anim=(t,k='')=>t==null?'':` class="a ${k}" style="--t:${Math.round(t)}ms"`
 const rect=(x,y,w,h,color,r=4,t,k)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${color}"${anim(t,k)}/>`
 const sq=(x,y,s,color,t,k)=>rect(x,y,s,s,color,Math.min(4,s/5),t,k)
 const txt=(x,y,s,size=24,color=ink,anchor='start')=>`<text x="${x}" y="${y}" style="font-size:${size}px" fill="${color}" text-anchor="${anchor}">${esc(s)}</text>`
 const group=(body,t,k)=>'<g'+anim(t,k)+'>'+body+'</g>'
 const logo=(name,x,y,s)=>{
   const key=name==='HTML'?'html5':name.toLowerCase().replaceAll('.','dot')
   const icon=icons['si'+key[0].toUpperCase()+key.slice(1)]
   return `<g transform="translate(${x} ${y}) scale(${s/24})">`+(icon?`<path fill="${red}" d="${icon.path}"/>`:`<path stroke="${red}" fill="none" stroke-width="2" d="M2 4H22V20H2Z M2 5L12 13L22 5"/>`)+'</g>'
 }
 async function card(id,alt,w,h,body,title='',data=false,url=''){
   if(title) body+=seq(3,i=>sq(34+i*17,34,12,p[4-i],i*100))+txt(99,49,title,26)
   if(sample&&data) body+=txt(w-30,48,'Sample data',18,red,'end')
   const chars=[...new Set(body.replace(/<[^>]*>/g,'').replaceAll('&gt;','>').replaceAll('&lt;','<'))].join('')
   const base64=(await subset(font,chars,{targetFormat:'woff2'})).toString('base64')
   const svg=`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}"><title>${esc(alt)}</title><style>${css.replace('FONT',base64)}</style><rect x="1" y="1" width="${w-2}" height="${h-2}" rx="24" fill="${bg}" stroke="${edge}" stroke-width="2"/>${body}</svg>`
   fs.writeFileSync(folder+id+'-'+mode+'.svg',svg)
   if(!dark)manifest.push({id,alt:alt+(sample&&data?' (Sample data)':''),width:w===1280?100:w===630?49:23,url})
 }
 const shades=dark?['#411013','#721116',p[2],p[3],p[4],'#ff9894','#ffcec4']:['#40070a','#69090c',p[4],p[3],p[2],'#f6aca5',p[1]]
 const tones=[dark?'#13090a':'#21090a',...shades,'#fff3e9']
 const colors=seqIndex=> {
   const a=Math.min(7,Math.floor(seqIndex/4))
   const f=seqIndex/4-a
   return '#'+seq(3,j=>{
     const channel=k=>parseInt(tones[k].slice(1+j*2,3+j*2),16)
     return Math.round(channel(a)*(1-f)+channel(a+1)*f).toString(16).padStart(2,'0')
   })
 }
 // Group pixels by diagonal and shade to keep the animation lightweight.
 const bands=Array.from({length:30},()=>new Map())
 portrait.forEach((v,i)=>{
   const x=i%120,y=Math.floor(i/120)
   const band=bands[Math.floor((x+y)/8)]
   const tone=Math.round(32*Math.pow(Math.min(1,v/190),0.76))
   band.set(tone,(band.get(tone)||'')+`M${42+x*3} ${30+y*3}h3v3h-3Z`)
 })
 const photo=bands.map((band,i)=>group([...band].map(([tone,path])=>
   `<path shape-rendering="crispEdges" fill="${colors(tone)}" d="${path}"/>`).join(''),i*34,'beam')).join('')
 const name=seq(47*9,i=>{
   const x=i%47,y=i/47|0,a=x-Math.floor((48-c.name.length*6)/2)
   const line=glyphs[c.name[a/6|0]]?.slice((y-1)*2,y*2)
   const on=a>=0&&a%6<5&&(parseInt(line,16)&(16>>(a%6)))
   const noise=Math.abs(Math.sin(i*91.7)*10000)%1
   return sq(442+x*17,71+y*17,14,p[noise<.73?0:noise<.97?1:2],x*8+y*15)+
     (on?sq(442+x*17,71+y*17,15,red,350+x*24,'beam'):'')
 })
 await card('header',[c.fullName,c.role,c.location].join(' · '),1280,420,photo+name+
   group(txt(442,294,c.role,38)+sq(925,267,27,red),700)+group(txt(442,344,c.location,26,muted),900))
 await card('about','About · '+c.about.map(a=>a[0]).join(' '),1280,330,
   rect(55,100,4,180,p[2],2,0,'line')+c.about.map(([msg,date],i)=>{
     const y=110+i*59
     return group(sq(46,y-19,22,i?p[2]:red)+txt(92,y,createHash('sha1').update(msg).digest('hex').slice(0,7),23,red)+
       txt(230,y,msg,25)+(i?'':txt(640,y,'(HEAD -> main)',22,red))+txt(1235,y,date,22,muted,'end'),i*320)
   }).join(''),'git log --graph')
 await card('stack',c.stack.join(', '),1280,98+153*Math.ceil(c.stack.length/8),c.stack.map((s,i)=>{
   const x=34+i%8*153,y=76+Math.floor(i/8)*153
   return group(rect(x,y,139,139,p[0],12)+logo(s,x+42,y+22,55)+txt(x+69.5,y+112,s,20,ink,'middle'),i*125,'flip')
 }).join('')+seq((8-c.stack.length%8)%8*80,i=>{
   const x=i%Math.floor((8-c.stack.length%8)*10),y=Math.floor(i/((8-c.stack.length%8)*10))
   const ridge=3.5+2*Math.sin(x/6)+Math.sin(x/3)
   const level=Math.max(0,Math.round(3-Math.abs(y-ridge)*1.35-x/36))
   return sq(34+c.stack.length%8*153+x*15.3,86+Math.floor(c.stack.length/8)*153+y*15,11,p[level],x*14+y*34)
 }),'Tech stack')
 const counts=[d.commits,d.pr,d.issue,d.stars,d.repos]
 const labels=['Commits','PRs','Issues','Stars','Repos']
 await card('stats',labels.map((l,i)=>l+' '+counts[i]).join(', '),630,370,counts.map((v,i)=>{
   const n=v?Math.ceil(Math.log1p(v)/Math.log1p(Math.max(...counts))*9):0,x=83+i*116
   return seq(4,j=>sq(x-38+j*20,293,16,p[0]))+
     seq(n*4,j=>sq(x-38+j%4*20,273-20*Math.floor(j/4),16,p[j<4?2:j>=4*n-4?4:3],i*125+j*24,'drop'))+
     group(txt(x,277-n*20,v,26,ink,'middle'),i*125+n*96)+txt(x,341,labels[i],21,muted,'middle')
 }).join(''),'GitHub stats',true)
 const langs=Object.entries(d.languages).sort((a,b)=>b[1]-a[1])
 const sum=langs.reduce((s,l)=>s+l[1],0)
 if(langs.length>6)langs.push(['Other',langs.splice(5).reduce((s,l)=>s+l[1],0)])
 const palette=[p[4],p[3],p[2],muted,ink,p[1]]
 let total=0,filled=0
 const legend=langs.map(([l,n],i)=>{
   total+=n
   const count=Math.round(total/sum*100)-filled
   filled+=count
   const y=110+i*43
   return seq(count,j=>{
     const ix=filled-count+j
     return sq(34+ix%10*26,81+Math.floor(ix/10)*26,22,palette[i],ix*14)
   })+sq(327,y-17,17,palette[i],i*160)+txt(357,y,l,Math.min(21,300/l.length))+txt(597,y,count+'%',20,muted,'end')
 }).join('')
 await card('languages','Language share by bytes',630,370,legend||txt(35,180,'No language data'),'Languages',true)
 const days=d.days
 let best=[],run=[]
 days.forEach(([date,count],i)=>{
   if(count)run.push(i)
   else if(i<days.length-1)run=[]
   if(run.length>best.length)best=run.slice()
 })
 const date=i=>days[i][0]
 const offset=new Date(date(0)).getUTCDay()
 const range=a=>a.length?date(a[0])+' / '+date(a.at(-1)):'—'
 const max=Math.max(...days.map(day=>day[1]))
 const heat=days.map(([,n],i)=>{
   const x=35+Math.floor((i+offset)/7)*16,y=153+(i+offset)%7*16
   return sq(x,y,13,p[n?Math.ceil(4*Math.sqrt(n/max)):0],i*2.4)+
     (best.includes(i)?sq(x,y,14,p[4],950+best.indexOf(i)*1050/best.length,'hot'):'')
 }).join('')
 const months=days.map(([s],i)=>s.endsWith('-01')&&i<days.length-14?
   txt(35+Math.floor((i+offset)/7)*16,132,new Date(s).toUTCString().slice(8,11),17,muted):'').join('')
 const numbers=[days.reduce((s,l)=>s+l[1],0),run.length,best.length]
 await card('streak','Contributions, current and longest streak · '+numbers.join(' / '),1280,346,
   heat+months+txt(35,309,'Less',17,muted)+seq(5,i=>sq(90+19*i,295,14,p[i],i*90))+txt(196,309,'More',17,muted)+
   ['Contributions','Current streak','Longest streak'].map((s,i)=>{
     const y=102+i*90
     return txt(924,y,s,21)+txt(1240,y,numbers[i],28,red,'end')+txt(924,y+30,i?range(i===1?run:best):date(0)+' / '+date(days.length-1),18,muted)
   }).join(''),'Contribution calendar',true)
 await card('projects','Projects',1280,82,seq(18,i=>sq(853+i*22,33,16,p[Math.floor(i/4)],i*65)),'Projects')
 for(const [i,r] of c.projects.entries()){
   if(!r)continue
   const language=r.language||d.primary[r.name]
   let x=33
   await card('project-'+i,r.name+' · '+r.description,630,230,
     txt(33,56,r.name,30)+txt(585,55,'↗',32,red,'middle')+txt(33,104,r.description,22,muted)+
     r.tags.map((tag,j)=>{
       const w=tag.length*12+28
       const tile=group(rect(x,151,w,43,p[0],7)+txt(x+14,179,tag,19),200+j*150)
       x+=w+12
       return tile
     }).join('')+(language?sq(573-language.length*12,163,15,red)+txt(599,179,language,20,ink,'end'):''),'',false,r.url)
 }
 for(const [label,url] of Object.entries(c.links)){
   if(url)await card('link-'+label,label,300,94,group(logo(label,38,24,46),100,'flip')+txt(107,57,label,27)+txt(257,56,'↗',24,red),'',false,url)
 }
 await card('footer','git push origin main · Everything up-to-date',1280,100,
   txt(35,59,'$',26,red)+txt(68,59,'git push origin main',24)+seq(25,i=>sq(396+i*20,42,16,p[i<5?2:3],i*52))+
   group(txt(1240,59,'Everything up-to-date',23,muted,'end'),1320))
}
const rows=[]
for(const file of fs.readdirSync(folder)){
 const match=file.match(/^(project-\d+|link-\w+)-(light|dark)\.svg$/)
 if(match&&!manifest.some(item=>item.id===match[1])) fs.unlinkSync(folder+file)
}
for(const item of manifest){
 const row=rows.at(-1)
 if(row&&row[0].width===item.width&&(row.length+1)*item.width<=100)row.push(item)
 else rows.push([item])
}
const content=rows.map(row=>'<p align="center">'+row.map(({id,alt,width,url})=>{
 const picture=`<picture><source media="(prefers-color-scheme: dark)" srcset="${folder}${id}-dark.svg"><img src="${folder}${id}-light.svg" width="${width}%" alt="${esc(alt)}"></picture>`
 return url?'<a href="'+esc(url)+'">'+picture+'</a>':picture
}).join(' ')+'</p>').join('\n\n')
fs.writeFileSync('README.md',content+'\n')
const preview=['light','dark'].map(mode=>'<section class="'+mode+'"><main>'+content.replace(/<source [^>]*>/g,'').replaceAll('-light.svg','-'+mode+'.svg')+'</main></section>').join('')
fs.writeFileSync('preview.html','<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Profile preview</title><style>body,p{margin:0}body{display:grid;grid-template-columns:1fr 1fr}section{padding:16px}.dark{background:#0d1117}main{max-width:830px;margin:auto}p{margin-bottom:12px}img{vertical-align:top}@media(max-width:1600px){body{display:block}}</style>'+preview)
