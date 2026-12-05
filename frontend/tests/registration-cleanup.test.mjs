import test from 'node:test'
import assert from 'node:assert/strict'
import {load} from '../test-support/component-harness.mjs'

test('legacy identity registration and direct customer creation cannot bypass OTP',()=>{
 const routes=load('backend/src/api/middlewares.ts',{
  // Administrative grant checks are exercised by the Medusa HTTP integration suite.
  '@medusajs/framework/utils':{ContainerRegistrationKeys:{PG_CONNECTION:"pg_connection"}},
  '../utils/staff-links':{hasCurrentAdminGrant:()=>assert.fail("unexpected admin check on registration")},
  // Chat body-limit handling is covered by backend/tests/tamir-chat-http-errors.test.cjs.
  '../utils/chat/http-errors':{chatBodyErrorHandler:()=>{}},
  '../utils/customer-cart':{protectCustomerCart:()=>{}},
  '../utils/banner-media':{bannerUploadLimit:()=>5*1024*1024},
  '@medusajs/framework/http':{defineMiddlewares:x=>x,authenticate:()=>()=>{}},
  // Catalog middleware is unrelated to the registration guards under test.
  '../utils/catalog-http':{catalogMiddlewares:[]},
  // The login throttle itself is covered by backend/tests/login-rate-limit.integration.cjs.
  '../utils/login-rate-limit':{loginRateLimit:()=>{}},
  // The staging password gate is covered by backend/tests/password-guard.test.cjs.
  './guard':{passwordGuard:(_req,res,next)=>next()},
 }).default.routes
 for(const matcher of ['/auth/customer/:provider/register','/store/customers']) {
  let status,body,next=false
  routes.find(r=>r.matcher===matcher&&r.methods.includes('POST')).middlewares[0]({}, {status(s){status=s;return this},json(b){body=b}},()=>{next=true})
  assert.equal(status,403);assert.equal(body.code,'EMAIL_VERIFICATION_REQUIRED');assert.equal(next,false)
 }
 const throttle=routes.find(r=>r.matcher==='/auth/customer/emailpass')
 assert.equal(throttle.methods.join(','),'POST')
 assert.equal(throttle.middlewares.length,1)
})
for(const failure of [null,'captcha']) test(`code cannot be sent before CAPTCHA; failure=${failure}`,async()=>{
 const calls=[]
 const route=load('backend/src/api/store/registration/start/route.ts',{
  '../../../../utils/registration-code':{registrationEmail:()=> 'test@example.test',issueCode:async(_db,_email,send)=>{calls.push('issue');await send('123456');return {challenge_id:'opaque'}}},
  '../../../../utils/captcha':{verifyCaptcha:async()=>{calls.push('captcha');if(failure)throw Error(failure)},captchaBypassAccepted:()=>false},
  '../../../../utils/review-http':{rateLimit:async()=>calls.push('rate'),reviewDb:()=>({}),reviewFailure:()=>calls.push('rejected')},
  '../../../../utils/registration-email':{sendRegistrationCode:async()=>calls.push('mail')},
 })
 await route.POST({body:{email:'test@example.test',captcha_token:'token'}},{setHeader(){},json:()=>calls.push('response')})
 assert.deepEqual(calls,failure?['rate','captcha','rejected']:['rate','captcha','rate','issue','mail','response'])
})
test('a request the QA CAPTCHA guard accepts sends the code without the provider check',async()=>{
 const calls=[]
 const route=load('backend/src/api/store/registration/start/route.ts',{
  '../../../../utils/registration-code':{registrationEmail:()=> 'qa@example.test',issueCode:async(_db,_email,send)=>{calls.push('issue');await send('123456');return {challenge_id:'opaque'}}},
  '../../../../utils/captcha':{verifyCaptcha:async()=>{calls.push('captcha')},captchaBypassAccepted:()=>true},
  '../../../../utils/review-http':{rateLimit:async()=>calls.push('rate'),reviewDb:()=>({}),reviewFailure:()=>calls.push('rejected')},
  '../../../../utils/registration-email':{sendRegistrationCode:async()=>calls.push('mail')},
 })
 await route.POST({body:{email:'qa@example.test',_qa_captcha_bypass:'qa-token'},headers:{host:'test.tamir.rs'}},{setHeader(){},json:()=>calls.push('response')})
 assert.deepEqual(calls,['rate','rate','issue','mail','response'])
})
