import { NextRequest, NextResponse } from 'next/server'
import { randomUUID, timingSafeEqual, createHash } from 'node:crypto'
import { validate, version } from '@/lib/market-survey'
export const runtime='nodejs'
export const dynamic='force-dynamic'
const json=(v:unknown,status=200)=>NextResponse.json(v,{status,headers:{'Cache-Control':'no-store'}})
const key='research:digital-market-2029:'+version
async function redis(command:(string|number)[]){
 const url=process.env.SURVEY_REDIS_URL,token=process.env.SURVEY_REDIS_TOKEN
 if(!url||!token||!url.startsWith('https://'))throw new Error('storage unavailable')
 const r=await fetch(url,{method:'POST',headers:{Authorization:'Bearer '+token,'Content-Type':'application/json'},body:JSON.stringify(command),cache:'no-store'})
 const data=await r.json()
 if(!r.ok||data.error)throw new Error('storage failed')
 return data.result
}
export async function POST(req:NextRequest){
 if(process.env.SURVEY_COLLECTION_OPEN!=='true'||(process.env.SURVEY_ADMIN_TOKEN||'').length<32||!process.env.SURVEY_REDIS_URL||!process.env.SURVEY_REDIS_TOKEN)return json({error:'closed'},503)
 if(req.headers.get('origin')!==new URL(req.url).origin && req.headers.get('origin')!=='https://mesfer.pro' && req.headers.get('origin')!=='https://www.mesfer.pro')return json({error:'origin'},403)
 try{
 const raw=await req.text()
 if(raw.length>20000)return json({error:'size'},413)
 let b;try{b=JSON.parse(raw)}catch{return json({error:'invalid'},400)}
 if(!b||typeof b!=='object')return json({error:'invalid'},400)
 const answers=validate(b.answers)
 if(!answers||b.consent!==true||b.version!==version)return json({error:'invalid'},400)
 const invite=typeof b.invite==='string'?b.invite.trim():''
 if(!/^[a-f0-9]{32}$/i.test(invite))return json({error:'invite'},403)
 const digest=createHash('sha256').update(invite.toLowerCase()).digest('hex')
 const allowed=(process.env.SURVEY_PILOT_HASHES||'').split(',').map(s=>s.trim())
 if(!allowed.includes(digest))return json({error:'invite'},403)
 const entry={id:randomUUID(),version,receivedAt:new Date().toISOString(),consent:true,answers}
 // Atomic cap prevents unbounded growth; retained responses must be reviewed privately.
 const result=await redis(['EVAL','if redis.call("SISMEMBER",KEYS[2],ARGV[2])==1 then return -1 end; if redis.call("LLEN",KEYS[1]) >= 1000 then return 0 end; redis.call("RPUSH",KEYS[1],ARGV[1]); redis.call("SADD",KEYS[2],ARGV[2]); return 1',2,key,key+':used',JSON.stringify(entry),digest])
 if(result===-1)return json({error:'used'},409)
 if(result!==1)return json({error:'closed'},503)
 return json({saved:true},201)
 }catch{return json({error:'not saved'},503)}
}
export async function GET(req:NextRequest){
 const token=process.env.SURVEY_ADMIN_TOKEN
 const supplied=req.headers.get('authorization')||''
 if(!token||token.length<32)return json({error:'unavailable'},503)
 const expected=Buffer.from('Bearer '+token),actual=Buffer.from(supplied)
 if(expected.length!==actual.length||!timingSafeEqual(expected,actual))return json({error:'unauthorized'},401)
 try{const rows=await redis(['LRANGE',key,0,999]);if(!Array.isArray(rows))throw new Error('invalid storage');return json({version,responses:rows.map(s=>JSON.parse(s))})}catch{return json({error:'unavailable'},503)}
}
