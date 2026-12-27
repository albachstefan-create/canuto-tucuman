#!/usr/bin/env python3
"""
Generates a ready-to-send WhatsApp Top 10 deals digest from data/catalog.json.
"""

import json
from datetime import datetime
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
CATALOG_IN = ROOT / "data" / "catalog.json"
DIGEST_OUT = ROOT / "data" / "whatsapp_digest.txt"


def fmt_ars(val: float) -> str:
    return f"${val:,.0f}".replace(",", ".")


def main():
    data = json.loads(CATALOG_IN.read_text(encoding="utf-8"))
    products = data.get("products", [])

    # Pick top 10 by spread_ars, then discount_pct
    ranked = sorted(
        products,
        key=lambda p: (p.get("spread_ars", 0), p.get("discount_pct", 0)),
        reverse=True,
    )[:10]

    today = datetime.now().strftime("%d/%m/%Y")
    lines = [
        f"🔥 *CANUTO TUCUMÁN — Top 10 Ahorros del {today}*",
        "Comparación en tiendas de San Miguel de Tucumán:",
        "",
    ]

    for idx, p in enumerate(ranked, 1):
        best = p["offers"][0]
        save_txt = f" (Ahorrás {fmt_ars(p['spread_ars'])})" if p.get("spread_ars", 0) > 0 else (
            f" ({p['discount_pct']}% OFF)" if p.get("discount_pct", 0) > 0 else ""
        )
        lines.append(f"{idx}. *{p['name']}*")
        lines.append(f"   👉 {fmt_ars(p['best_price'])} en *{best['store_name']}*{save_txt}")
        lines.append(f"   🔗 {best['url']}")

    lines.append("")
    lines.append("📲 Compará más precios en *Canuto Tucumán*")

    text = "\n".join(lines)
    DIGEST_OUT.write_text(text, encoding="utf-8")
    print(f"Saved {DIGEST_OUT} ({len(ranked)} deals)")


if __name__ == "__main__":
    main()
