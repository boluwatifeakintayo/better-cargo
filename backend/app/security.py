import hashlib
import secrets

from pwdlib import PasswordHash

passwords = PasswordHash.recommended()


def hash_password(value: str) -> str:
    return passwords.hash(value)


def verify_password(value: str, hashed: str) -> bool:
    try:
        return passwords.verify(value, hashed)
    except Exception:
        return False


def new_token() -> str:
    return secrets.token_urlsafe(36)


def digest(token: str) -> str:
    return hashlib.sha256(token.encode()).hexdigest()
