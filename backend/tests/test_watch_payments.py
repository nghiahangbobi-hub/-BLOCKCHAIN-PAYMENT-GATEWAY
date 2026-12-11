from dataclasses import replace
from unittest.mock import MagicMock, call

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


@pytest.mark.parametrize('block_range', [1, 10, 100])
def test_provider_range_commits_every_block_and_trims_the_last_batch(block_range):
    verifier, store = MagicMock(), MagicMock()
    verifier.web3.eth.get_block.return_value = block(CHECKPOINT.last_block_hash)
    verifier.scan.return_value = []
    store.commit_range.return_value = []
    tip = 42
    ranges = [(start, min(start + block_range - 1, tip))
              for start in range(CHECKPOINT.next_block, tip + 1, block_range)]
    store.checkpoint.side_effect = [replace(CHECKPOINT, next_block=end + 1) for _, end in ranges]
    sync_checkpoint(verifier, store, CHECKPOINT, tip, batch_size=block_range)
    assert verifier.scan.call_args_list == [call(start, end, require_complete=True) for start, end in ranges]
    assert store.commit_range.call_count == len(ranges)
    assert store.commit_range.call_args.args[1] == tip


@pytest.mark.parametrize('block_range', [0, -1, 101, True, '10'])
def test_invalid_provider_range_never_queries_or_advances_checkpoint(block_range):
    verifier, store = MagicMock(), MagicMock()
    with pytest.raises(ValueError):
        sync_checkpoint(verifier, store, CHECKPOINT, TIP, batch_size=block_range)
    verifier.scan.assert_not_called()
    store.commit_range.assert_not_called()
