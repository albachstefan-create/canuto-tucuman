#!/usr/bin/env python3
"""
Canuto B2B Competitor Price Intelligence Report Generator
Generates a clean CSV + printable HTML report for a target Tucumán store
comparing its prices against local/regional competitors.

Usage:
  python3 b2b_report.py --store vea
  python3 b2b_report.py --store maxihogar
"""

import argparse
import csv
import html
import json
from datetime import datetime
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
CATALOG_IN = ROOT / "data" / "catalog.json"
REPORTS_DIR = ROOT / "data" / "reports"


def fmt_ars(val: float) -> str:
    return f"${val:,.0f}".replace(",", ".")


def generate_report(target_store_id: str):
    data = json.loads(CATALOG_IN.read_text(encoding="utf-8"))
    stores = data.get("stores", {})
    if target_store_id not in stores:
        raise SystemExit(f"Unknown store '{target_store_id}'. Available: {', '.join(stores.keys())}")

    target_name = stores[target_store_id]["name"]
    target_cat = stores[target_store_id]["category"]
    REPORTS_DIR.mkdir(parents=True, exist_ok=True)

    rows = []
    for p in data.get("products", []):
        if p["category"] != target_cat:
            continue
        offers = p.get("offers", [])
        mine = next((o for o in offers if o["store_id"] == target_store_id), None)
        if not mine:
            continue
        others = [o for o in offers if o["store_id"] != target_store_id]
        if not others:
            continue

        cheapest_comp = min(others, key=lambda x: x["price"])
        diff_ars = round(mine["price"] - cheapest_comp["price"], 2)
        diff_pct = round((diff_ars / cheapest_comp["price"]) * 100, 1) if cheapest_comp["price"] else 0.0
        status = "Más caro" if diff_ars > 0 else ("Más barato" if diff_ars < 0 else "Igual")

        rows.append({
            "producto": p["name"],
            "marca": p.get("brand", ""),
            "mi_precio": mine["price"],
            "mejor_competidor": cheapest_comp["store_name"],
            "precio_competidor": cheapest_comp["price"],
            "diferencia_ars": diff_ars,
            "diferencia_pct": diff_pct,
            "estado": status,
            "url_propia": mine["url"],
            "url_competidor": cheapest_comp["url"],
        })

    # Sort biggest overprice first so the store owner sees immediate action items
    rows.sort(key=lambda r: -r["diferencia_ars"])

    stamp = datetime.now().strftime("%Y-%m-%d")
    csv_path = REPORTS_DIR / f"reporte_{target_store_id}_{stamp}.csv"
    html_path = REPORTS_DIR / f"reporte_{target_store_id}_{stamp}.html"

    with csv_path.open("w", newline="", encoding="utf-8") as f:
        writer = csv.DictWriter(
            f,
            fieldnames=[
                "producto", "marca", "mi_precio", "mejor_competidor",
                "precio_competidor", "diferencia_ars", "diferencia_pct", "estado",
            ],
        )
        writer.writeheader()
        for r in rows:
            writer.writerow({k: r[k] for k in writer.fieldnames})

    more_exp = sum(1 for r in rows if r["diferencia_ars"] > 0)
    cheaper = sum(1 for r in rows if r["diferencia_ars"] < 0)

    table_rows = "\n".join(
        f"<tr>"
        f"<td>{html.escape(r['producto'])}</td>"
        f"<td>{fmt_ars(r['mi_precio'])}</td>"
        f"<td>{html.escape(r['mejor_competidor'])}</td>"
        f"<td>{fmt_ars(r['precio_competidor'])}</td>"
        f"<td style='font-weight:700;color:{'#dc2626' if r['diferencia_ars'] > 0 else '#059669'}'>"
        f"{'+' if r['diferencia_ars'] > 0 else ''}{fmt_ars(r['diferencia_ars'])} ({r['diferencia_pct']}%)</td>"
        f"<td>{r['estado']}</td>"
        f"</tr>"
        for r in rows
    )

    html_doc = f"""<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="UTF-8" />
  <title>Reporte Competitivo Canuto — {html.escape(target_name)}</title>
  <style>
    body {{ font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif; margin: 32px; color: #0f172a; }}
    h1 {{ margin: 0 0 6px; font-size: 22px; }}
    p.sub {{ margin: 0 0 20px; color: #475569; font-size: 14px; }}
    .kpis {{ display: flex; gap: 16px; margin-bottom: 20px; }}
    .kpi {{ background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 10px; padding: 12px 16px; }}
    .kpi strong {{ display: block; font-size: 20px; }}
    table {{ width: 100%; border-collapse: collapse; font-size: 13px; }}
    th, td {{ text-align: left; padding: 9px 10px; border-bottom: 1px solid #e2e8f0; }}
    th {{ background: #f1f5f9; font-weight: 700; }}
  </style>
</head>
<body>
  <h1>Canuto B2B · Inteligencia de Precios para {html.escape(target_name)}</h1>
  <p class="sub">San Miguel de Tucumán · Relevamiento del {stamp} · Categoría: {html.escape(target_cat)}</p>
  <div class="kpis">
    <div class="kpi"><strong>{len(rows)}</strong>SKUs comparados</div>
    <div class="kpi"><strong style="color:#dc2626">{more_exp}</strong>Por encima del mejor competidor</div>
    <div class="kpi"><strong style="color:#059669">{cheaper}</strong>Con el mejor precio</div>
  </div>
  <table>
    <thead>
      <tr>
        <th>Producto</th>
        <th>Precio {html.escape(target_name)}</th>
        <th>Mejor competidor</th>
        <th>Precio competidor</th>
        <th>Diferencia</th>
        <th>Estado</th>
      </tr>
    </thead>
    <tbody>
      {table_rows or '<tr><td colspan="6">Sin coincidencias multi-tienda en esta categoría todavía.</td></tr>'}
    </tbody>
  </table>
</body>
</html>
"""
    html_path.write_text(html_doc, encoding="utf-8")
    print(f"Generated B2B report for {target_name}: {len(rows)} compared SKUs")
    print(f"  HTML: {html_path}")
    print(f"  CSV : {csv_path}")


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--store", default="vea", help="Target store_id from catalog.json")
    args = parser.parse_args()
    generate_report(args.store)
