import * as editorial from '../src/lib/seo/editorial.ts'
import { productMetaDescription } from '../src/lib/seo/description.ts'
import test from "node:test"
import assert from "node:assert/strict"
import { createRequire } from "node:module"
import { siteUrl, serializeJsonLd, languageAlternates, hostBlocksSearchEngines, ROBOTS_NOINDEX_TAG } from "../src/lib/seo.ts"
import { categoryHandle, categoryPath, categoryRedirectPath } from "../src/lib/store/category-url.ts"
import { queryText, normalizeCatalogQuery } from "../src/lib/store/search-params.ts"
const { resolveRouteData } = createRequire(import.meta.url)("next/dist/build/webpack/loaders/metadata/resolve-route-data.js")
const noindexOff = async () => false
const noindexOn = async () => true


test("structured data cannot close the script element", () => {
  const input = { name: "</script><script>alert(1)</script>" }
  const encoded = serializeJsonLd(input)
  assert.equal(encoded.includes("<"), false)
  assert.deepEqual(JSON.parse(encoded), input)
})
test("product descriptions preserve complete copy and summarize imported specifications", () => {
  const copy = "<p>Soft black hat.</p><p>" + "Long description ".repeat(15) + ".</p>"
  assert.equal(productMetaDescription(copy, "Black hat", "en"), "Soft black hat.")
  const specs = "Model: Winter hat. Color: Black. Composition: 100% acrylic. Features: A warm hat."
  assert.equal(productMetaDescription(specs, "Black hat", "en"), "Black hat. Composition: 100% acrylic. Delivery across Serbia.")
  assert.equal(productMetaDescription("", "Crna kapa", "sr"), "Crna kapa. Dostava širom Srbije.")
})
test("canonical URLs use the public storefront origin", () => {
  const old = process.env.NEXT_PUBLIC_SITE_URL
  try {
    process.env.NEXT_PUBLIC_SITE_URL = "https://tamir.rs/"
    assert.equal(siteUrl("/rs/products/suit"), "https://tamir.rs/rs/products/suit")
  } finally {
    if (old === undefined) delete process.env.NEXT_PUBLIC_SITE_URL
    else process.env.NEXT_PUBLIC_SITE_URL = old
  }
})

import { load, find } from '../test-support/component-harness.mjs'
import { localizedPath } from '../src/lib/i18n/paths.ts'
import * as catalogSeo from '../src/lib/seo/catalog.ts'
function seoForHost(host) {
 return load('frontend/src/lib/seo.ts', {
  'next/headers': { headers: async () => new Headers({ host, 'x-forwarded-proto': 'https' }) },
  './i18n/paths': { localizedPath },
 })
}
test('SEO URLs cannot leak staging or local build configuration',()=>{
 const previous=process.env.NEXT_PUBLIC_SITE_URL
 try {
  for(const origin of ['https://test.tamir.rs','https://localhost:3000','https://www.tamir.rs','broken','']) {
   process.env.NEXT_PUBLIC_SITE_URL=origin
   assert.equal(siteUrl('/rs/catalog?page=2'),'https://tamir.rs/rs/catalog?page=2')
   assert.equal(languageAlternates('/rs','en').canonical,'https://tamir.rs/en')
  }
  assert.throws(()=>siteUrl('//test.tamir.rs/rs'),/public storefront/)
 } finally {
  if(previous===undefined)delete process.env.NEXT_PUBLIC_SITE_URL
  else process.env.NEXT_PUBLIC_SITE_URL=previous
 }
})
test('host robots excludes staging without opening private production pages',async()=>{
 for(const host of ['test.tamir.rs','test-api.tamir.rs','api.tamir.rs']) {
  const seo=seoForHost(host)
  for(const index of [true,false]) {
   const robots=await seo.pageRobots(index)
   assert.equal(robots.index,false);assert.equal(robots.follow,false);assert.equal(robots.nosnippet,true)
  }
 }
 for(const host of ['tamir.rs','www.tamir.rs']) {
  const seo=seoForHost(host)
  assert.equal((await seo.pageRobots()).index,true)
  assert.equal((await seo.pageRobots(false)).index,false)
 }
})
test('root and public legal metadata do not advertise staging as indexable',async()=>{
 const seo=seoForHost('test.tamir.rs')
 const root=load('frontend/src/app/layout.tsx',{
  '@/lib/seo':seo,'@/components/privacy/CookieConsent':{},'next/font/google':{Manrope:()=>({variable:'font'})},
  '@/components/i18n/LocaleProvider':{},'@/components/store/StoreProviders':{},
  '@/lib/i18n/server':{getLocale:async()=> 'sr'},'@/lib/i18n/messages':{getMessages:()=>({meta:{title:'TAMIR',description:'Shop'}})},'./globals.css':{},
 })
 assert.equal((await root.generateMetadata()).robots.index,false)
 for(const [page,key] of [['privacy','privacyPolicy'],['terms','terms'],['cookies','cookiePolicy']]) {
  const legalPage=load(`frontend/src/app/${page}/page.tsx`,{
   '@/lib/seo':seo,'@/components/i18n/LocalizedLink':'Link','@/components/store/StoreShell':{},'@/components/privacy/CookieConsent':{},
   '@/lib/i18n/server':{getTranslations:async()=>({locale:'en'})},'@/lib/legal/content':{[key]:{en:{title:page}}},
  })
  const metadata=await legalPage.generateMetadata()
  assert.equal(metadata.robots.index,false)
  assert.equal(metadata.alternates.canonical,'https://tamir.rs/en/'+page)
  assert.equal(metadata.openGraph.url,metadata.alternates.canonical)
  assert.equal(metadata.twitter.title,page)
 }
})
import * as fetchTimeout from '../src/lib/store/fetch-timeout.ts'
const catalog = load('frontend/src/lib/store/catalog.ts', {
 '@/lib/medusa': {}, '@/lib/i18n/config': {}, './search-params': { queryText }, './fetch-timeout': fetchTimeout,
})
test('public legal pages explicitly allow indexing',async()=>{
 for(const [page,contentKey] of [['privacy','privacyPolicy'],['terms','terms'],['cookies','cookiePolicy']]) {
  const moduleUnderTest=load(`frontend/src/app/${page}/page.tsx`,{
   '@/components/i18n/LocalizedLink':'Link','@/components/store/StoreShell':{},'@/components/privacy/CookieConsent':{},
   '@/lib/i18n/server':{getTranslations:async()=>({locale:'en'})},
   '@/lib/legal/content':{[contentKey]:{en:{title:page}}},'@/lib/seo':seoForHost('tamir.rs'),
  })
  const metadata=await moduleUnderTest.generateMetadata()
  assert.equal(metadata.robots.index,true)
  assert.equal(metadata.alternates.canonical,siteUrl('/en/'+page))
  assert.equal(metadata.openGraph.url,metadata.alternates.canonical)
 }
})
test('private shopping and account pages retain noindex',()=>{
 for(const page of ['account','cart','checkout','order']) {
  const {metadata}=load(`frontend/src/app/[countryCode]/${page}/layout.tsx`)
  assert.equal(metadata.robots.index,false)
 }
})
test('sitemap includes public legal pages and products but no private routes',async()=>{
 const sitemap=load('frontend/src/app/sitemap.ts',{
  '@/lib/seo':{siteUrl,languageAlternates,blocksSearchEngines:noindexOff},'@/lib/store/products':{listProductsByCountry:async()=>({products:[{handle:'test-tie'}],count:1})},
  '@/lib/store/categories':{listStoreProductCategories:async()=>[]},
  '@/lib/store/category-url':{categoryPath},
 }).default
 const entries=await sitemap()
 assert.deepEqual(Array.from(entries,e=>e.url),['/rs','/en','/cookies','/en/cookies','/privacy','/en/privacy','/terms','/en/terms','/rs/products/test-tie'].map(p=>siteUrl(p)))
})


test('robots allows reading noindex HTML while retaining the API crawl restriction',async()=>{
 const rules=await load('frontend/src/app/robots.ts',{'@/lib/seo':{siteUrl,languageAlternates,blocksSearchEngines:noindexOff}}).default()
 assert.deepEqual(Array.from(rules.rules.disallow),['/api/'])
 assert.equal(rules.sitemap,siteUrl('/sitemap.xml'))
})
test('staging robots keeps crawling open but publishes no sitemap',async()=>{
 const rules=await load('frontend/src/app/robots.ts',{'@/lib/seo':{siteUrl,languageAlternates,blocksSearchEngines:noindexOn}}).default()
 assert.equal(rules.rules.allow,'/')
 assert.equal(rules.rules.disallow,undefined)
 assert.equal('sitemap' in rules,false)
})
test('staging sitemap is empty',async()=>{
 const sitemap=load('frontend/src/app/sitemap.ts',{
  '@/lib/seo':{siteUrl,languageAlternates,blocksSearchEngines:noindexOn},
  '@/lib/store/categories':{listStoreProductCategories:async()=>[]},
  '@/lib/store/products':{listProductsByCountry:async()=>({products:[],count:0})},
  '@/lib/store/category-url':{categoryPath},
 }).default
 const entries=await sitemap()
 assert.equal(entries.length,0)
})
test('only public production hosts may be indexed',()=>{
 for(const host of ['tamir.rs','www.tamir.rs'])
  assert.equal(hostBlocksSearchEngines(host,'https:'),false,host)
 // Чужой домен источника фида Rozetka не даёт права индексировать то, что отвечает на нашем стенде.
 for(const host of ['api.tamir.rs','test.tamir.rs','test-api.tamir.rs','tamir.ua','www.tamir.ua','tamir-staging.local','','..','192.168.1.143'])
  assert.equal(hostBlocksSearchEngines(host,'https:'),true,JSON.stringify(host))
 assert.equal(hostBlocksSearchEngines('localhost','http:'),false)
 assert.equal(hostBlocksSearchEngines('localhost',null),false)
 assert.equal(hostBlocksSearchEngines('tamir.localhost',undefined),false)
 assert.equal(hostBlocksSearchEngines('127.0.0.1','http:'),false)
 assert.equal(hostBlocksSearchEngines('localhost','https:'),true)
 // Смоук стенда стучится на loopback без x-forwarded-proto: ответы должны совпадать
 // с ответами публичного test-хоста, иначе проверка перестает что-то значить.
 assert.equal(hostBlocksSearchEngines('127.0.0.1',null),true)
 assert.equal(hostBlocksSearchEngines('127.0.0.1',undefined),true)
 assert.equal(hostBlocksSearchEngines('192.168.1.143',undefined),true)
 assert.equal(ROBOTS_NOINDEX_TAG.includes('noindex'),true)
})

test('sitemap includes populated categories and pagination with canonical URLs, excluding empty categories and resources',async()=>{
 const sitemap=load('frontend/src/app/sitemap.ts',{
  '@/lib/seo':{siteUrl,languageAlternates,blocksSearchEngines:noindexOff},
  '@/lib/store/categories':{listStoreProductCategories:async()=>[{id:'hats',handle:'hats',category_children:[{id:'scarves',handle:'Scarves'}]},{id:'scarves',handle:'Scarves'},{id:'empty',handle:'empty'}]},
  '@/lib/store/category-url':{categoryPath},
  '@/lib/store/products':{listProductsByCountry:async args=>args.categoryId?{products:[],count:{hats:27,scarves:6,empty:0}[args.categoryId]}:{products:Array.from({length:33},(_,i)=>({handle:'item-'+i})),count:33}},
 }).default
 const xml=resolveRouteData(await sitemap(),'sitemap')
 assert.ok(!/&(?!amp;|lt;|gt;|quot;|apos;)/.test(xml),'sitemap XML must escape query separators')
 const urls=Array.from(xml.matchAll(/<loc>(.*?)<\/loc>/g),match=>match[1].replace(/&amp;/g,'&'))
 assert.equal(urls.length,49);assert.equal(new Set(urls).size,49)
 for(const path of ['/rs/catalog?page=2','/rs/catalog/hats','/rs/catalog/hats?page=2','/rs/catalog/Scarves'])assert.ok(urls.includes(siteUrl(path)))
 assert.ok(!urls.some(url=>/empty|v_id|rozetka-|robots|sitemap|woff|account|sort=|category_id=/.test(url)))
})
function catalogPage({category={id:'pcat_hats',name:'Kape',handle:'hats'},count=27,initial=undefined,locale='sr',host='tamir.rs'}={}) {
 return load('frontend/src/app/[countryCode]/catalog/page.tsx',{
  '@/components/banners/HomepageBanners': { HomepageBanners: 'HomepageBanners' },
  '@/lib/store/banners': { homepageBanners: async () => ({ banners: [], autoplay: true, interval: 6000 }) },
  'next/image':{},'@/components/i18n/LocalizedLink':{},'next/navigation':{notFound:()=>{throw Error('NOT_FOUND')},permanentRedirect:location=>{throw Object.assign(Error('REDIRECT'),{location})}},
  '@/lib/reviews/server':{reviewSummaries:async()=>({})},'@/lib/store/search-params':{normalizeCatalogQuery,queryText},
  '@/lib/store/catalog':{...catalog,fetchCatalog:async()=>initial},'@/lib/store/regions':{getRegionByCountry:async()=>initial===undefined?null:{id:'reg_rs'}},
  '@/lib/store/categories':{getStoreProductCategoryById:async()=>category,getStoreProductCategoryByHandle:async()=>category,listStoreProductCategories:async()=>category?[category]:[]},
  '@/lib/store/category-url':{categoryHandle,categoryPath,categoryRedirectPath},
  '@/lib/store/products':{listProductsByCountry:async()=>({products:[],count})},
  '@/components/store/StoreShell':{StoreShell:'StoreShell'},'@/components/store/CatalogClient':{CatalogClient:'CatalogClient'},
  '@/lib/i18n/server':{getTranslations:async()=>({locale,t:()=> 'Katalog'})},'@/lib/seo':seoForHost(host),'@/lib/seo/editorial':editorial,'@/lib/seo/catalog':catalogSeo,
 })
}
test('catalog metadata indexes populated categories and preserves the canonical without variant, sort and filter parameters',async()=>{
 const page=catalogPage()
 const params=Promise.resolve({countryCode:'rs',categoryHandle:'hats'})
 let result=await page.generateMetadata({params,searchParams:Promise.resolve({sort:'price_desc',color:'black'})})
 assert.equal(result.robots.index,true);assert.equal(result.robots.follow,true)
 assert.equal(result.alternates.canonical,siteUrl('/rs/catalog/hats'))
 assert.match(result.description,/Kape/)
 result=await page.generateMetadata({params,searchParams:Promise.resolve({page:'2'})})
 assert.equal(result.alternates.canonical,siteUrl('/rs/catalog/hats?page=2'))
 assert.match(result.title,/Strana 2$/)
 result=await page.generateMetadata({searchParams:Promise.resolve({sort:'newest'})})
 assert.equal(result.robots.index,true);assert.equal(result.alternates.canonical,siteUrl('/rs'))
})
test('empty categories and internal search stay noindex, populated categories become indexable, and unknown categories are 404',async()=>{
 const empty=await catalogPage({count:0}).generateMetadata({params:Promise.resolve({categoryHandle:'hats'}),searchParams:Promise.resolve({})})
 assert.equal(empty.robots.index,false);assert.equal(empty.robots.follow,true)
 const search=await catalogPage().generateMetadata({searchParams:Promise.resolve({q:'kapa'})})
 assert.equal(search.robots.index,false)
 await assert.rejects(catalogPage({category:null}).generateMetadata({searchParams:Promise.resolve({category_id:'invalid'})}),/NOT_FOUND/)
 await assert.rejects(catalogPage({category:null}).generateMetadata({params:Promise.resolve({categoryHandle:'invalid'}),searchParams:Promise.resolve({})}),/NOT_FOUND/)
})

test('legacy category URLs permanently redirect and preserve repeated filters and pagination',async()=>{
 const props={params:Promise.resolve({countryCode:'rs'}),searchParams:Promise.resolve({category_id:'pcat_hats',size:['42,5','50'],color:['black','white'],sort:'price_asc',page:'2'})}
 for(const action of [catalogPage().default,catalogPage().generateMetadata]) {
  await assert.rejects(action(props),error=>{
   assert.equal(error.message,'REDIRECT')
   const target=new URL(error.location,'https://tamir.rs')
   assert.equal(target.pathname,'/rs/catalog/hats')
   assert.equal(target.searchParams.has('category_id'),false)
   assert.deepEqual(target.searchParams.getAll('size'),['42,5','50'])
   assert.deepEqual(target.searchParams.getAll('color'),['black','white'])
   assert.equal(target.searchParams.get('page'),'2')
   assert.equal(target.searchParams.get('sort'),'price_asc')
   return true
  })
 }
})
test('new category handles resolve to the internal category ID and keep the active menu selection',async()=>{
 const page=catalogPage({category:{id:'pcat_new',name:'Jackets',handle:'winter-jackets'}})
 const tree=await page.default({params:Promise.resolve({countryCode:'rs',categoryHandle:'winter-jackets'}),searchParams:Promise.resolve({size:'50'})})
 assert.equal(tree.props.activeCategoryId,'pcat_new')
 const client=find(tree,node=>node.type==='CatalogClient')
 assert.equal(client.props.selection.category_id,'pcat_new')
 assert.equal(client.props.selection.size[0],'50')
 assert.equal(client.props.basePath,'/rs/catalog/winter-jackets')
})
test('category handles are encoded as a single path segment and an ID query cannot override the path category',async()=>{
 assert.equal(categoryPath({id:'id',handle:'Šalovi & kape'}),'/rs/catalog/%C5%A0alovi%20%26%20kape')
 await assert.rejects(catalogPage().default({params:Promise.resolve({countryCode:'rs',categoryHandle:'hats'}),searchParams:Promise.resolve({category_id:'another',q:'cap'})}),error=>error.location==='/rs/catalog/hats?q=cap')
})

test('localized categories use distinct canonical URLs and redirect old handles without losing filters',async()=>{
 const category={id:'hat',name:'Kape',handle:'hats',metadata:{category_handles:{sr:'kape',en:'hats'}}}
 assert.equal(categoryPath(category,'sr'),'/rs/catalog/kape')
 assert.equal(categoryPath(category,'en'),'/en/catalog/hats')
 const page=catalogPage({category})
 await assert.rejects(page.default({params:Promise.resolve({countryCode:'rs',categoryHandle:'hats'}),searchParams:Promise.resolve({size:['S','M'],page:'2'})}),error=>error.location==='/rs/catalog/kape?size=S&size=M&page=2')
 const metadata=await page.generateMetadata({params:Promise.resolve({countryCode:'rs',categoryHandle:'kape'}),searchParams:Promise.resolve({page:'2',sort:'newest'})})
 assert.equal(metadata.alternates.canonical,siteUrl('/rs/catalog/kape?page=2'))
 assert.equal(metadata.alternates.languages.en,siteUrl('/en/catalog/hats?page=2'))
 assert.equal(metadata.alternates.languages.sr,metadata.alternates.canonical)
})

test('pagination beyond available results is not found, without treating API failures or an empty first page as removal',async()=>{
 const props=(locale,page)=>({params:Promise.resolve({countryCode:locale==='sr'?'rs':'en'}),searchParams:Promise.resolve({page:String(page)})})
 for(const locale of ['sr','en']) {
  for(const count of [0,23,24]) {
   const page=catalogPage({locale,initial:{count,products:[]}})
   await assert.rejects(page.default(props(locale,2)),/NOT_FOUND/)
  }
  const page=catalogPage({locale,initial:{count:25,products:[{id:'last'}]}})
  const tree=await page.default(props(locale,2))
  assert.equal(find(tree,n=>n.type==='CatalogClient').props.initial.count,25)
  await catalogPage({locale,initial:{count:0,products:[]}}).default(props(locale,1))
  await catalogPage({locale,initial:null}).default(props(locale,2))
 }
})

test('populated catalog metadata cannot override staging noindex',async()=>{
 const metadata=await catalogPage({host:'test.tamir.rs'}).generateMetadata({params:Promise.resolve({categoryHandle:'hats'}),searchParams:Promise.resolve({})})
 assert.equal(metadata.robots.index,false)
 assert.equal(metadata.alternates.canonical,'https://tamir.rs/rs/catalog/hats')
})

test('category pages publish merchant copy as visible text, meta description and collection structured data',async()=>{
  const category={id:'pcat_poj',name:'Pojačanja',handle:'pojacanja',description:'Pojačanja za svaki dan: buff maramice i balaklave.\n\nBoje, veličine i dostava širom Srbije.'}
  const initial={count:2,products:[{handle:'crna-kapa-buff-balaklava'},{handle:'muski-crni-buff-sa-flisom'}]}
  const page=catalogPage({category,initial})
  const tree=await page.default({params:Promise.resolve({countryCode:'rs',categoryHandle:'pojacanja'}),searchParams:Promise.resolve({})})
  const intro=find(tree,n=>n.props?.className==='catalog-seo-intro')
  assert.deepEqual(Array.from(intro.props.children,p=>p.props.children),['Pojačanja za svaki dan: buff maramice i balaklave.','Boje, veličine i dostava širom Srbije.'])
  const script=find(tree,n=>n.type==='script'&&n.props?.type==='application/ld+json')
  const data=JSON.parse(script.props.dangerouslySetInnerHTML.__html)
  const collection=data.find(node=>node['@type']==='CollectionPage')
  assert.equal(collection.name,'Pojačanja')
  assert.equal(collection.url,siteUrl('/rs/catalog/pojacanja'))
  assert.deepEqual(Array.from(collection.mainEntity.itemListElement,item=>item.item),[siteUrl('/rs/products/crna-kapa-buff-balaklava'),siteUrl('/rs/products/muski-crni-buff-sa-flisom')])
  const breadcrumb=data.find(node=>node['@type']==='BreadcrumbList')
  assert.equal(breadcrumb.itemListElement[breadcrumb.itemListElement.length-1].item,siteUrl('/rs/catalog/pojacanja'))
  const metadata=await page.generateMetadata({params:Promise.resolve({countryCode:'rs',categoryHandle:'pojacanja'}),searchParams:Promise.resolve({})})
  assert.equal(metadata.description,'Pojačanja za svaki dan: buff maramice i balaklave. Boje, veličine i dostava širom Srbije.')
})
test('category structured data marks every ListItem with item and name, never url',()=>{
  const [collection,breadcrumb]=catalogSeo.categoryJsonLd({
    name:'Pojačanja',description:'Pojačanja za svaki dan.',url:siteUrl('/rs/catalog/pojacanja'),locale:'sr',
    products:[{handle:'crna-kapa',title:'Crna kapa'},{handle:'muski-buff',title:"Men's buff",metadata:{i18n:{sr:{title:'Muški buff'}}}},{title:'bez handle'}],
    homeLabel:'Početna',
  })
  const listItems=[...collection.mainEntity.itemListElement,...breadcrumb.itemListElement]
  assert.equal(listItems.length,4)
  assert.deepEqual(Array.from(collection.mainEntity.itemListElement,item=>item.name),['Crna kapa','Muški buff'])
  assert.deepEqual(Array.from(collection.mainEntity.itemListElement,item=>item.position),[1,2])
  for(const item of listItems) {
    assert.equal(item['@type'],'ListItem')
    assert.ok(Number.isSafeInteger(item.position)&&item.position>0)
    assert.ok(item.name.trim(),'Google reports a missing name when a ListItem has none')
    assert.match(item.item,/^https:\/\/tamir\.rs\/\S+$/,'Google reports a missing item when ListItem has no item')
    assert.equal(item.url,undefined,'a url key is ignored by Google and leaves the page invalid')
  }
  assert.deepEqual(Array.from(breadcrumb.itemListElement,item=>item.item),[siteUrl('/rs'),siteUrl('/rs/catalog/pojacanja')])
})
test('category structured data and visible intro are skipped without a resolved category',async()=>{
  const tree=await catalogPage({category:null,initial:{count:3,products:[]}}).default({params:Promise.resolve({countryCode:'rs'}),searchParams:Promise.resolve({})})
  assert.equal(find(tree,n=>n.props?.className==='catalog-seo-intro'),null)
  const website=JSON.parse(find(tree,n=>n.type==='script').props.dangerouslySetInnerHTML.__html)
  assert.equal(website['@type'],'WebSite')
  assert.equal(website.publisher.logo,siteUrl('/tamir-logo.png'))
  for(const query of [{q:'kapa'},{page:'2'}]) {
    const results=await catalogPage({category:null}).default({params:Promise.resolve({countryCode:'rs'}),searchParams:Promise.resolve(query)})
    assert.equal(find(results,n=>n.type==='script'),null)
  }
})
test('template meta survives only when the category has no usable description',async()=>{
  assert.equal(catalogSeo.categoryMetaDescription({description:'Kape'},'Kape — TAMIR kolekcija.'),'Kape — TAMIR kolekcija.')
  assert.equal(catalogSeo.categoryMetaDescription({description:'   '},'fallback text'),'fallback text')
  const long='reč '.repeat(200)
  const trimmed=catalogSeo.categoryMetaDescription({description:long},'fallback text')
  assert.equal(trimmed,'fallback text')
  assert.equal(catalogSeo.categoryMetaDescription({description:'Muške kape za hladne dane. '+long},'fallback text'),'Muške kape za hladne dane.')
  assert.deepEqual(catalogSeo.categoryIntroParagraphs('prvi\n\n\n drugi\r\n treći'),['prvi','drugi\n treći'])
})
