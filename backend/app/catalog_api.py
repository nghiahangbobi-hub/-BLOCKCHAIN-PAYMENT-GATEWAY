"""Public, read-only storefront routes. No wallet or payment identity is involved."""
from typing import Annotated

from fastapi import APIRouter, Depends, HTTPException, Query, Response

from .catalog_store import CatalogNotFound, CatalogUnavailable, catalog_store


def catalog_dependency():
    try:
        return catalog_store()
    except CatalogUnavailable:
        raise HTTPException(503, 'Catalog is unavailable') from None


def read(call):
    try:
        return call()
    except CatalogNotFound:
        raise HTTPException(404, 'Catalog item not found', headers={'Cache-Control': 'no-store'}) from None
    except CatalogUnavailable:
        raise HTTPException(503, 'Catalog is unavailable') from None


router = APIRouter(prefix='/catalog', tags=['catalog'])


@router.get('/games')
def games(store=Depends(catalog_dependency)):
    return read(store.games)


@router.get('/products')
def products(response: Response, game: Annotated[str | None, Query(min_length=1)] = None,
             limit: Annotated[int, Query(ge=1, le=100)] = 24,
             offset: Annotated[int, Query(ge=0)] = 0, store=Depends(catalog_dependency)):
    response.headers['Cache-Control'] = 'no-store'
    return read(lambda: store.products(game, limit, offset))


@router.get('/games/{game_code}/products/{product_code}')
def detail(game_code: str, product_code: str, response: Response, store=Depends(catalog_dependency)):
    response.headers['Cache-Control'] = 'no-store'
    return read(lambda: store.detail(game_code, product_code))
