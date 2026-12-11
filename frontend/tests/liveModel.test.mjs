import test from 'node:test'
import assert from 'node:assert/strict'
import { displayError,invoiceView,quoteView,recoveryState,walletData } from '../src/features/transactions/model/transactionModel.js'

test('cache, wallet rejection and missing hash do not establish chain failure or release guard',()=>{
  const ref={phase:'wallet_rejected'}
  for(const row of [null,{status:'Pending'},{status:'Unknown',error_category:'wallet_rejected_unverified'}]) {
    assert.equal(recoveryState(ref,row).blocked,true)
    assert.equal(recoveryState(ref,row).terminal,false)
  }
  assert.equal(recoveryState(ref,{status:'Failed'}).terminal,true)
  assert.equal(recoveryState(ref,{status:'Success'}).blocked,false)
})
test('live view retains historical payment rather than a current quote',()=>{
  const row={invoiceId:'9007199254740993',originalAmount:'120.00',paidAmount:'108.00',discountAmount:'12.00',status:'Withdrawn'}
  const model=invoiceView(row,{chainId:11155111,contracts:{PaymentGateway:{address:'gateway'}}})
  assert.equal(model.id,row.invoiceId);assert.equal(model.actualPaid,'108.00');assert.equal(model.status,'Withdrawn')
  assert.equal(quoteView([12000n,1200n,10800n,1000n]).paidRaw,'10800')
  assert.throws(()=>quoteView([12000n,1200n,10800n,1234n]))
  assert.throws(()=>quoteView([12000n,1200n,11000n,1000n]))
})
test('provider exception contents never appear in UI errors',()=>{
  const message=displayError(Error('https://secret:password@rpc.invalid'))
  assert.equal(message.includes('password'),false)
  assert.match(displayError({code:'auth_required'}),/chưa được xác thực/)
})

test('wallet list rejects foreign gateway, wallet and terminal attempts rather than rendering stale data',()=>{
  const address='0x'+'11'.repeat(20), gateway='0x'+'aa'.repeat(20)
  const manifest={chainId:11155111,contracts:{PaymentGateway:{address:gateway}}}
  const pending={chain_id:11155111,gateway_address:gateway,wallet_address:address,status:'Unknown',operation:'pay'}
  assert.equal(walletData([],[pending],address,manifest).unresolved.length,1)
  for(const change of [{chain_id:31337},{wallet_address:'0x'+'22'.repeat(20)},{status:'Success'},{gateway_address:'0x'+'bb'.repeat(20)}]){
    assert.throws(()=>walletData([],[{...pending,...change}],address,manifest))
  }
})
