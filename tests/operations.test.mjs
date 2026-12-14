import test from 'node:test';
import assert from 'node:assert/strict';
import { canReview, canAccess, mobileKey, agreedPrice, moneyValue, rejectReleasesPlot } from '../lib/operations-rules.ts';
const agent={key:'staff:a',id:'a',admin:false,manager:false,branchId:'b1'};
const manager={...agent,key:'staff:m',id:'m',manager:true};
test('review requires a different person and a matching parent branch',()=>{
 const entry={submittedBy:'staff:a',branchId:'b1'};
 assert.equal(canReview(agent,entry),false);assert.equal(canReview(manager,entry),true);
 assert.equal(canReview({...manager,branchId:'b2'},entry),false);
 assert.equal(canReview({...manager,key:'staff:a'},entry),false);
 assert.equal(canReview({...manager,admin:true,branchId:null},entry),true);
});
test('agents cannot read another agent financial records, even in the same branch',()=>{
 assert.equal(canAccess(agent,{submittedBy:'staff:other',branchId:'b1'}),false);
 assert.equal(canAccess(manager,{submittedBy:'staff:other',branchId:'b1'}),true);
});
test('mobile identifies customers independently of spacing and Indian prefix',()=>{
 assert.equal(mobileKey('98765 43210'),mobileKey('+91 98765 43210'));
 assert.throws(()=>mobileKey('123'));assert.throws(()=>mobileKey('98765432ab'));
});
test('discounts use exact paise and cannot zero or overrun listed price',()=>{
 assert.equal(agreedPrice('1000.50','0.49'),'1000.01');assert.throws(()=>agreedPrice('100','100'));
 assert.throws(()=>agreedPrice('100','-1'));assert.throws(()=>moneyValue('1.001'));
});
test('only initial payment rejection releases a plot',()=>{
 assert.equal(rejectReleasesPlot(true),true);assert.equal(rejectReleasesPlot(false),false);
});
