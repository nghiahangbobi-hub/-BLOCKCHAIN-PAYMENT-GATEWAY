from html import escape

from fastapi.responses import HTMLResponse


def receipt_forbidden_page(checkout_url: str) -> HTMLResponse:
    return HTMLResponse(
        f"""<!doctype html>
<html lang="vi">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Không có quyền xem biên nhận · GameVault</title>
  <style>
    body {{ margin: 0; background: #101722; color: #edf2fa; font: 16px system-ui, sans-serif; }}
    main {{ box-sizing: border-box; width: min(calc(100% - 2rem), 36rem); margin: 12vh auto;
            padding: 2rem; background: #182434; border: 1px solid #36465e; border-radius: 12px; }}
    h1 {{ margin-top: 0; font-size: 1.5rem; }}
    a {{ display: inline-block; padding: .65rem 1rem; border-radius: 8px;
         background: #bdd5ff; color: #102043; font-weight: 600; }}
    a:focus-visible {{ outline: 2px solid #fff; outline-offset: 4px; }}
  </style>
</head>
<body>
  <main>
    <h1>Ví này không có quyền xem biên nhận</h1>
    <a href="{escape(checkout_url, quote=True)}">Quay lại Checkout</a>
  </main>
</body>
</html>""",
        status_code=403,
        headers={"Cache-Control": "private, no-store", "Vary": "Accept"},
    )
