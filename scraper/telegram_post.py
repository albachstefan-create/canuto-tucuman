#!/usr/bin/env python3
"""
Posts the daily Top 5 Tucumán deals + cheapest Nafta Súper & GNC to a Telegram channel.
Requires environment variables:
  TELEGRAM_BOT_TOKEN
  TELEGRAM_CHAT_ID (e.g. @canutotucuman or numeric chat ID)
Exits cleanly (code 0) if credentials are not configured.
"""

import json
import os
import urllib.parse
import urllib.request
from datetime import datetime
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
CATALOG_IN = ROOT / "data" / "catalog.json"


def fmt_ars(val: float) -> str:
    return f"${val:,.0f}".replace(",", ".")


def main():
    token = os.environ.get("TELEGRAM_BOT_TOKEN", "").strip()
    chat_id = os.environ.get("TELEGRAM_CHAT_ID", "").strip()
    if not token or not chat_id:
        print("Telegram secrets not configured; skipping Telegram post.")
        return

    data = json.loads(CATALOG_IN.read_text(encoding="utf-8"))
    products = data.get("products", [])
    top5 = sorted(
        products,
        key=lambda p: (p.get("spread_ars", 0), p.get("discount_pct", 0)),
        reverse=True,
    )[:5]

    today = datetime.now().strftime("%d/%m/%Y")
    lines = [f"🔥 <b>CANUTO TUCUMÁN — Resumen del {today}</b>\n"]
    for idx, p in enumerate(top5, 1):
        best = p["offers"][0]
        save = f" (Ahorrás {fmt_ars(p['spread_ars'])})" if p.get("spread_ars", 0) > 0 else ""
        lines.append(f"{idx}. <b>{p['name']}</b>\n   👉 {fmt_ars(p['best_price'])} en {best['store_name']}{save}\n   {best['url']}")

    fuels = data.get("fuel_tucuman", {}).get("fuels", {})
    nafta = (fuels.get("Nafta Súper") or [None])[0]
    gnc = (fuels.get("GNC") or [None])[0]
    if nafta or gnc:
        lines.append("\n⛽ <b>Nafta y GNC más baratos en SMT:</b>")
        if nafta:
            lines.append(f"• Nafta Súper: {fmt_ars(nafta['price'])} en {nafta['brand']} ({nafta['address']})")
        if gnc:
            lines.append(f"• GNC: {fmt_ars(gnc['price'])} en {gnc['brand']} ({gnc['address']})")

    lines.append("\n🌐 https://albachstefan-create.github.io/canuto-tucuman/")
    text = "\n".join(lines)

    url = f"https://api.telegram.org/bot{token}/sendMessage"
    payload = urllib.parse.urlencode({
        "chat_id": chat_id,
        "text": text,
        "parse_mode": "HTML",
        "disable_web_page_preview": "true",
    }).encode("utf-8")

    req = urllib.request.Request(url, data=payload, method="POST")
    with urllib.request.urlopen(req, timeout=15) as resp:
        print("Telegram posted:", resp.status)


if __name__ == "__main__":
    main()
