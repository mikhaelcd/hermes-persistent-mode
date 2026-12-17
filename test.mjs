import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import vm from 'node:vm'
const atom=v=>({get:()=>v,set:n=>{v=n}})
const state={profile:atom('dex'),connectionId:atom('local'),focusedSessionId:atom('a'),focusedStoredSessionId:atom('a')}
const sandbox={host:{state},useValue:x=>x.get(),atom,COMPOSER_AREAS:{actions:1,middleware:2},h:(tag,props,...kids)=>typeof tag==='function'?tag():{props,kids}}
vm.runInNewContext(readFileSync('desktop/plugin.js','utf8').replace(/^import .*$/gm,'').replace('export default','globalThis.plugin='),sandbox)
const slots={},values=new Map(),ctx={register:x=>slots[x.id]=x,onEvent:(k,f)=>slots[k]=f,storage:{get:(k,d)=>values.get(k)??d,set:(k,v)=>values.set(k,v)}}
function mount(){sandbox.plugin.register(ctx)}
mount()
const send=d=>slots.intent.data.handler(d), toggle=()=>slots.infinity.render().props.onClick(), msg={text:'Review',attachments:['file']}
assert.equal(send(msg),msg); toggle(); const active=send(msg)
assert.equal(active.userText,msg.text);assert.match(active.text,/Persistent Mode: enabled/);assert.equal(active.attachments,msg.attachments);assert.equal(send(active),active)
assert.equal(send({text:'/help'}).text,'/help');mount();assert.equal(send(msg).text,active.text)
state.profile.set('default');assert.equal(send(msg),msg);state.profile.set('dex');state.focusedStoredSessionId.set('b');assert.equal(send(msg),msg)
state.focusedStoredSessionId.set('a');toggle();assert.equal(send(msg),msg)
state.focusedStoredSessionId.set(null);state.focusedSessionId.set(null);toggle();assert.equal(send(msg).text,active.text)
state.focusedSessionId.set('new');slots['message.start']({session_id:'new'});assert.equal(send(msg).text,active.text)
console.log('Composer: defaults, scope, draft, storage, attachments, commands, toggle passed')
