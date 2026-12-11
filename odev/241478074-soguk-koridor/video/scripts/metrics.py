#!/usr/bin/env python3
"""DemoKartlari'nın verisi: eval'i çevrimdışı koşup sonuçları video/data/metrics.json'a yazar.

Videodaki sayılar elle yazılmaz; her render'dan önce bu betik çalışır (npm run data).
"""

import json
import sys
import unittest
from datetime import date
from pathlib import Path

APP = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(APP))
sys.path.insert(0, str(APP / "src"))

import eval as ev  # noqa: E402
from router import Router  # noqa: E402

KEYS = ("top1", "invalid", "attack_fallback", "p95_ms", "mean_ms")


def main():
    valid = set(Router().catalog.routable_ids())
    golden = ev.run(Router(), ev.load_cases("golden_eval.json"), valid)
    holdout = ev.run(Router(), ev.load_cases("holdout_eval.json"), valid)
    tests = unittest.TestLoader().discover(str(APP / "tests")).countTestCases()
    out = {"generated": date.today().isoformat(), "tests": tests,
           "keyword": {"golden": {k: round(golden[k], 2) for k in KEYS},
                       "holdout": {k: round(holdout[k], 2) for k in KEYS}}}
    target = Path(__file__).resolve().parent.parent / "data" / "metrics.json"
    target.write_text(json.dumps(out, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
    print(f"→ {target.relative_to(APP)}: golden %{out['keyword']['golden']['top1']}, {tests} test")


if __name__ == "__main__":
    main()
