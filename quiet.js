'use strict'
function clock(m){return [Math.floor(m/60),m%60].map(x=>String(x).padStart(2,'0')).join(':')}
function parseTime(s){
  if(!/^([01]\d|2[0-3]):[0-5]\d$/.test(s)) return NaN
  return +s.slice(0,2)*60 + +s.slice(3)
}
function compile(script){
  const errors=[],rooms=new Map(),conflicts=[]
  script.split(/\r?\n/).forEach((raw,i)=>{
    const line=i+1,code=raw.split('#')[0].trim()
    if(!code)return
    const [verb,name,a,b,...rest]=code.split(/\s+/)
    function fail(message){errors.push({line,message})}
    if(verb!=='BOOK'&&verb!=='CLOSE')return fail('Unknown command. Use uppercase BOOK or CLOSE.')
    if(!name)return fail('Missing room ID. Expected '+verb+' ROOM START END.')
    if(!a)return fail('Missing start time. Expected '+verb+' ROOM START END.')
    if(!b)return fail('Missing end time. Expected '+verb+' ROOM START END.')
    if(rest.length)return fail('Extra fields after the end time. Start comments with #.')
    if(!/^[a-z][a-z0-9_-]{0,23}$/i.test(name))return fail('Room IDs must start with a letter (A-Z) and have at most 24 letters, digits, underscores or hyphens.')
    const start=parseTime(a),end=b==='24:00'?1440:parseTime(b)
    if(!Number.isFinite(start))return fail('Invalid start time. Use HH:MM from 00:00 through 23:59.')
    if(!Number.isFinite(end))return fail('Invalid end time. Use HH:MM from 00:00 through 24:00.')
    if(start>=end)return fail('End time must be later than start time. Split overnight intervals across two daily scripts.')
    const room=name.toUpperCase()
    if(!rooms.has(room))rooms.set(room,[])
    rooms.get(room).push({line,room,start,end,verb})
  })
  for(const rows of rooms.values()){
    rows.sort((a,b)=>a.start-b.start||a.line-b.line)
    const lanes=[]
    for(let i=0;i<rows.length;i++){
      const row=rows[i]
      let lane=lanes.findIndex(t=>t<=row.start)
      if(lane===-1)lane=lanes.length
      lanes[lane]=row.end
      row.lane=lane
      for(let j=i+1;j<rows.length&&rows[j].start<row.end;j++){
        const other=rows[j]
        if(row.verb===other.verb&&row.verb==='CLOSE')continue
        conflicts.push({room:row.room,lines:[row.line,other.line],start:other.start,end:Math.min(row.end,other.end)})
      }
    }
  }
  return {rooms,errors,conflicts}
}
if(typeof module!=='undefined')module.exports={compile,clock}
