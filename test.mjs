import fs from 'node:fs'
import assert from 'node:assert/strict'
import {DOMParser} from '@xmldom/xmldom'
import sharp from 'sharp'
const readme=fs.readFileSync('README.md','utf8')
const preview=fs.readFileSync('preview.html','utf8')
const paths=[...readme.matchAll(/(?:src|srcset)="([^"]+)"/g)].map(m=>m[1])
assert(paths.length>=16)
assert.equal(paths.length,fs.readdirSync('profile/cards').length)
for(const path of paths){
 const source=fs.readFileSync(path,'utf8')
 const doc=new DOMParser({onError:(level,message)=>{throw Error(message)}}).parseFromString(source,'image/svg+xml')
 assert.equal(doc.documentElement.tagName,'svg')
 assert.match(source,/data:font\/woff2;base64,d09GMg/)
 assert.match(source,/prefers-reduced-motion/)
 assert.doesNotMatch(source,/NaN|undefined|<script|<image|href=/)
 assert(preview.includes(path))
 await sharp(Buffer.from(source)).png().toBuffer()
}
console.log(paths.length+' SVGs validated and rasterized')
