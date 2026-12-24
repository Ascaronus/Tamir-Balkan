import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { load, hooks, find } from '../test-support/component-harness.mjs'

function browser(initial='', navigator={userAgent:'Desktop', platform:'Win32', maxTouchPoints:0}) {
 const jar=new Map(initial.split(';').filter(Boolean).map(x=>x.trim().split('=')))
 const scripts=new Map(), events=new Map(), writes=[]
 let reloads=0
 const location={hostname:'tamir.rs',protocol:'https:',reload(){reloads++}}
 const document={
  get cookie(){return [...jar].map(([k,v])=>`${k}=${v}`).join('; ')},
  set cookie(value){writes.push(value);const [pair]=value.split(';');const [k,v]=pair.split('=');if(value.includes('Max-Age=0'))jar.delete(k);else jar.set(k,v)},
  getElementById:id=>scripts.get(id),
  createElement:()=>({remove(){scripts.delete(this.id)}}),
  head:{appendChild:s=>scripts.set(s.id,s)},
  addEventListener(){},removeEventListener(){},visibilityState:'visible',activeElement:null,
 }
 const window={navigator,location,addEventListener:(k,v)=>events.set(k,v),removeEventListener(){},setInterval(){return 1},clearInterval(){}}
 const globals={window,document,location,localStorage:{setItem(){}},requestAnimationFrame:fn=>fn()}
 const consent=load('frontend/src/lib/privacy/consent.ts',{},globals)
 return {consent,document,window,scripts,writes,events,globals,get reloads(){return reloads}}
}
test('missing, rejected, corrupt and unrelated consent never loads Google',()=>{
 for(const cookie of ['', 'tamir_consent_v1=rejected','tamir_consent_v1=true','other=accepted']) {
  const b=browser(cookie)
  assert.equal(b.consent.startAnalytics(),false)
  assert.equal(b.scripts.size,0)
  assert.equal(b.window.dataLayer,undefined)
 }
})
test('acceptance loads exactly one tag, with advertising disabled',()=>{
 const b=browser()
 assert.equal(b.consent.saveConsent('accepted'),true)
 assert.ok(b.writes[0].includes('Secure'))
 b.consent.startAnalytics();b.consent.startAnalytics()
 assert.equal(b.scripts.size,1)
 const commands=b.window.dataLayer.map(args=>Array.from(args))
 assert.equal(commands[0][2].analytics_storage,'denied')
 assert.equal(commands[0][2].ad_storage,'denied')
 assert.equal(commands[1][2].analytics_storage,'granted')
 assert.equal(commands[0][2].ad_user_data,'denied')
 assert.equal(commands[0][2].ad_personalization,'denied')
 assert.deepEqual(Object.keys(commands[1][2]),['analytics_storage'])
 assert.deepEqual(Array.from(commands, cmd=>cmd[0]),['consent','consent','set','js'])
 assert.equal(commands[2][1].allow_google_signals,false)
 assert.equal(commands[2][1].allow_ad_personalization_signals,false)
 assert.equal(commands[2][1].cookie_expires,180*24*60*60)
 const tag=b.scripts.get('tamir-google-tag')
 assert.equal(tag.src,'https://www.googletagmanager.com/gtm.js?id=G-0L34ZN3ZB6')
 assert.equal(tag.async,true)
 assert.equal(b.window['ga-disable-G-0L34ZN3ZB6'],false)
})
for (const [device, navigator, container, stream] of [
 ['iPhone', { userAgent:'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X)' }, 'GTM-TQ48SHDF', 'G-ET9XYJ90MD'],
 ['iPad', { userAgent:'Mozilla/5.0 (iPad; CPU OS 17_1 like Mac OS X)' }, 'GTM-TQ48SHDF', 'G-ET9XYJ90MD'],
 ['iPadOS desktop mode', { userAgent:'Mozilla/5.0 (Macintosh)', platform:'MacIntel', maxTouchPoints:5 }, 'GTM-TQ48SHDF', 'G-ET9XYJ90MD'],
 ['Android', { userAgent:'Mozilla/5.0 (Linux; Android 14; Pixel 8)' }, 'GTM-MW8MG2BN', 'G-B5KJYTSSCQ'],
 ['Mac', { userAgent:'Mozilla/5.0 (Macintosh)', platform:'MacIntel', maxTouchPoints:0 }, null, null],
 ['Windows touch', { userAgent:'Mozilla/5.0 (Windows NT 10.0)', platform:'Win32', maxTouchPoints:10 }, null, null],
]) {
 test(device + ' enables the main stream and only the matching mobile destination', () => {
  const b=browser('', navigator)
  assert.equal(b.consent.startAnalytics(),false)
  assert.equal(b.scripts.size,0)
  b.consent.saveConsent('accepted')
  b.globals.location.hostname='test.tamir.rs'
  assert.equal(b.consent.startAnalytics(),false)
  assert.equal(b.scripts.size,0)
  b.globals.location.hostname='www.tamir.rs'
  const injected=[]
  const append=b.document.head.appendChild
  b.document.head.appendChild=script=>{
   assert.equal(b.window['ga-disable-G-ET9XYJ90MD'],stream!=='G-ET9XYJ90MD')
   assert.equal(b.window['ga-disable-G-B5KJYTSSCQ'],stream!=='G-B5KJYTSSCQ')
   assert.equal(script.async,true)
   injected.push(new URL(script.src).searchParams.get('id'))
   append(script)
  }
  b.consent.startAnalytics()
  b.consent.startAnalytics()
  assert.deepEqual(injected,container ? ['G-0L34ZN3ZB6',container] : ['G-0L34ZN3ZB6'])
  assert.equal(b.window.dataLayer.filter(item=>item[0]==='js').length,1)
  assert.equal(b.window.dataLayer.filter(item=>item.event==='gtm.js').length,container ? 1 : 0)
  b.consent.saveConsent('rejected')
  b.consent.stopAnalytics()
  assert.equal(b.scripts.size,0)
  for (const id of ['G-0L34ZN3ZB6','G-ET9XYJ90MD','G-B5KJYTSSCQ']) assert.equal(b.window['ga-disable-'+id],true)
  assert.equal(b.consent.startAnalytics(),false)
 })
}
test('saved consent enables the stream on both public hosts',()=>{
 for(const host of ['tamir.rs','www.tamir.rs']) {
  const b=browser('tamir_consent_v1=accepted')
  b.globals.location.hostname=host
  assert.equal(b.consent.startAnalytics(),true)
  assert.equal(b.scripts.size,1)
  assert.equal(b.window['ga-disable-G-0L34ZN3ZB6'],false)
 }
})
test('staging never starts GA4 or clears parent-domain analytics cookies',()=>{
 for(const host of ['test.tamir.rs','test-api.tamir.rs','localhost','127.0.0.1','tamir.rs.example.org']) {
  const b=browser('tamir_consent_v1=accepted; _ga=parent')
  b.globals.location.hostname=host
  assert.equal(b.consent.startAnalytics(),false,host)
  b.consent.stopAnalytics()
  assert.equal(b.scripts.size,0)
  assert.equal(b.window.dataLayer,undefined)
  assert.equal(b.window.gtag,undefined)
  assert.equal(b.writes.length,0)
  assert.ok(b.document.cookie.includes('_ga=parent'))
 }
})
test('withdrawal disables analytics and clears GA cookies without deleting cart or language',()=>{
 const b=browser('tamir_consent_v1=accepted; _ga=old; _ga_0L34ZN3ZB6=old; store_locale=en; session=keep')
 b.consent.startAnalytics()
 b.consent.saveConsent('rejected');b.consent.stopAnalytics()
 assert.equal(b.scripts.size,0)
 assert.equal(b.window['ga-disable-G-0L34ZN3ZB6'],true)
 assert.equal(b.consent.readConsent(b.document.cookie),'rejected')
 assert.ok(b.document.cookie.includes('store_locale=en'))
 assert.ok(b.document.cookie.includes('session=keep'))
 assert.ok(!b.document.cookie.includes('_ga'))
 assert.ok(b.writes.some(w=>w.includes('Domain=tamir.rs')))
 assert.equal(b.consent.startAnalytics(),false)
})
test('blocked cookie storage cannot enable analytics',()=>{
 const b=browser()
 Object.defineProperty(b.document,'cookie',{get:()=>'',set:()=>{throw Error('blocked')}})
 assert.equal(b.consent.saveConsent('accepted'),false)
 assert.equal(b.consent.startAnalytics(),false)
})
function ui(b){
 const h=hooks()
 const c=load('frontend/src/components/privacy/CookieConsent.tsx',{
  react:h.react,'@/components/i18n/LocalizedLink':'Link','@/components/i18n/LocaleProvider':{useTranslations:()=>k=>k},'@/lib/privacy/consent':b.consent,
 },b.globals)
 return {h,render:()=>h.render(()=>c.CookieConsent())}
}
test('first visit offers equal accept/reject actions; rejection persists without loading tag',async()=>{
 const b=browser(),{h,render}=ui(b)
 render();await h.flush();let tree=render()
 const reject=find(tree,n=>n.type==='button'&&n.props.children==='cookies.reject')
 const accept=find(tree,n=>n.type==='button'&&n.props.children==='cookies.accept')
 assert.equal(reject.props.className,accept.props.className)
 reject.props.onClick()
 assert.equal(render(),null)
 assert.equal(b.consent.readConsent(b.document.cookie),'rejected')
 assert.equal(b.scripts.size,0)
})
test('saved acceptance can be reopened and withdrawn, removing executed analytics via reload',async()=>{
 const b=browser('tamir_consent_v1=accepted'),{h,render}=ui(b)
 render();await h.flush();assert.equal(render(),null)
 b.events.get('tamir:cookie-settings')()
 find(render(),n=>n.type==='button'&&n.props.children==='cookies.reject').props.onClick()
 assert.equal(b.reloads,1)
 assert.equal(b.consent.readConsent(b.document.cookie),'rejected')
 assert.equal(b.scripts.size,0)
})
test('withdrawal in another tab stops analytics in this tab',async()=>{
 const b=browser('tamir_consent_v1=accepted'),{h,render}=ui(b)
 render();await h.flush()
 b.consent.saveConsent('rejected')
 b.events.get('storage')({key:'tamir_consent_sync'})
 assert.equal(b.reloads,1)
 assert.equal(b.scripts.size,0)
})
test('root layout cannot load a second unconditional Google tag',()=>{
 const text=readFileSync(new URL('../src/app/layout.tsx',import.meta.url),'utf8')
 assert.ok(!text.includes('googletagmanager.com'))
 assert.ok(!text.includes("gtag("))
 assert.equal(text.split('<CookieConsent />').length-1,1)
})
test('incomplete seller details cannot publish final terms',()=>{
 const m=load('frontend/src/lib/legal/seller.ts',{}, {process:{env:{TAMIR_TERMS_PUBLISHED:'true'}}})
 assert.equal(m.getSeller().published,false)
})
