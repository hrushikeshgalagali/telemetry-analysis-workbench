'use strict';
const assert=require('node:assert/strict');
const test=require('node:test');
const fs=require('node:fs');
const {parse,analyze}=require('./core');
test('repository sample matches CLI threshold semantics',()=>{
 const s=analyze(parse(fs.readFileSync('example.csv','utf8')),30);
 assert.equal(s.samples,9);assert.equal(s.min,20);assert.equal(s.max,44);
 assert.ok(Math.abs(s.mean-269/9)<1e-12);
 assert.deepEqual(s.events,[{start:2,end:4,peak:41,open:false},{start:6,end:7,peak:44,open:false}]);
});
test('single point, threshold equality and open-ended event',()=>{
 assert.deepEqual(analyze(parse('time_s,value\n2,10'),10).events,[]);
 assert.deepEqual(analyze(parse('time_s,value\n2,10'),9).events,[{start:2,end:2,peak:10,open:true}]);
});
test('BOM, CRLF, numeric exponents and whitespace',()=>{
 assert.deepEqual(parse('\uFEFFtime_s,value\r\n-1, .5\r\n1, +2e1\r\n'),[[-1,.5],[1,20]]);
});
test('reject invalid, duplicate, decreasing, nonfinite and missing values',()=>{
 for(const body of ['','0,NaN','0,Infinity','0,','0,0x10','0,1,2','0,1\n0,2','1,1\n0,2','0,1e999'])
   assert.throws(()=>parse('time_s,value\n'+body));
 assert.throws(()=>parse('other,header\n1,2'));
 assert.throws(()=>analyze([[0,1]],Infinity));
});
test('enforce bounded input',()=>{
 assert.throws(()=>parse('x'.repeat(2000001)));
 assert.throws(()=>parse('time_s,value\n'+Array.from({length:50001},(_,i)=>i+',1').join('\n')));
});
test('negative readings and later excursions',()=>{
 const s=analyze(parse('time_s,value\n0,-1\n1,-3\n2,-2\n3,0'),-2);
 assert.deepEqual(s.events,[{start:0,end:1,peak:-1,open:false},{start:3,end:3,peak:0,open:true}]);
});
