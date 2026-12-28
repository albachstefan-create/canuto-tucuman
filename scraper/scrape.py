#!/usr/bin/env python3
"""
TucuPrecios Scraper
Fetches live product prices, discounts, and installment options from
stores operating in San Miguel de Tucumán across 4 categories:
  - electro
  - supermercados
  - construccion
  - farmacias
Outputs normalized + cross-store grouped JSON for the static web app.
"""

import csv
import html
import io
import json
import re
import unicodedata
import urllib.parse
import urllib.request
from concurrent.futures import ThreadPoolExecutor, as_completed
from datetime import datetime, timedelta, timezone
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
DATA_OUT = ROOT / "data" / "catalog.json"
SITE_DATA_OUT = ROOT / "site" / "data" / "catalog.json"
FOLLETOS_IN = ROOT / "data" / "folletos.json"
COMUNIDAD_IN = ROOT / "data" / "comunidad.json"
HISTORY_FILE = ROOT / "data" / "history.json"

HEADERS = {
    "User-Agent": "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36",
    "Accept": "application/json",
}

STORES = {
    "maxihogar": {
        "name": "Maxihogar",
        "type": "vtex",
        "base_url": "https://www.maxihogar.com.ar",
        "local_note": "Sucursales en SMT (Centro) · Retiro gratis",
        "category": "electro",
    },
    "castillo": {
        "name": "Castillo",
        "type": "vtex",
        "base_url": "https://www.castillo.com.ar",
        "local_note": "Casa central en Tucumán · Envío y retiro",
        "category": "electro",
    },
    "fravega": {
        "name": "Frávega",
        "type": "vtex",
        "base_url": "https://www.fravega.com",
        "local_note": "Sucursales en SMT y Yerba Buena",
        "category": "electro",
    },
    "cetrogar": {
        "name": "Cetrogar",
        "type": "vtex",
        "base_url": "https://www.cetrogar.com.ar",
        "local_note": "Sucursales en Centro SMT y Av. Mate de Luna · Retiro gratis",
        "category": "electro",
    },
    "naldo": {
        "name": "Naldo",
        "type": "vtex",
        "base_url": "https://www.naldo.com.ar",
        "local_note": "Sucursal en San Miguel de Tucumán · Cuotas y retiro",
        "category": "electro",
    },
    "oncity": {
        "name": "On City",
        "type": "vtex",
        "base_url": "https://www.oncity.com",
        "local_note": "Ex Musimundo · Sucursales en SMT y retiro en tienda",
        "category": "electro",
    },
    "vea": {
        "name": "Vea",
        "type": "vtex",
        "base_url": "https://www.vea.com.ar",
        "local_note": "Múltiples sucursales en SMT y Yerba Buena",
        "category": "supermercados",
    },
    "carrefour": {
        "name": "Carrefour",
        "type": "vtex",
        "base_url": "https://www.carrefour.com.ar",
        "local_note": "Hipermercado Av. Roca / Av. Perón",
        "category": "supermercados",
    },
    "jumbo": {
        "name": "Jumbo",
        "type": "vtex",
        "base_url": "https://www.jumbo.com.ar",
        "local_note": "Yerba Buena / Portal Tucumán",
        "category": "supermercados",
    },
    "masonline": {
        "name": "ChangoMás",
        "type": "vtex",
        "base_url": "https://www.masonline.com.ar",
        "local_note": "Av. Mate de Luna y Zona Este SMT",
        "category": "supermercados",
    },
    "portal_express": {
        "name": "Portal Distribuidora Express",
        "type": "woo",
        "base_url": "https://www.portaldistribuidoraexpress.com.ar",
        "local_note": "Sucursales en SMT (24 de Sept., Roca, BRS) · Envío local",
        "category": "supermercados",
    },
    "capo": {
        "name": "Autoservicio Capo",
        "type": "flyer",
        "base_url": "https://autoserviciocapo.com.ar/ofertas/",
        "local_note": "Folleto semanal · Sucursales en SMT, Tafí Viejo y Mercofrut",
        "category": "supermercados",
    },
    "gomezpardo": {
        "name": "Gómez Pardo",
        "type": "flyer",
        "base_url": "https://www.gomezpardo.com.ar/",
        "local_note": "Folleto semanal (pendiente de publicación web hoy)",
        "category": "supermercados",
    },
    "easy": {
        "name": "Easy",
        "type": "vtex",
        "base_url": "https://www.easy.com.ar",
        "local_note": "Sucursal Tucumán · Retiro en tienda",
        "category": "construccion",
    },
    "giacosaycia": {
        "name": "Giacosa & Cía",
        "type": "woo",
        "base_url": "https://giacosaycia.com.ar",
        "local_note": "Ferretería y corralón en Tucumán",
        "category": "construccion",
    },
    "farmaciasdelpueblo": {
        "name": "Farmacias del Pueblo",
        "type": "vtex",
        "base_url": "https://www.farmaciasdelpueblo.com.ar",
        "local_note": "Cadena tucumana · Envío en SMT",
        "category": "farmacias",
    },
    "juleriaque": {
        "name": "Juleriaque",
        "type": "vtex",
        "base_url": "https://www.juleriaque.com.ar",
        "local_note": "Sucursales en Tucumán y Shopping",
        "category": "farmacias",
    },
    "farmacity": {
        "name": "Farmacity",
        "type": "vtex",
        "base_url": "https://www.farmacity.com",
        "local_note": "Envío a Tucumán",
        "category": "farmacias",
    },
    "pigmento": {
        "name": "Pigmento",
        "type": "vtex",
        "base_url": "https://www.perfumeriaspigmento.com.ar",
        "local_note": "Perfumería y skin care · Envío a Tucumán",
        "category": "farmacias",
    },
    "simplicity": {
        "name": "Simplicity",
        "type": "vtex",
        "base_url": "https://www.simplicity.com.ar",
        "local_note": "Farmacia, belleza y hogar · Envío a Tucumán",
        "category": "farmacias",
    },
    "sporting": {
        "name": "Sporting",
        "type": "vtex",
        "base_url": "https://www.sporting.com.ar",
        "local_note": "Cadena nacida en Tucumán · Sucursales en SMT y YB",
        "category": "deportes",
    },
    "sportline": {
        "name": "Sportline",
        "type": "vtex",
        "base_url": "https://www.sportline.com.ar",
        "local_note": "Zapatillas y deportes · Sucursales en SMT",
        "category": "deportes",
    },
    "arredo": {
        "name": "Arredo",
        "type": "vtex",
        "base_url": "https://www.arredo.com.ar",
        "local_note": "Blanco y hogar · Sucursales en SMT y Yerba Buena",
        "category": "hogar",
    },
    "samsung_ar": {
        "name": "Samsung Argentina",
        "type": "vtex",
        "base_url": "https://shop.samsung.com/ar",
        "local_note": "Tienda oficial · Cuotas sin interés y envío a Tucumán",
        "category": "electro",
    },
    "mercadolibre_tucuman": {
        "name": "Mercado Libre (Retiro en SMT)",
        "type": "flyer",
        "base_url": "https://www.mercadolibre.com.ar/social/cu20261227160427618",
        "local_note": "Vendedores en San Miguel de Tucumán · Retiro en SMT sin envío",
        "category": "electro",
    },
    "mercadolibre_nacional": {
        "name": "Mercado Libre (Envío gratis a Tucumán)",
        "type": "flyer",
        "base_url": "https://www.mercadolibre.com.ar/social/cu20261227160427618",
        "local_note": "Nacional · Envío gratis a Tucumán",
        "category": "electro",
    },
    "epic_ar": {
        "name": "Epic Games Store",
        "type": "epic",
        "base_url": "https://store.epicgames.com/es-ES/free-games",
        "local_note": "Juegos gratis semanales para PC (Argentina)",
        "category": "ocio",
    },
    "steam_ar": {
        "name": "Steam Argentina",
        "type": "steam",
        "base_url": "https://store.steampowered.com/?cc=AR&l=spanish",
        "local_note": "Ofertas destacadas en Steam AR (convertido a ARS)",
        "category": "ocio",
    },
    "gog_ar": {
        "name": "GOG",
        "type": "gog",
        "base_url": "https://www.gog.com/en/games?priceRange=0,0&discounted=true",
        "local_note": "Juegos gratis DRM-free para PC",
        "category": "ocio",
    },
    "cuspide": {
        "name": "Cúspide Libros",
        "type": "woo",
        "base_url": "https://www.cuspide.com",
        "local_note": "Envío a Tucumán y cuotas sin interés",
        "category": "libros",
    },
    "sbs": {
        "name": "SBS Librería",
        "type": "vtex",
        "base_url": "https://www.sbs.com.ar",
        "local_note": "Textos universitarios, idiomas y best-sellers · Envío a Tucumán",
        "category": "libros",
    },
    "kelediciones": {
        "name": "Kel Ediciones",
        "type": "vtex",
        "base_url": "https://www.kelediciones.com",
        "local_note": "Libros en inglés y literatura · Envío a Tucumán",
        "category": "libros",
    },
    "norauto": {
        "name": "Norauto",
        "type": "vtex",
        "base_url": "https://www.norauto.com.ar",
        "local_note": "Neumáticos, baterías y auto · Cuotas sin interés y envío",
        "category": "auto",
    },
}

CATEGORY_QUERIES = {
    "electro": [
        "heladera", "aire acondicionado", "lavarropas", "smart tv", "cafetera", "galaxy",
        "ventilador", "pava electrica", "freidora de aire", "xiaomi", "auriculares bluetooth", "starlink",
    ],
    "supermercados": [
        "yerba playadito", "aceite girasol", "leche entera", "arroz", "cafe",
        "azucar", "harina", "don vicente", "magistral", "jabon ala", "pepsi", "corona",
        "cuaderno", "mochila",
    ],
    "panales": ["panales", "pampers", "huggies", "babysec", "toallitas humedas"],
    "construccion": ["cemento", "pintura latex", "taladro", "amoladora", "ceramico"],
    "farmacias": [
        "protector solar", "la roche posay", "eucerin", "crema hidratante", "shampoo",
        "serum", "oleo capilar", "citrato de magnesio", "whey protein", "creatina",
    ],
    "deportes": [
        "zapatillas adidas", "zapatillas nike", "zapatillas topper",
        "zapatillas puma", "botines", "mochila deportiva",
    ],
    "hogar": [
        "sabanas", "acolchado", "toalla", "almohada",
    ],
    "libros": [
        "habitos atomicos", "harry potter", "padre rico",
        "ingles", "python", "psicologia",
    ],
    "auto": [
        "neumatico", "bateria auto", "aceite motor", "hidrolavadora", "escobilla",
    ],
}

SMT_PICKUP_STORES = {
    "maxihogar", "castillo", "fravega", "cetrogar", "naldo", "oncity",
    "sporting", "sportline", "arredo",
    "vea", "carrefour", "jumbo",
    "masonline", "portal_express", "capo", "gomezpardo", "easy",
    "giacosaycia", "farmaciasdelpueblo", "juleriaque", "mercadolibre_tucuman",
}

FREE_SHIPPING_STORES = {
    "mercadolibre_nacional", "samsung_ar",
}

CANASTA_KEYWORDS = {
    "yerba", "aceite", "leche", "arroz", "fideo", "azucar", "harina",
    "pollo", "asado", "cerdo", "queso", "cafe",
}


def extract_unit_price(name: str, price: float):
    """Return (unit_price_per_kg_or_l, 'kg'|'L') if weight/volume is found in product name."""
    if price <= 0:
        return None, ""
    text = strip_accents(name.lower())
    m = re.search(r"\b(\d+(?:[\.,]\d+)?)\s*(kg|kilo|kilos|g|gr|grs|gramos|l|lt|lts|litros|ml|cc)\b", text)
    if not m:
        return None, ""
    qty = float(m.group(1).replace(",", "."))
    unit = m.group(2)
    if qty <= 0:
        return None, ""
    if unit in ("kg", "kilo", "kilos"):
        return round(price / qty, 2), "kg"
    if unit in ("g", "gr", "grs", "gramos"):
        kg = qty / 1000.0
        return (round(price / kg, 2), "kg") if kg >= 0.05 else (None, "")
    if unit in ("l", "lt", "lts", "litros"):
        return round(price / qty, 2), "L"
    if unit in ("ml", "cc"):
        liters = qty / 1000.0
        return (round(price / liters, 2), "L") if liters >= 0.05 else (None, "")
    return None, ""

STOPWORDS = {
    "de", "la", "el", "en", "y", "con", "para", "sin", "por", "a", "un", "una",
    "x", "ml", "gr", "g", "kg", "l", "lt", "lts", "cc", "cm", "mm", "w", "btu",
}


def strip_accents(text: str) -> str:
    return "".join(
        c for c in unicodedata.normalize("NFD", text)
        if unicodedata.category(c) != "Mn"
    )


def normalize_key(name: str, brand: str = "") -> str:
    clean = re.sub(r"\(retiro\s+smt\)", "", name, flags=re.IGNORECASE)
    clean = strip_accents(f"{brand} {clean}".lower())
    # Normalize common Argentine unit variations: "500 gr" -> "500g", "1 lt" -> "1l", "900 cc" -> "900ml"
    clean = re.sub(r"\b(\d+(?:[\.,]\d+)?)\s*(grs?|gramos?)\b", r"\1g", clean)
    clean = re.sub(r"\b(\d+(?:[\.,]\d+)?)\s*(lts?|litros?)\b", r"\1l", clean)
    clean = re.sub(r"\b(\d+(?:[\.,]\d+)?)\s*(cc|ml)\b", r"\1ml", clean)
    clean = re.sub(r"\b(\d+(?:[\.,]\d+)?)\s*(kgs?|kilos?)\b", r"\1kg", clean)
    clean = re.sub(r"[^a-z0-9\s]", " ", clean)
    tokens = []
    seen = set()
    for tok in clean.split():
        if tok in STOPWORDS or len(tok) < 2:
            continue
        if tok not in seen:
            seen.add(tok)
            tokens.append(tok)
    return " ".join(tokens[:5])


def fetch_json(url: str, timeout: int = 12):
    req = urllib.request.Request(url, headers=HEADERS)
    with urllib.request.urlopen(req, timeout=timeout) as resp:
        return json.loads(resp.read().decode("utf-8", errors="replace"))


def scrape_vtex(store_id: str, store: dict, query: str, category: str, limit: int = 8) -> list:
    encoded = urllib.parse.quote(query)
    url = f"{store['base_url']}/api/catalog_system/pub/products/search?ft={encoded}&_from=0&_to={limit - 1}"
    try:
        raw = fetch_json(url)
    except Exception:
        return []

    results = []
    for p in raw if isinstance(raw, list) else []:
        items = p.get("items") or []
        if not items:
            continue
        item = items[0]
        sellers = item.get("sellers") or []
        if not sellers:
            continue
        offer = sellers[0].get("commertialOffer") or {}
        price = float(offer.get("Price") or 0)
        list_price = float(offer.get("ListPrice") or price)
        if list_price > price * 4:
            list_price = price
        qty = int(offer.get("AvailableQuantity") or 0)
        if price <= 0 or qty <= 0:
            continue

        installments = offer.get("Installments") or []
        max_no_interest = 1
        for inst in installments:
            if float(inst.get("InterestRate") or 0) == 0.0:
                n = int(inst.get("NumberOfInstallments") or 1)
                if n > max_no_interest:
                    max_no_interest = n

        imgs = item.get("images") or []
        img_url = imgs[0].get("imageUrl", "") if imgs else ""
        ean = (item.get("ean") or "").strip()
        name = html.unescape(p.get("productName") or "").strip()
        brand = html.unescape(p.get("brand") or "").strip()
        link = p.get("link") or store["base_url"]

        results.append({
            "store_id": store_id,
            "store_name": store["name"],
            "category": category,
            "name": name,
            "brand": brand,
            "ean": ean if len(ean) >= 8 else "",
            "price": round(price, 2),
            "list_price": round(max(list_price, price), 2),
            "max_no_interest_installments": max_no_interest,
            "image": img_url,
            "url": link,
            "query": query,
        })
    return results


def scrape_woo(store_id: str, store: dict, query: str, category: str, limit: int = 8) -> list:
    encoded = urllib.parse.quote(query)
    url = f"{store['base_url']}/wp-json/wc/store/v1/products?search={encoded}&per_page={limit}"
    try:
        raw = fetch_json(url)
    except Exception:
        return []

    results = []
    for p in raw if isinstance(raw, list) else []:
        prices = p.get("prices") or {}
        minor = int(prices.get("currency_minor_unit") or 2)
        divisor = 10 ** minor
        try:
            price = float(prices.get("price") or 0) / divisor
            reg_price = float(prices.get("regular_price") or price * divisor) / divisor
        except (TypeError, ValueError):
            continue
        if price <= 0:
            continue

        imgs = p.get("images") or []
        img_url = imgs[0].get("src", "") if imgs else ""
        name = html.unescape(p.get("name") or "").strip()
        link = p.get("permalink") or store["base_url"]

        results.append({
            "store_id": store_id,
            "store_name": store["name"],
            "category": category,
            "name": name,
            "brand": "",
            "ean": "",
            "price": round(price, 2),
            "list_price": round(max(reg_price, price), 2),
            "max_no_interest_installments": 1,
            "image": img_url,
            "url": link,
            "query": query,
        })
    return results


ELECTRO_UNIT_RE = re.compile(r"^\d+(?:w|fg|l|lt|lts|gb|tb|mb|hz|v|kg|cm|mm|btu|rpm|pulg|un|u|a|mah|mp|kw)$")


def extract_electro_model_key(name: str, brand: str = "") -> str:
    """Extract brand + model code (e.g. philco::phin73hc2an) for cross-store electro matching."""
    clean = strip_accents(re.sub(r"\(retiro\s+smt\)", "", name, flags=re.IGNORECASE).lower())
    clean = re.sub(r"[^a-z0-9\s]", " ", clean)
    brand_tok = strip_accents((brand or "").lower()).split()
    brand_slug = brand_tok[0] if brand_tok else ""
    candidates = []
    for tok in clean.split():
        if len(tok) < 4 or ELECTRO_UNIT_RE.match(tok):
            continue
        if any(c.isalpha() for c in tok) and any(c.isdigit() for c in tok):
            candidates.append(tok)
    if not candidates:
        return ""
    model = max(candidates, key=len)
    return f"{brand_slug}::{model}" if brand_slug else model


def group_products(offers: list) -> list:
    """Group identical/comparable offers across stores by electro model, EAN, then normalized title."""
    groups = {}

    for offer in offers:
        model_key = extract_electro_model_key(offer["name"], offer["brand"]) if offer["category"] == "electro" else ""
        if model_key:
            key = f"{offer['category']}::model::{model_key}"
        elif offer["ean"]:
            key = f"{offer['category']}::ean::{offer['ean']}"
        else:
            key = f"{offer['category']}::norm::{normalize_key(offer['name'], offer['brand'])}"

        if key not in groups:
            groups[key] = {
                "id": key,
                "name": offer["name"],
                "brand": offer["brand"],
                "category": offer["category"],
                "ean": offer["ean"],
                "image": offer["image"],
                "query": offer["query"],
                "offers_by_store": {},
            }

        grp = groups[key]
        if not grp["image"] and offer["image"]:
            grp["image"] = offer["image"]
        if not grp["brand"] and offer["brand"]:
            grp["brand"] = offer["brand"]

        sid = offer["store_id"]
        existing = grp["offers_by_store"].get(sid)
        if not existing or offer["price"] < existing["price"]:
            grp["offers_by_store"][sid] = offer

    catalog = []
    for grp in groups.values():
        offers_list = sorted(grp["offers_by_store"].values(), key=lambda x: x["price"])
        if not offers_list:
            continue
        best = offers_list[0]["price"]
        highest = offers_list[-1]["price"]
        list_max = max(o["list_price"] for o in offers_list)
        discount_pct = 100 if best == 0 and list_max > 0 else (round((1 - best / list_max) * 100) if list_max > best else 0)
        spread_ars = round(highest - best, 2) if len(offers_list) > 1 else 0
        unit_price, unit_label = extract_unit_price(grp["name"], best)
        best_store_id = offers_list[0]["store_id"]
        pickup_smt = best_store_id in SMT_PICKUP_STORES
        free_shipping = best_store_id in FREE_SHIPPING_STORES
        norm_title = strip_accents(grp["name"].lower())
        is_canasta = grp["category"] == "supermercados" and any(kw in norm_title for kw in CANASTA_KEYWORDS)

        catalog.append({
            "id": grp["id"],
            "name": grp["name"],
            "brand": grp["brand"],
            "category": grp["category"],
            "ean": grp["ean"],
            "image": grp["image"],
            "query": grp["query"],
            "best_price": best,
            "list_max": list_max,
            "highest_price": highest,
            "spread_ars": spread_ars,
            "discount_pct": discount_pct,
            "unit_price": unit_price,
            "unit_label": unit_label,
            "pickup_smt": pickup_smt,
            "free_shipping": free_shipping,
            "is_canasta": is_canasta,
            "store_count": len(offers_list),
            "offers": offers_list,
        })

    # Prioritize multi-store comparisons, then highest discount, then best price
    catalog.sort(key=lambda x: (-x["store_count"], -x["spread_ars"], -x["discount_pct"], x["best_price"]))
    attach_alternatives(catalog)
    return catalog


TYPE_KEYWORDS = [
    "cafe", "aceite", "yerba", "leche", "arroz", "fideo", "azucar", "harina",
    "jabon", "detergente", "magistral", "cerveza", "gaseosa", "pepsi", "queso",
    "pollo", "asado", "cerdo", "protector", "crema", "shampoo", "heladera",
    "aire", "lavarropas", "smart tv", "cafetera", "cemento", "pintura", "taladro", "amoladora",
]


def product_type_tag(name: str) -> str:
    low = strip_accents(name.lower())
    for kw in TYPE_KEYWORDS:
        if kw in low:
            return kw
    return ""


def attach_alternatives(catalog: list):
    """For each product, attach up to 2 similar-function alternatives (different brand / local Tucuman store preferred)."""
    by_type = {}
    for p in catalog:
        tag = product_type_tag(p["name"])
        if tag:
            by_type.setdefault((p["category"], tag), []).append(p)

    for p in catalog:
        tag = product_type_tag(p["name"])
        if not tag or p["best_price"] <= 0:
            p["alternatives"] = []
            continue
        candidates = by_type.get((p["category"], tag), [])
        p_brand = strip_accents((p.get("brand") or "").lower())
        alts = []
        for c in candidates:
            if c["id"] == p["id"] or c["best_price"] <= 0:
                continue
            c_brand = strip_accents((c.get("brand") or "").lower())
            # Prefer different brand or local Tucuman flyer/store (Capo / Portal)
            is_diff_brand = (not p_brand or not c_brand or p_brand != c_brand)
            is_local = any(o["store_id"] in ("capo", "portal_express", "maxihogar", "castillo", "giacosaycia") for o in c["offers"])
            if not is_diff_brand and not is_local:
                continue
            ratio = c["best_price"] / p["best_price"]
            if 0.2 <= ratio <= 2.5:
                alts.append((0 if is_local else 1, abs(1 - ratio), {
                    "id": c["id"],
                    "name": c["name"],
                    "price": c["best_price"],
                    "unit_price": c.get("unit_price"),
                    "unit_label": c.get("unit_label", ""),
                    "store_name": c["offers"][0]["store_name"],
                    "url": c["offers"][0]["url"],
                }))
        alts.sort(key=lambda x: (x[0], x[1]))
        p["alternatives"] = [a[2] for a in alts[:2]]


def load_flyer_offers() -> list:
    if not FOLLETOS_IN.exists():
        return []
    try:
        raw = json.loads(FOLLETOS_IN.read_text(encoding="utf-8"))
    except Exception:
        return []

    results = []
    for item in raw.get("offers", []):
        sid = item.get("store_id")
        store = STORES.get(sid)
        if not store:
            continue
        price = float(item.get("price") or 0)
        if price <= 0:
            continue
        results.append({
            "store_id": sid,
            "store_name": store["name"],
            "category": item.get("category") or store["category"],
            "name": item.get("name", "").strip(),
            "brand": item.get("brand", "").strip(),
            "ean": "",
            "price": round(price, 2),
            "list_price": round(price, 2),
            "max_no_interest_installments": 1,
            "image": item.get("image", ""),
            "url": item.get("url") or store["base_url"],
            "query": item.get("query", "folleto"),
        })
    return results


def scrape_epic_freebies() -> list:
    url = "https://store-site-backend-static.ak.epicgames.com/freeGamesPromotions?locale=es-ES&country=AR&allowCountries=AR"
    try:
        data = fetch_json(url)
    except Exception:
        return []

    results = []
    elements = data.get("data", {}).get("Catalog", {}).get("searchStore", {}).get("elements", [])
    for el in elements:
        total = el.get("price", {}).get("totalPrice", {})
        if total.get("discountPrice") != 0:
            continue
        orig_minor = float(total.get("originalPrice") or 0)
        orig_price = round(orig_minor / 100, 2) if orig_minor > 0 else 0.0
        imgs = el.get("keyImages") or []
        img_url = next((i.get("url") for i in imgs if i.get("type") in ("OfferImageWide", "Thumbnail")), "") or (imgs[0].get("url") if imgs else "")
        slug = el.get("productSlug") or el.get("urlSlug") or ""
        link = f"https://store.epicgames.com/es-ES/p/{slug}" if slug else "https://store.epicgames.com/es-ES/free-games"

        results.append({
            "store_id": "epic_ar",
            "store_name": "Epic Games Store",
            "category": "ocio",
            "name": f"{el.get('title', 'Juego gratis')} (Gratis en Epic)",
            "brand": "Epic Games",
            "ean": "",
            "price": 0.0,
            "list_price": orig_price,
            "max_no_interest_installments": 1,
            "image": img_url,
            "url": link,
            "query": "ocio",
            "is_free": True,
        })
    return results


def scrape_tucuman_fuel() -> dict:
    """Fetch latest official pump prices for San Miguel de Tucumán & Yerba Buena from datos.energia.gob.ar."""
    pkg_url = "https://datos.energia.gob.ar/api/3/action/package_show?id=precios-en-surtidor"
    try:
        pkg = fetch_json(pkg_url, timeout=15)
        resources = pkg.get("result", {}).get("resources", [])
        csv_url = next((r.get("url") for r in resources if (r.get("format") or "").upper() == "CSV"), "")
        if not csv_url:
            return {}
        req = urllib.request.Request(csv_url, headers=HEADERS)
        with urllib.request.urlopen(req, timeout=25) as resp:
            text = resp.read().decode("utf-8", errors="replace")
    except Exception:
        return {}

    reader = csv.DictReader(io.StringIO(text))
    rows = []
    max_dt = None
    for row in reader:
        prov = (row.get("provincia") or "").upper()
        loc = (row.get("localidad") or "").upper()
        if "TUCUMAN" not in prov or row.get("tipohorario") != "Diurno":
            continue
        if "SAN MIGUEL" not in loc and "YERBA BUENA" not in loc:
            continue
        fv = (row.get("fecha_vigencia") or "")[:10]
        try:
            dt = datetime.strptime(fv, "%Y-%m-%d")
            price = float(row.get("precio") or 0)
        except ValueError:
            continue
        if price <= 0:
            continue
        if max_dt is None or dt > max_dt:
            max_dt = dt
        rows.append((dt, row, price))

    if not max_dt:
        return {}

    cutoff = max_dt - timedelta(days=90)
    by_fuel = {}
    label_map = {
        "Nafta (súper) entre 92 y 95 Ron": "Nafta Súper",
        "Nafta (premium) de más de 95 Ron": "Nafta Premium",
        "GNC": "GNC",
        "Gas Oil Grado 2": "Gas Oil Común",
        "Gas Oil Grado 3": "Gas Oil Premium",
    }

    for dt, row, price in rows:
        if dt < cutoff:
            continue
        raw_prod = row.get("producto") or ""
        fuel_name = label_map.get(raw_prod, raw_prod)
        by_fuel.setdefault(fuel_name, []).append({
            "brand": (row.get("empresabandera") or row.get("empresa") or "").strip(),
            "address": (row.get("direccion") or "").strip().title(),
            "localidad": (row.get("localidad") or "").strip().title(),
            "price": round(price, 2),
            "updated": dt.strftime("%d/%m/%Y"),
        })

    summary = {}
    for fuel_name, entries in by_fuel.items():
        entries.sort(key=lambda x: x["price"])
        summary[fuel_name] = entries[:5]
    return {"as_of": max_dt.strftime("%d/%m/%Y"), "fuels": summary}


def update_price_history(catalog: list):
    """Persist daily best prices to data/history.json (last 30 days) and attach 14-day stats."""
    today = datetime.now(timezone.utc).strftime("%Y-%m-%d")
    cutoff_14 = (datetime.now(timezone.utc) - timedelta(days=14)).strftime("%Y-%m-%d")
    cutoff_30 = (datetime.now(timezone.utc) - timedelta(days=30)).strftime("%Y-%m-%d")

    history = {}
    if HISTORY_FILE.exists():
        try:
            history = json.loads(HISTORY_FILE.read_text(encoding="utf-8"))
        except Exception:
            history = {}

    for p in catalog:
        pid = p["id"]
        price = p["best_price"]
        if price <= 0:
            p["history_days"] = 0
            p["min_14d"] = None
            p["price_trend"] = ""
            continue

        entries = [e for e in history.get(pid, []) if e.get("d", "") >= cutoff_30]
        if entries and entries[-1].get("d") == today:
            entries[-1]["p"] = price
        else:
            entries.append({"d": today, "p": price})
        history[pid] = entries[-30:]

        recent = [e["p"] for e in entries if e.get("d", "") >= cutoff_14]
        min_14 = min(recent) if recent else price
        prev = entries[-2]["p"] if len(entries) >= 2 else None
        days = len(entries)

        trend = ""
        if days >= 2 and prev is not None:
            if price < prev and price <= min_14:
                trend = "min_14d"
            elif price > min_14 * 1.10:
                trend = "above_min"

        p["history_days"] = days
        p["min_14d"] = min_14
        p["price_trend"] = trend

    HISTORY_FILE.parent.mkdir(parents=True, exist_ok=True)
    HISTORY_FILE.write_text(json.dumps(history, ensure_ascii=False), encoding="utf-8")


def get_dolar_tarjeta_rate() -> float:
    try:
        data = fetch_json("https://dolarapi.com/v1/dolares/tarjeta", timeout=6)
        rate = float(data.get("venta") or 0)
        if rate > 100:
            return rate
    except Exception:
        pass
    return 1550.0


def scrape_steam_specials() -> list:
    url = "https://store.steampowered.com/api/featuredcategories?cc=AR&l=spanish"
    try:
        data = fetch_json(url)
    except Exception:
        return []

    rate = get_dolar_tarjeta_rate()
    results = []
    seen = set()
    for el in data.get("specials", {}).get("items", []):
        app_id = el.get("id")
        title = (el.get("name") or "").strip()
        if not app_id or not title or app_id in seen:
            continue
        seen.add(app_id)
        disc = int(el.get("discount_percent") or 0)
        final_usd = float(el.get("final_price") or 0) / 100.0
        orig_usd = float(el.get("original_price") or 0) / 100.0
        if disc <= 0 or orig_usd <= 0:
            continue
        price_ars = round(final_usd * rate, 2)
        list_ars = round(orig_usd * rate, 2)
        label = f"{title} (USD {final_usd:.2f} · Steam)" if final_usd > 0 else f"{title} (Gratis en Steam)"
        results.append({
            "store_id": "steam_ar",
            "store_name": "Steam Argentina",
            "category": "ocio",
            "name": label,
            "brand": "Steam",
            "ean": "",
            "price": price_ars,
            "list_price": max(list_ars, price_ars),
            "max_no_interest_installments": 1,
            "image": el.get("header_image") or "",
            "url": f"https://store.steampowered.com/app/{app_id}/",
            "query": "ocio",
            "is_free": final_usd == 0,
        })
        if len(results) >= 12:
            break
    return results


def scrape_gog_freebies() -> list:
    url = "https://catalog.gog.com/v1/catalog?limit=12&price=between:0,0&productType=in:game&order=desc:trending"
    try:
        data = fetch_json(url)
    except Exception:
        return []

    results = []
    for el in data.get("products", []):
        title = (el.get("title") or "").strip()
        if not title or "demo" in title.lower():
            continue
        slug = el.get("slug") or ""
        link = f"https://www.gog.com/en/game/{slug}" if slug else "https://www.gog.com/en/games?priceRange=0,0"
        results.append({
            "store_id": "gog_ar",
            "store_name": "GOG",
            "category": "ocio",
            "name": f"{title} (Gratis en GOG)",
            "brand": "GOG",
            "ean": "",
            "price": 0.0,
            "list_price": 0.0,
            "max_no_interest_installments": 1,
            "image": el.get("coverHorizontal") or "",
            "url": link,
            "query": "ocio",
            "is_free": True,
        })
        if len(results) >= 6:
            break
    return results


def main():
    tasks = []
    panales_stores = ("carrefour", "vea", "jumbo", "masonline", "portal_express", "farmaciasdelpueblo", "farmacity")
    auto_stores = ("carrefour", "easy")
    for store_id, store in STORES.items():
        if store["type"] not in ("vtex", "woo"):
            continue
        cat = store["category"]
        for q in CATEGORY_QUERIES[cat]:
            tasks.append((store_id, store, q, cat))
        if store_id in panales_stores:
            for q in CATEGORY_QUERIES["panales"]:
                tasks.append((store_id, store, q, "panales"))
        if store_id in auto_stores:
            for q in CATEGORY_QUERIES["auto"]:
                tasks.append((store_id, store, q, "auto"))

    all_offers = load_flyer_offers() + scrape_epic_freebies() + scrape_steam_specials() + scrape_gog_freebies()
    with ThreadPoolExecutor(max_workers=10) as pool:
        futures = {}
        for store_id, store, q, cat in tasks:
            fn = scrape_vtex if store["type"] == "vtex" else scrape_woo
            futures[pool.submit(fn, store_id, store, q, cat, 20)] = (store_id, q)

        for fut in as_completed(futures):
            store_id, q = futures[fut]
            try:
                res = fut.result()
                all_offers.extend(res)
            except Exception as e:
                print(f"WARN {store_id} ({q}): {e}")

    community_sources = []
    if COMUNIDAD_IN.exists():
        try:
            community_sources = json.loads(COMUNIDAD_IN.read_text(encoding="utf-8")).get("sources", [])
        except Exception:
            community_sources = []

    products = group_products(all_offers)
    update_price_history(products)
    fuel_tucuman = scrape_tucuman_fuel()
    payload = {
        "generated_at": datetime.now(timezone.utc).isoformat(),
        "city": "San Miguel de Tucumán",
        "stores": STORES,
        "community_sources": community_sources,
        "fuel_tucuman": fuel_tucuman,
        "categories": {
            "electro": "Electro & Climatización",
            "supermercados": "Supermercados & Mayoristas",
            "panales": "Pañales y Bebés",
            "construccion": "Corralones & Construcción",
            "farmacias": "Farmacias & Perfumería",
            "ocio": "Ocio & Juegos Gratis",
        },
        "total_offers": len(all_offers),
        "total_products": len(products),
        "products": products,
    }

    for out_path in (DATA_OUT, SITE_DATA_OUT):
        out_path.parent.mkdir(parents=True, exist_ok=True)
        out_path.write_text(json.dumps(payload, ensure_ascii=False, indent=2), encoding="utf-8")

    multi = sum(1 for p in products if p["store_count"] > 1)
    by_cat = {}
    for p in products:
        by_cat[p["category"]] = by_cat.get(p["category"], 0) + 1
    print(f"Scraped {len(all_offers)} offers -> {len(products)} products ({multi} multi-store matches)")
    print("By category:", by_cat)


if __name__ == "__main__":
    main()
