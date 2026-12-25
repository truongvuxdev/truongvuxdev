import {createServer} from 'node:http'
import {readFile} from 'node:fs/promises'
createServer(async(req,res)=>{
 const path=req.url==='/'?'preview.html':req.url.slice(1)
 if(!/^(preview\.html|profile\/cards\/[\w-]+\.svg)$/.test(path)){
   res.writeHead(404).end()
   return
 }
 try{
   const body=await readFile(path)
   res.writeHead(200,{'Content-Type':path.endsWith('.svg')?'image/svg+xml':'text/html; charset=utf-8','Cache-Control':'no-store'}).end(body)
 }catch{res.writeHead(404).end()}
}).listen(4173,'127.0.0.1',()=>console.log('http://127.0.0.1:4173/'))
