import re
from dataclasses import dataclass
from uuid import UUID

from pydantic import Field

from .operations_api import StrictBody
from .operations_models import Principal


class PurchaseRequestBody(StrictBody):
    product_id: UUID = Field(strict=False)  # UUID arrives as a JSON string in HTTP.
    idempotency_key: str = Field(min_length=8, max_length=128)


class ErrorEnvelope(StrictBody):
    code: str
    message: str
    retryable: bool = False
    fields: dict[str, str] | None = None


@dataclass(frozen=True)
class ProductSnapshot:
    product_id: UUID
    code: str
    name: str
    game_code: str
    game_name: str
    merchant_wallet: str
    price: str
    attributes: dict


def canonical_wallet(value: str) -> str:
    if not isinstance(value, str) or not re.fullmatch(r'0x[0-9a-fA-F]{40}', value) or int(value, 16) == 0:
        raise ValueError('Invalid wallet address')
    return value.lower()


def principal_wallet(actor: Principal) -> str:
    return canonical_wallet(actor.wallet)
