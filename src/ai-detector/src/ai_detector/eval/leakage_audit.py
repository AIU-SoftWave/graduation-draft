"""Perceptual dHash duplicate detection and D-Fire AoF* block leakage audit."""

from __future__ import annotations

import csv
import re
from collections import defaultdict
from dataclasses import dataclass
from pathlib import Path

import cv2
import numpy as np

AOF_SUBFRAME_RE = re.compile(r"^(AoF\d+)[_-]", re.IGNORECASE)
AOF_INDEX_RE = re.compile(r"^AoF(\d+)$", re.IGNORECASE)
SEQUENCE_PREFIX_RE = re.compile(r"^([A-Za-z0-9]+?)(?:[_-](?:frame|img)?\d+)$", re.IGNORECASE)


def compute_dhash(image_path: Path, hash_size: int = 8) -> int | None:
    """Compute a 64-bit difference hash (dHash) for fast perceptual duplicate detection."""
    img = cv2.imread(str(image_path), cv2.IMREAD_GRAYSCALE)
    if img is None:
        return None
    resized = cv2.resize(img, (hash_size + 1, hash_size), interpolation=cv2.INTER_AREA)
    diff = resized[:, 1:] > resized[:, :-1]
    bits = 0
    for val in diff.reshape(-1):
        bits = (bits << 1) | int(bool(val))
    return bits


def hamming_distance(hash_a: int, hash_b: int) -> int:
    """Return Hamming distance between two integer perceptual hashes."""
    return (hash_a ^ hash_b).bit_count()


def extract_group_key(filename: str, *, aof_block_size: int = 500) -> str:
    """Extract sequence/camera group key (e.g. D-Fire AoF* block) to prevent split leakage."""
    stem = Path(filename).stem
    aof_sub = AOF_SUBFRAME_RE.match(stem)
    if aof_sub:
        return aof_sub.group(1).lower()
    aof_idx = AOF_INDEX_RE.match(stem)
    if aof_idx:
        block = int(aof_idx.group(1)) // max(1, aof_block_size)
        return f"aof_blk_{block:04d}"
    seq_match = SEQUENCE_PREFIX_RE.match(stem)
    if seq_match:
        return seq_match.group(1).lower()
    return stem.lower()


@dataclass(frozen=True, slots=True)
class AuditRecord:
    """Single image entry in a leakage-audited split manifest."""

    rel_path: str
    original_split: str
    frozen_split: str
    group_key: str
    dhash_hex: str
    is_dhash_dup: bool
    has_fire: bool
    has_smoke: bool
    num_boxes: int


def _union_near_duplicate_hashes(
    unique_hashes: list[int],
    max_hamming: int,
    union_fn: object,
) -> int:
    """Merge unique 64-bit dHashes within max_hamming using 4x16-bit pigeonhole bands."""
    if max_hamming <= 0 or len(unique_hashes) < 2:
        return 0
    # 4 bands of 16 bits guarantee any pair with Hamming <= 3 shares >= 1 band;
    # for max_hamming == 4 it catches the vast majority in O(N) time.
    bands: list[dict[int, list[int]]] = [defaultdict(list) for _ in range(4)]
    for h in unique_hashes:
        for band_idx in range(4):
            key = (h >> (band_idx * 16)) & 0xFFFF
            bands[band_idx][key].append(h)

    merged_pairs = 0
    for band in bands:
        for bucket in band.values():
            if len(bucket) < 2 or len(bucket) > 64:
                continue
            for i in range(len(bucket)):
                hi = bucket[i]
                for j in range(i + 1, len(bucket)):
                    hj = bucket[j]
                    if 0 < hamming_distance(hi, hj) <= max_hamming:
                        union_fn(f"h:{hi}", f"h:{hj}")  # type: ignore[operator]
                        merged_pairs += 1
    return merged_pairs


def build_leakage_free_splits(
    records: list[tuple[str, str, str, int, bool, bool, int]],
    *,
    train_ratio: float = 0.72,
    val_ratio: float = 0.13,
    max_hamming: int = 3,
    seed: int = 42,
) -> tuple[list[AuditRecord], dict[str, int]]:
    """Group by (dHash near/exact match + AoF*/sequence prefix) and assign leak-free splits.

    Args:
        records: List of (rel_path, original_split, group_key, dhash_int, has_fire, has_smoke, num_boxes).
    """
    orig_splits_by_dhash: dict[int, set[str]] = defaultdict(set)
    orig_splits_by_group: dict[str, set[str]] = defaultdict(set)
    dhash_counts: dict[int, int] = defaultdict(int)

    for _, orig_split, group_key, dhash, _, _, _ in records:
        orig_splits_by_dhash[dhash].add(orig_split)
        orig_splits_by_group[group_key].add(orig_split)
        dhash_counts[dhash] += 1

    dhash_dup_images = sum(c - 1 for c in dhash_counts.values() if c > 1)
    cross_split_dhash_leaks = sum(1 for s in orig_splits_by_dhash.values() if len(s) > 1)
    cross_split_group_leaks = sum(1 for s in orig_splits_by_group.values() if len(s) > 1)

    parent: dict[str, str] = {}

    def find(x: str) -> str:
        while parent[x] != x:
            parent[x] = parent[parent[x]]
            x = parent[x]
        return x

    def union(a: str, b: str) -> None:
        ra, rb = find(a), find(b)
        if ra != rb:
            parent[rb] = ra

    for idx, (_, _, group_key, dhash, _, _, _) in enumerate(records):
        node = f"i:{idx}"
        gnode = f"g:{group_key}"
        hnode = f"h:{dhash}"
        for key in (node, gnode, hnode):
            parent.setdefault(key, key)
        union(node, gnode)
        union(node, hnode)

    near_dup_merges = _union_near_duplicate_hashes(list(dhash_counts.keys()), max_hamming, union)

    clusters: dict[str, list[int]] = defaultdict(list)
    for idx in range(len(records)):
        clusters[find(f"i:{idx}")].append(idx)

    cluster_keys = sorted(clusters.keys())
    rng = np.random.default_rng(seed)
    order = rng.permutation(len(cluster_keys))
    shuffled_keys = [cluster_keys[int(i)] for i in order]

    total = len(records)
    target_train = int(round(total * train_ratio))
    target_val = int(round(total * val_ratio))

    assigned_split: dict[int, str] = {}
    train_n = 0
    val_n = 0
    for ckey in shuffled_keys:
        idxs = clusters[ckey]
        if train_n < target_train:
            split = "train"
            train_n += len(idxs)
        elif val_n < target_val:
            split = "val"
            val_n += len(idxs)
        else:
            split = "test"
        for idx in idxs:
            assigned_split[idx] = split

    seen_dhashes: set[int] = set()
    audit_records: list[AuditRecord] = []
    for idx, (rel_path, orig_split, group_key, dhash, has_fire, has_smoke, num_boxes) in enumerate(
        records
    ):
        is_dup = dhash in seen_dhashes
        seen_dhashes.add(dhash)
        audit_records.append(
            AuditRecord(
                rel_path=rel_path,
                original_split=orig_split,
                frozen_split=assigned_split[idx],
                group_key=group_key,
                dhash_hex=f"{dhash:016x}",
                is_dhash_dup=is_dup,
                has_fire=has_fire,
                has_smoke=has_smoke,
                num_boxes=num_boxes,
            )
        )

    frozen_splits_by_dhash: dict[str, set[str]] = defaultdict(set)
    frozen_splits_by_group: dict[str, set[str]] = defaultdict(set)
    for rec in audit_records:
        frozen_splits_by_dhash[rec.dhash_hex].add(rec.frozen_split)
        frozen_splits_by_group[rec.group_key].add(rec.frozen_split)

    stats = {
        "total_images": total,
        "unique_dhashes": len(dhash_counts),
        "dhash_duplicate_images": dhash_dup_images,
        "near_duplicate_pairs_merged": near_dup_merges,
        "original_cross_split_dhash_leaks": cross_split_dhash_leaks,
        "original_cross_split_group_leaks": cross_split_group_leaks,
        "frozen_cross_split_dhash_leaks": sum(
            1 for s in frozen_splits_by_dhash.values() if len(s) > 1
        ),
        "frozen_cross_split_group_leaks": sum(
            1 for s in frozen_splits_by_group.values() if len(s) > 1
        ),
        "frozen_train": sum(1 for r in audit_records if r.frozen_split == "train"),
        "frozen_val": sum(1 for r in audit_records if r.frozen_split == "val"),
        "frozen_test": sum(1 for r in audit_records if r.frozen_split == "test"),
    }
    return audit_records, stats


def write_split_manifest_csv(csv_path: Path, records: list[AuditRecord]) -> None:
    """Write leakage-audited split manifest CSV."""
    csv_path.parent.mkdir(parents=True, exist_ok=True)
    fieldnames = (
        "rel_path",
        "original_split",
        "frozen_split",
        "group_key",
        "dhash_hex",
        "is_dhash_dup",
        "has_fire",
        "has_smoke",
        "num_boxes",
    )
    with csv_path.open("w", newline="", encoding="utf-8") as handle:
        writer = csv.DictWriter(handle, fieldnames=fieldnames)
        writer.writeheader()
        for rec in records:
            writer.writerow(
                {
                    "rel_path": rec.rel_path,
                    "original_split": rec.original_split,
                    "frozen_split": rec.frozen_split,
                    "group_key": rec.group_key,
                    "dhash_hex": rec.dhash_hex,
                    "is_dhash_dup": int(rec.is_dhash_dup),
                    "has_fire": int(rec.has_fire),
                    "has_smoke": int(rec.has_smoke),
                    "num_boxes": rec.num_boxes,
                }
            )
