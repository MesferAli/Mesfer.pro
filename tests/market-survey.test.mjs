import test from 'node:test'
import assert from 'node:assert/strict'
import {questions,validate} from '../src/lib/market-survey.ts'
const valid=()=>Object.fromEntries(questions.filter(q=>q.options).map(q=>[q.id,q.max?[q.options[0]]:q.options[0]]))
test('all required answers are accepted; free text optional',()=>assert.ok(validate(valid())))
test('reject incomplete or nonobject answers',()=>{assert.equal(validate({}),null);assert.equal(validate(null),null);assert.equal(validate([]),null)})
test('reject invented single-choice values',()=>assert.equal(validate({...valid(),sector:'invented'}),null))
test('reject repeated and excessive multi-choice values',()=>{const q=questions.find(q=>q.id==='priorities');assert.equal(validate({...valid(),priorities:[q.options[0],q.options[0]]}),null);assert.equal(validate({...valid(),priorities:q.options.slice(0,4)}),null)})
test('reject unknown mixed with substantive answer',()=>{const q=questions.find(q=>q.id==='priorities');assert.equal(validate({...valid(),priorities:[q.options[0],q.options.at(-1)]}),null)})
test('allow unknown alone',()=>{const q=questions.find(q=>q.id==='priorities');assert.ok(validate({...valid(),priorities:[q.options.at(-1)]}))})
test('reject oversized or nonstring comment',()=>{assert.equal(validate({...valid(),outlook:'a'.repeat(1001)}),null);assert.equal(validate({...valid(),outlook:42}),null)})
test('discard extraneous fields',()=>assert.equal(validate({...valid(),email:'not collected'}).email,undefined))
