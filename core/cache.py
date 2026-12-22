import base64
import pickle
from datetime import datetime, timedelta, timezone

from bson.binary import Binary
from django.core.cache.backends.base import DEFAULT_TIMEOUT, BaseCache
from django.db import connections
from pymongo import ASCENDING


class MongoDBCache(BaseCache):
    """
    MongoDB-backed Django cache for serverless OTP codes and rate-limiting.

    Uses the existing pooled ``django_mongodb_backend`` connection so cache entries
    persist across stateless Vercel Lambda instances without SQLite or DatabaseCache.
    """

    def __init__(self, location, params):
        super().__init__(params)
        self._collection_name = location or "django_cache"
        self._index_ensured = False

    def _get_collection(self):
        conn = connections["default"]
        conn.ensure_connection()
        coll = conn.database[self._collection_name]
        if not self._index_ensured:
            try:
                coll.create_index(
                    [("expires_at", ASCENDING)],
                    expireAfterSeconds=0,
                    name="cache_ttl_idx",
                )
            except Exception:
                pass
            self._index_ensured = True
        return coll

    @staticmethod
    def _serialize(value):
        return Binary(pickle.dumps(value, pickle.HIGHEST_PROTOCOL))

    @staticmethod
    def _deserialize(raw):
        if isinstance(raw, (bytes, bytearray, memoryview, Binary)):
            return pickle.loads(bytes(raw))
        if isinstance(raw, str):
            return pickle.loads(base64.b64decode(raw.encode("ascii")))
        return raw

    def _expiry_dt(self, timeout):
        timeout = self.get_backend_timeout(timeout)
        if timeout is None:
            return None
        return datetime.now(timezone.utc) + timedelta(seconds=float(timeout))

    def add(self, key, value, timeout=DEFAULT_TIMEOUT, version=None):
        full_key = self.make_and_validate_key(key, version=version)
        coll = self._get_collection()
        now = datetime.now(timezone.utc)
        exp = self._expiry_dt(timeout)
        existing = coll.find_one({"_id": full_key})
        if existing and (
            existing.get("expires_at") is None or existing["expires_at"] > now
        ):
            return False
        coll.replace_one(
            {"_id": full_key},
            {
                "_id": full_key,
                "value": self._serialize(value),
                "expires_at": exp,
            },
            upsert=True,
        )
        return True

    def get(self, key, default=None, version=None):
        full_key = self.make_and_validate_key(key, version=version)
        coll = self._get_collection()
        doc = coll.find_one({"_id": full_key})
        if not doc:
            return default
        exp = doc.get("expires_at")
        if exp is not None:
            if exp.tzinfo is None:
                exp = exp.replace(tzinfo=timezone.utc)
            if exp <= datetime.now(timezone.utc):
                coll.delete_one({"_id": full_key})
                return default
        return self._deserialize(doc["value"])

    def set(self, key, value, timeout=DEFAULT_TIMEOUT, version=None):
        full_key = self.make_and_validate_key(key, version=version)
        coll = self._get_collection()
        coll.replace_one(
            {"_id": full_key},
            {
                "_id": full_key,
                "value": self._serialize(value),
                "expires_at": self._expiry_dt(timeout),
            },
            upsert=True,
        )

    def delete(self, key, version=None):
        full_key = self.make_and_validate_key(key, version=version)
        res = self._get_collection().delete_one({"_id": full_key})
        return res.deleted_count > 0

    def incr(self, key, delta=1, version=None):
        full_key = self.make_and_validate_key(key, version=version)
        val = self.get(key, version=version)
        if val is None:
            raise ValueError(f"Key '{key}' not found")
        new_val = val + delta
        coll = self._get_collection()
        coll.update_one(
            {"_id": full_key},
            {"$set": {"value": self._serialize(new_val)}},
        )
        return new_val

    def clear(self):
        self._get_collection().delete_many({})
