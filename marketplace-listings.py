"""Local listing storage for the desktop portfolio demo. No network calls."""

from contextlib import closing, contextmanager
from dataclasses import dataclass
from datetime import datetime, timezone
from decimal import Decimal
from pathlib import Path
import json
import re
import sqlite3

MAX_BATCH = 50
CATEGORIES = ("Furniture", "Household", "Electronics", "Clothing", "Other")
CONDITIONS = ("New", "Like new", "Good", "Fair")
OPTIONS = ("Local pickup available", "Delivery available")


def batch_count(value: str) -> int:
    value = value.strip()
    if not re.fullmatch(r"[0-9]{1,2}", value) or not 1 <= int(value) <= MAX_BATCH:
        raise ValueError(f"Enter a count between 1 and {MAX_BATCH}.")
    return int(value)


def now() -> str:
    return datetime.now(timezone.utc).isoformat(timespec="seconds")


@dataclass(frozen=True)
class Item:
    title: str
    price_minor: int
    description: str
    category: str
    condition: str
    tags: tuple[str, ...]
    images: tuple[str, ...]
    video: str | None
    options: tuple[str, ...]

    @classmethod
    def from_form(cls, *, title, price, description, category, condition, tags,
                  images=(), video=None, options=()):
        title, price, description = title.strip(), price.strip(), description.strip()
        if not 1 <= len(title) <= 100:
            raise ValueError("Title must contain 1 to 100 characters.")
        if not 20 <= len(description) <= 5000:
            raise ValueError("Description must contain 20 to 5,000 characters.")
        if not re.fullmatch(r"[0-9]{1,9}(?:\.[0-9]{1,2})?", price):
            raise ValueError("Enter a price like 120 or 120.50, without the currency sign.")
        amount = int(Decimal(price) * 100)
        if amount <= 0:
            raise ValueError("Price must be greater than zero.")
        if category not in CATEGORIES or condition not in CONDITIONS:
            raise ValueError("Select a category and condition.")
        normalized_tags = {}
        for tag in (t.strip() for t in tags.split(",")):
            if tag:
                normalized_tags.setdefault(tag.casefold(), tag)
        if len(normalized_tags) > 20:
            raise ValueError("Use at most 20 distinct tags.")
        if len(images) > 10:
            raise ValueError("Select at most 10 images.")
        media = (*images, video) if video else images
        if any(not Path(path).is_file() for path in media):
            raise ValueError("A media file moved or was removed. Select it again.")
        if not set(options) <= set(OPTIONS):
            raise ValueError("An unknown listing option was selected.")
        return cls(title, amount, description, category, condition,
                   tuple(normalized_tags.values()), tuple(images), video, tuple(options))


class ListingStore:
    def __init__(self, path):
        self.path = Path(path)
        self.path.parent.mkdir(parents=True, exist_ok=True)
        with self._transaction() as db:
            db.execute("""
                CREATE TABLE IF NOT EXISTS listings (
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    title TEXT NOT NULL,
                    price_minor INTEGER NOT NULL CHECK (price_minor > 0),
                    state TEXT NOT NULL CHECK (state IN ('draft', 'active')),
                    created_at TEXT NOT NULL,
                    renewed_at TEXT,
                    payload TEXT NOT NULL
                )
            """)

    @contextmanager
    def _transaction(self):
        with closing(sqlite3.connect(self.path, timeout=5)) as db:
            db.row_factory = sqlite3.Row
            db.execute("BEGIN IMMEDIATE")
            with db:
                yield db

    def browse(self, state):
        if state not in {"draft", "active"}:
            raise ValueError("Unknown listing state.")
        with closing(sqlite3.connect(self.path, timeout=5)) as db:
            db.row_factory = sqlite3.Row
            return db.execute(
                "SELECT id, title, price_minor, renewed_at FROM listings WHERE state = ? ORDER BY id",
                (state,),
            ).fetchall()

    def add_drafts(self, item: Item, count: int):
        if type(count) is not int or not 1 <= count <= MAX_BATCH:
            raise ValueError(f"Create between 1 and {MAX_BATCH} drafts.")
        payload = json.dumps(item.__dict__, ensure_ascii=False)
        with self._transaction() as db:
            return [
                db.execute(
                    """INSERT INTO listings (title, price_minor, state, created_at, payload)
                       VALUES (?, ?, 'draft', ?, ?)""",
                    (item.title, item.price_minor, now(), payload),
                ).lastrowid
                for _ in range(count)
            ]

    def seed_examples(self):
        examples = [
            ("Oak side table", 5400), ("Black floor lamp", 7800),
            ("Compact office chair", 11900), ("Pine bookcase", 9000),
        ]
        with self._transaction() as db:
            if db.execute("SELECT 1 FROM listings WHERE state = 'active' LIMIT 1").fetchone():
                return 0
            db.executemany(
                """INSERT INTO listings (title, price_minor, state, created_at, payload)
                   VALUES (?, ?, 'active', ?, '{}')""",
                [(title, price, now()) for title, price in examples],
            )
            return len(examples)

    def apply(self, action, ids, count):
        if action not in {"renew", "delete"}:
            raise ValueError("Unknown action.")
        ids = tuple(ids)
        if (type(count) is not int or not 1 <= count <= MAX_BATCH or len(ids) != count
                or any(type(value) is not int or value <= 0 for value in ids)
                or len(set(ids)) != count):
            raise ValueError("Select exactly the requested number of distinct listings.")
        placeholders = ",".join("?" for _ in ids)
        with self._transaction() as db:
            rows = db.execute(
                f"SELECT id, renewed_at FROM listings WHERE state = 'active' AND id IN ({placeholders})",
                ids,
            ).fetchall()
            if len(rows) != count:
                raise ValueError("A selected listing no longer exists. Nothing was changed; refresh the list.")
            if action == "renew" and any(row["renewed_at"] for row in rows):
                raise ValueError("A listing has already been renewed in this demo. Nothing was changed.")
            if action == "renew":
                changed = db.execute(f"UPDATE listings SET renewed_at = ? WHERE id IN ({placeholders})",
                                     (now(), *ids)).rowcount
            else:
                changed = db.execute(f"DELETE FROM listings WHERE id IN ({placeholders})", ids).rowcount
            if changed != count:
                raise RuntimeError("The operation did not match its preview and was rolled back.")
            return changed

    def export_draft(self, listing_id):
        with closing(sqlite3.connect(self.path, timeout=5)) as db:
            row = db.execute("SELECT payload FROM listings WHERE id = ? AND state = 'draft'",
                             (listing_id,)).fetchone()
        if row is None:
            raise ValueError("That draft no longer exists.")
        data = json.loads(row[0])
        # External exports contain no paths or private filenames.
        data.pop("images", None)
        data.pop("video", None)
        data["state"] = "draft"
        return data
