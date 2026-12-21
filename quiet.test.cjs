const {compile,clock}=require('./quiet.js'),test=require('node:test'),a=require('node:assert/strict')
test('overlap and line numbers',()=>a.deepEqual(compile('#\nBOOK A 09:00 10:00\nBOOK a 09:45 10:30').conflicts,[{room:'A',lines:[2,3],start:585,end:600}]))
test('adjacent and independent',()=>a.equal(compile('BOOK A 09:00 10:00\nBOOK A 10:00 11:00\nBOOK B 09:00 10:30').conflicts.length,0))
test('malformed input',()=>a.equal(compile('BOOK A 9:00 12:00\nBOOK B 01:61 04:00\nBOOK B 23:00 01:00\nBOOK A 08:00 08:00\nBOOK 1 11:00 12:00\nDROP A 01:00 03:00').errors.length,6))
test('closure and nested bookings',()=>a.equal(compile('CLOSE A 00:00 24:00\nCLOSE A 12:00 13:00\nBOOK A 12:30 12:45').conflicts.length,2))
test('day boundary',()=>a.equal(clock(1440),'24:00'))
test('lanes reused',()=>a.deepEqual(compile('BOOK A 08:00 11:00\nBOOK A 09:00 10:00\nBOOK A 10:00 11:00').rooms.get('A').map(x=>x.lane),[0,1,1]))

test('diagnostics identify the first problem on each line', () => {
  const cases = [
    ['book A 09:00 10:00', /^Unknown command/],
    ['BOOK', /^Missing room ID/],
    ['BOOK A', /^Missing start time/],
    ['CLOSE A 09:00 # note', /^Missing end time/],
    ['BOOK A 09:00 10:00 note', /^Extra fields/],
    ['BOOK 1A 09:00 10:00', /^Room IDs must start/],
    ['BOOK A 24:00 24:00', /^Invalid start time/],
    ['CLOSE A 09:00 24:01', /^Invalid end time/],
    ['CLOSE A 23:00 01:00', /^End time must be later/],
  ]
  const valid = 'CLOSE A 09:00 24:00 # note'
  const result = compile(['# Daily schedule', ...cases.map(([line]) => line), valid].join('\r\n'))
  a.equal(result.errors.length, cases.length)
  cases.forEach(([, message], index) => {
    a.equal(result.errors[index].line, index + 2)
    a.match(result.errors[index].message, message)
  })
  const [closure] = result.rooms.get('A')
  a.equal(closure.line, cases.length + 2)
  a.equal(closure.end, 1440)
  a.deepEqual(result.conflicts, [])
})
