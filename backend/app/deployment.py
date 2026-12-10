import os

from web3 import Web3

from .gateway import CHAIN_ID


DEPLOYMENT_ADDRESS_FIELDS = {
    "gateway_address": "PAYMENT_GATEWAY_ADDRESS",
    "myusd_address": "MYUSD_ADDRESS",
    "loyalty_nft_address": "LOYALTY_NFT_ADDRESS",
}


def public_deployment():
    deployment = {"chain_id": CHAIN_ID}
    for field, setting in DEPLOYMENT_ADDRESS_FIELDS.items():
        value = os.getenv(setting)
        if not value or not Web3.is_address(value) or int(value, 16) == 0:
            raise ValueError(f"Set {setting} to the address from the deployment manifest.")
        deployment[field] = Web3.to_checksum_address(value)
    return deployment
