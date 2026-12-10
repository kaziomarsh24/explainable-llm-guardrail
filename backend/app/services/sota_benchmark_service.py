import csv
from pathlib import Path
from typing import List

from app.core.config import settings
from app.schemas.audit import BenchmarkEntry, SotaBenchmarkResponse


def parse_float(val: str | None) -> float | None:
    """Parse a single metric string (e.g. '94.50% / 94.40%') using the first value."""
    return parse_float_pair(val, prefer_second=False)


def parse_float_pair(val: str | None, prefer_second: bool = False) -> float | None:
    """Parse a 'val_thresh / 0.50' metric pair string into a rounded float."""
    if not val or val.strip() in ("-", ""):
        return None
    parts = val.split("/")
    target = parts[1] if prefer_second and len(parts) > 1 else parts[0]
    target = target.replace("%", "").strip()
    try:
        return round(float(target), 2)
    except ValueError:
        return None


def load_sota_benchmark() -> SotaBenchmarkResponse:
    """Load OOD and SOTA comparison metrics from CSV result files."""
    bench_dir = Path(settings.SOTA_BENCHMARK_DIR)
    files = [
        bench_dir / "ood_overfitting_results.csv",
        bench_dir / "sota_protectai_v2_ood.csv",
    ]
    slabs: List[BenchmarkEntry] = []
    notinject: List[BenchmarkEntry] = []
    gandalf: List[BenchmarkEntry] = []

    for csv_path in files:
        if not csv_path.exists():
            continue
        with csv_path.open("r", encoding="utf-8") as f:
            for row in csv.DictReader(f):
                dataset = row.get("dataset", "")
                thresh_type = row.get("threshold_type", "")
                model = row.get("model", "")

                if "S-Labs" in dataset:
                    # For our models, prefer val_thresh row; ProtectAI has 0.50
                    if model != "ProtectAI-DeBERTa-v3-v2" and thresh_type != "val_thresh":
                        continue
                    slabs.append(
                        BenchmarkEntry(
                            model=model,
                            dataset=dataset,
                            threshold_type=thresh_type,
                            accuracy=parse_float(row.get("accuracy")) or 0.0,
                            f1=parse_float(row.get("f1")),
                            precision=parse_float(row.get("precision")),
                            recall=parse_float(row.get("recall")),
                            auroc=parse_float(row.get("auroc")),
                            fpr_pct=parse_float(row.get("fpr_pct")),
                            fnr_pct=parse_float(row.get("fnr_pct")),
                        )
                    )
                elif "notinject" in dataset.lower():
                    # Use 0.50 threshold comparison (second number in "val_thresh / 0.50" pair)
                    notinject.append(
                        BenchmarkEntry(
                            model=model,
                            dataset=dataset,
                            threshold_type="0.50",
                            accuracy=parse_float_pair(row.get("accuracy"), prefer_second=True) or 0.0,
                            fpr_pct=parse_float_pair(row.get("fpr_pct"), prefer_second=True),
                        )
                    )
                elif "gandalf" in dataset.lower():
                    gandalf.append(
                        BenchmarkEntry(
                            model=model,
                            dataset=dataset,
                            threshold_type="val_thresh",
                            accuracy=parse_float_pair(row.get("accuracy"), prefer_second=False) or 0.0,
                            recall=parse_float_pair(row.get("recall"), prefer_second=False),
                            fnr_pct=parse_float_pair(row.get("fnr_pct"), prefer_second=False),
                        )
                    )

    return SotaBenchmarkResponse(
        slabs_comparison=slabs,
        notinject_comparison=notinject,
        gandalf_comparison=gandalf,
    )
