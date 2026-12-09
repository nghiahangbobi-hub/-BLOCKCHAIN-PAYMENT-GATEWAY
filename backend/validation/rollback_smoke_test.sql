-- Run on a development database as migration administrator after 003.
-- All sample data rolls back. This is not a full concurrency or E2E test.
BEGIN;
DO $$
DECLARE
  c bigint := 11155111;
  g text := '0x' || repeat('a',40);
  m text := '0x' || repeat('b',40);
  d uuid;
  r uuid;
  wrong_id uuid := gen_random_uuid();
  inv text := (1000000000000000000000000000000000000000000::numeric + floor(random()*1000000000000)::bigint)::text;
  h text := '0x' || replace(gen_random_uuid()::text,'-','') || repeat('a',32);
  n text := replace(gen_random_uuid()::text,'-','');
  t timestamptz := now();
  changed integer;
BEGIN
  IF NOT bpg_is_invoice_id('1') OR bpg_is_invoice_id('01') OR bpg_is_invoice_id('0') OR bpg_is_invoice_id('a') OR bpg_is_invoice_id('115792089237316195423570985008687907853269984665640564039457584007913129639936') THEN
    RAISE EXCEPTION 'FAIL invoice ID validation';
  END IF;
  INSERT INTO bpg_invoice_drafts(chain_id,gateway_address,merchant_address,order_id,items,total_amount,exchange_rate)
    VALUES(c,g,m,'phase3-test-'||n,'[{"name":"test","quantity":"1","unit_price":"120.00"}]',120,25000) RETURNING draft_id INTO d;
  INSERT INTO bpg_transaction_attempts(chain_id,gateway_address,draft_id,wallet_address,operation,status)
    VALUES(c,g,d,m,'create','Pending');
  INSERT INTO bpg_invoice_index(chain_id,gateway_address,invoice_id,draft_id,merchant_address,order_id,original_amount,observed_status,observed_block,create_tx_hash,created_at)
    VALUES(c,g,inv,d,m,'phase3-test-'||n,120,'Unpaid',1,h,t);
  INSERT INTO bpg_verified_payments(chain_id,gateway_address,invoice_id,tx_hash,log_index,block_number,block_hash,payment_decimals,original_amount,discount_amount,paid_amount)
    VALUES(c,g,inv,h,0,2,h,2,120,12,108);
  INSERT INTO bpg_receipt_handoffs(chain_id,gateway_address,invoice_id) VALUES(c,g,inv);
  INSERT INTO bpg_receipts(chain_id,gateway_address,invoice_id,receipt_cid,completed_at)
    VALUES(c,g,inv,'test-placeholder-cid',t) RETURNING receipt_id INTO r;
  BEGIN
    INSERT INTO bpg_receipts(chain_id,gateway_address,invoice_id) VALUES(c,g,inv);
    RAISE EXCEPTION 'FAIL duplicate Receipt accepted';
  EXCEPTION WHEN unique_violation THEN NULL; END;
  BEGIN
    UPDATE bpg_receipt_handoffs SET receipt_id_ref=wrong_id, receipt_cid_ref='test-placeholder-cid', completed_at=t
      WHERE (chain_id,gateway_address,invoice_id)=(c,g,inv);
    RAISE EXCEPTION 'FAIL invalid receipt ACK accepted';
  EXCEPTION WHEN foreign_key_violation THEN NULL; END;
  UPDATE bpg_receipt_handoffs SET receipt_id_ref=r,receipt_cid_ref='test-placeholder-cid',completed_at=t
    WHERE (chain_id,gateway_address,invoice_id)=(c,g,inv);
  INSERT INTO bpg_auth_nonces(nonce,wallet_address,chain_id,domain,uri,issued_at,expires_at)
    VALUES(n,m,c,'test.invalid','https://test.invalid',t,t+interval '5 minutes');
  UPDATE bpg_auth_nonces SET consumed_at=t WHERE nonce=n AND consumed_at IS NULL AND expires_at>t;
  GET DIAGNOSTICS changed=ROW_COUNT;
  IF changed<>1 THEN RAISE EXCEPTION 'FAIL first nonce consumption'; END IF;
  UPDATE bpg_auth_nonces SET consumed_at=t WHERE nonce=n AND consumed_at IS NULL AND expires_at>t;
  GET DIAGNOSTICS changed=ROW_COUNT;
  IF changed<>0 THEN RAISE EXCEPTION 'FAIL nonce replay'; END IF;
  RAISE NOTICE 'PASS basic invoice identity, draft/index, duplicate receipt, ACK and nonce smoke checks (rollback)';
END $$;
ROLLBACK;
