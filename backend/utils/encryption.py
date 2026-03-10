from cryptography.fernet import Fernet
import os
import base64
import hashlib

def get_encryption_key():
    """Get or generate Fernet encryption key from environment or derive from secret"""
    secret = os.environ.get('ENCRYPTION_SECRET', os.environ.get('JWT_SECRET_KEY', 'default-encryption-secret-key'))
    # Derive a 32-byte key from the secret
    key = hashlib.sha256(secret.encode()).digest()
    return base64.urlsafe_b64encode(key)

def encrypt_value(value: str) -> str:
    """Encrypt a string value"""
    if not value:
        return value
    key = get_encryption_key()
    f = Fernet(key)
    encrypted = f.encrypt(value.encode())
    return encrypted.decode()

def decrypt_value(encrypted_value: str) -> str:
    """Decrypt an encrypted string value"""
    if not encrypted_value:
        return encrypted_value
    try:
        key = get_encryption_key()
        f = Fernet(key)
        decrypted = f.decrypt(encrypted_value.encode())
        return decrypted.decode()
    except Exception:
        # If decryption fails, return original (might be unencrypted legacy data)
        return encrypted_value
