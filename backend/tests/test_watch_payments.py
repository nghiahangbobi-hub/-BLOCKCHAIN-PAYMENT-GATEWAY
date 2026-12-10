from unittest.mock import MagicMock

import pytest
from hexbytes import HexBytes
from web3.datastructures import AttributeDict

from app.payment_store import PaymentCheckpoint
from app.payment_verification import PaymentRangeUnavailable
from app.watch_payments import CheckpointChainChanged, sync_checkpoint


CHECKPOINT = PaymentCheckpoint(11155111, '0x' + 'ab' * 20, 10, 20, '0x' + 'aa' * 32)
TIP = 30


def block(value):
    return AttributeDict({'hash': HexBytes(value)})


def test_reorg_at_stored_checkpoint_stops_before_scanning():
    verifier, store = MagicMock(), MagicMock()
    verifier.web3.eth.get_block.return_value = block('0x' + 'bb' * 32)
    with pytest.raises(CheckpointChainChanged, match='block 19'):
        sync_checkpoint(verifier, store, CHECKPOINT, TIP)
    verifier.scan.assert_not_called()
    store.commit_range.assert_not_called()


def test_changed_range_end_stops_before_commit():
    verifier, store = MagicMock(), MagicMock()
    verifier.web3.eth.get_block.side_effect = [block('0x' + 'bb' * 32), block(CHECKPOINT.last_block_hash),
                                              block('0x' + 'cc' * 32)]
    verifier.scan.return_value = []
    with pytest.raises(PaymentRangeUnavailable):
        sync_checkpoint(verifier, store, CHECKPOINT, TIP)
    verifier.scan.assert_called_once_with(20, 30, require_complete=True)
    store.commit_range.assert_not_called()


def test_partial_scan_does_not_commit_even_if_one_payment_was_verified():
    verifier, store = MagicMock(), MagicMock()
    verifier.web3.eth.get_block.side_effect = [block('0x' + 'bb' * 32), block(CHECKPOINT.last_block_hash)]

    def incomplete_scan():
        yield {'status': 'verified'}
        raise PaymentRangeUnavailable('An observed event is still unconfirmed')

    verifier.scan.return_value = incomplete_scan()
    with pytest.raises(PaymentRangeUnavailable):
        sync_checkpoint(verifier, store, CHECKPOINT, TIP)
    store.commit_range.assert_not_called()
