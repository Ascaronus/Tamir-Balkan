import test from 'node:test'
import assert from 'node:assert/strict'
import { editorialData } from '../src/lib/seo/editorial-data.ts'
import { reviewedCopy, sourceHash } from '../src/lib/seo/editorial.ts'

test('editorial copy is specific to a route and source revision', () => {
  const path = '/rs/products/crni-polusezonski-sesir'
  assert.equal(reviewedCopy(path, 'Nova kapa', 'Drugačiji model'), undefined)
  assert.equal(reviewedCopy(path, 'Crna prelazna kapa', ''), undefined)
  assert.equal(reviewedCopy('/en/products/new', 'New', 'New description'), undefined)
  assert.equal(sourceHash('A', '<p>Soft   knit</p>'), sourceHash('A', 'Soft knit'))
  assert.notEqual(sourceHash('A', 'Soft knit'), sourceHash('B', 'Soft knit'))
  assert.notEqual(sourceHash('A', 'Soft knit'), sourceHash('A', 'Fine knit'))
})

test('reviewed headings and custom snippets are distinct, localized plain text', () => {
  const headings = new Set(), descriptions = new Set()
  for (const [path, entry] of Object.entries(editorialData)) {
    assert.match(path, /^\/(rs|en)\/(products|catalog)\/[^/?#]+$/)
    assert.match(entry.sourceHash, /^[a-f0-9]{64}$/)
    assert.ok(entry.heading.trim() && !headings.has(entry.heading))
    headings.add(entry.heading)
    if (entry.description) {
      assert.ok(!descriptions.has(entry.description))
      assert.doesNotMatch(entry.description, /[<>]/)
      descriptions.add(entry.description)
    }
  }
})

test('the reviewed Serbian category follows Medusa edits and never leaks into English', () => {
  const description = [
    'Muške kape za hladne i prelazne dane. Uporedite pletene zimske kape, lakše modele za jesen i proleće, kape sa flis postavom i balaklave.',
    'Za nošenje ispod kapuljače pogledajte modele koji prianjaju uz glavu. Ako želite da pokrijete i vrat, pogledajte balaklave.',
    'Na stranici svakog modela možete proveriti sastav, boju i cenu.',
  ].join('\n\n')
  const path = '/rs/catalog/kape'
  assert.equal(reviewedCopy(path, 'Kape', description)?.heading, 'Muške zimske i prelazne kape')
  assert.equal(reviewedCopy(path, 'Kape', description + ' Nova kolekcija.'), undefined)
  assert.equal(reviewedCopy(path, 'Letnje kape', description), undefined)
  assert.equal(reviewedCopy('/en/catalog/hats', 'Kape', description), undefined)
})
