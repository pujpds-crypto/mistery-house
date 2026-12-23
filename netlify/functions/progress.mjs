import {getStore} from '@netlify/blobs';
const ROOM=/^[A-Z0-9-]{3,24}$/;
const TEAM=/^\d{1,8}$/;
const MODES=['easy','normal','hard'];
const json=(data,status=200)=>Response.json(data,{status,headers:{'Cache-Control':'no-store'}});
export default async function handler(req){
 try{
  const store=getStore({name:'mystery-house-progress-v1',consistency:'strong'});
  if(req.method==='POST'){
   const d=await req.json();
   if(!d||typeof d.room!=='string'||!ROOM.test(d.room)||typeof d.team!=='string'||!TEAM.test(d.team)||!MODES.includes(d.mode)||!Number.isInteger(d.count)||d.count<0||d.count>25||!Number.isInteger(d.chapter)||d.chapter<0||d.chapter>4||!Number.isInteger(d.hints)||d.hints<0||!Number.isFinite(d.elapsed)||d.elapsed<0)return json({error:'Invalid request'},400);
   await store.setJSON(d.room+'/'+d.mode+'/'+encodeURIComponent(d.team),{team:d.team,mode:d.mode,count:d.count,chapter:d.chapter,hints:d.hints,elapsed:Math.floor(d.elapsed),finished:d.finished===true&&d.count===25,paused:d.paused===true,updated:Date.now()});
   return json({ok:true});
  }
  if(req.method==='GET'){
   const room=new URL(req.url).searchParams.get('room');
   if(!room||!ROOM.test(room))return json({error:'Invalid room'},400);
   const rows=[];
   for await(const page of store.list({prefix:room+'/',paginate:true})){rows.push(...(await Promise.all(page.blobs.map(b=>store.get(b.key,{type:'json'})))).filter(Boolean));}
   return json(rows);
  }
  return json({error:'Method not allowed'},405);
 }catch{return json({error:'Server error'},500);}
}
