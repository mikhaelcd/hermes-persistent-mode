import {host, atom, useValue, COMPOSER_AREAS} from '@hermes/plugin-sdk'
import {createElement as h} from 'react'

const note = `\n\n[Persistent Mode: enabled for this request]
Within this request's scope, pursue the user's goal through completion. Own the result through verification. After the first satisfactory pass, ask what useful step would follow “keep going”; test the weakest assumption, fix material defects, and reassess. Try a different approach when blocked. Track related open obligations, but pause them on a topic change. Follow started operations to verified outcomes where possible; report meaningful milestones. For requested monitoring use bounded checks within the live runtime, not new automations. Stop at the user's deadline, cancellation, blocker, host limit or negligible further benefit. Never expand permissions, override read-only or quick-pass instructions, or invent progress. This preference applies only to this submission.`

export default {id:'persistent-mode',name:'Persistent Mode',register(ctx){
 const revision=atom(0), enabled=new Set(ctx.storage.get('enabled',[]))
 const state=host.state
 let pending=null, submitting=null
 function scope(){
  const owner=state.focusedSessionOwner?.get()
  return JSON.stringify([owner?.connectionId??state.connectionId.get(),state.profile.get()])
 }
 function key(){return state.focusedStoredSessionId.get()||state.focusedSessionId.get()}
 function isOn(){return key()?enabled.has(JSON.stringify([scope(),key()])):pending===scope()}
 function change(value){
  const id=key()
  if(!id){pending=value?scope():null;submitting=null}
  else {
   submitting=null;pending=null;const k=JSON.stringify([scope(),id]);if(!value)enabled.delete(JSON.stringify([scope(),state.focusedSessionId.get()]));if(value)enabled.add(k);else enabled.delete(k)
   ctx.storage.set('enabled',[...enabled])
  }
  revision.set(revision.get()+1)
 }
 function Toggle(){
  useValue(revision);useValue(state.focusedSessionId);useValue(state.focusedStoredSessionId);useValue(state.connectionId)
  const profile=useValue(state.profile)
  const on=isOn(),title=on?'Persistent on · May use more tokens. Click to turn off for the next message.':'Persistent off · Enable extra review for this chat. May use more tokens.'
  return h('button',{type:'button',title,'aria-label':'Persistent mode','aria-pressed':on,onClick:()=>change(!isOn()),style:{display:'inline-flex',alignItems:'center',justifyContent:'center',gap:5,borderRadius:18,height:28,minWidth:28,padding:on?'0 9px':'0 4px',marginInline:3,color:on?'var(--ui-accent)':'var(--ui-text-secondary)',background:on?'color-mix(in srgb, var(--ui-accent) 14%, transparent)':'transparent',cursor:'pointer'}},h('svg',{width:19,height:19,viewBox:'0 0 24 24',fill:'none','aria-hidden':true},h('path',{d:'M12 12C9 8 7.5 6.8 5.8 6.8a5.2 5.2 0 0 0 0 10.4C10.2 17.2 13.8 6.8 18.2 6.8a5.2 5.2 0 0 1 0 10.4C16.5 17.2 15 16 12 12Z',stroke:'currentColor',strokeWidth:2})),on&&h('span',{style:{fontSize:12,fontWeight:500}},'Persistent'))
 }
 ctx.onEvent('message.start',({session_id})=>{
  if(!session_id||session_id!==state.focusedSessionId.get())return
  if(submitting?.scope===scope()&&Date.now()<submitting.until){submitting=null;change(true)}
  const stored=state.focusedStoredSessionId.get()
  if(stored&&enabled.has(JSON.stringify([scope(),session_id]))&&!isOn())change(true)
 })
 ctx.register({id:'infinity',area:COMPOSER_AREAS.actions,render:()=>h(Toggle)})
 ctx.register({id:'intent',area:COMPOSER_AREAS.middleware,order:900,data:{handler(draft){
  if(!isOn()||typeof draft.text!=='string'||draft.text.trimStart().startsWith('/')||draft.text.endsWith(note))return draft
  if(!key()){submitting={scope:scope(),until:Date.now()+30000};pending=null}
  return {...draft,userText:draft.userText??draft.text,text:draft.text+note}
 }}})
}}