from fastapi import APIRouter, HTTPException, Depends, Header
from models_2fa import (
    SMTPSettingsCreate, SMTPSettingsResponse, SMTPTestRequest, SMTPTestResponse,
    TwoFactorEnableRequest, TwoFactorDisableRequest, OTPVerifyRequest, OTPResendRequest,
    TwoFactorStatusResponse
)
from utils.encryption import encrypt_value, decrypt_value
from utils.email import send_email, generate_otp_email_html, generate_test_email_html
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
import secrets
import random
import jwt
from datetime import datetime, timedelta, timezone
from typing import Optional
import hashlib

logger = logging.getLogger(__name__)

router = APIRouter(prefix="/admin/2fa", tags=["two-factor-authentication"])

# Get database connection
mongo_url = os.environ.get('MONGO_URL')
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ.get('DB_NAME', 'portfolio_db')]

# JWT Settings
SECRET_KEY = os.environ.get('JWT_SECRET_KEY', 'your-secret-key-change-this-in-production')
ALGORITHM = "HS256"
OTP_EXPIRY_MINUTES = 10


def hash_password(password: str) -> str:
    """Hash password using SHA256"""
    return hashlib.sha256(password.encode()).hexdigest()


def generate_otp() -> str:
    """Generate a 6-digit OTP"""
    return str(random.randint(100000, 999999))


def create_partial_token(username: str) -> str:
    """Create a partial JWT token (for 2FA flow)"""
    expire = datetime.now(timezone.utc) + timedelta(minutes=15)
    to_encode = {"sub": username, "type": "partial", "exp": expire}
    return jwt.encode(to_encode, SECRET_KEY, algorithm=ALGORITHM)


def create_full_token(username: str) -> str:
    """Create a full JWT token (after 2FA verification)"""
    expire = datetime.now(timezone.utc) + timedelta(hours=24)
    to_encode = {"sub": username, "type": "full", "exp": expire}
    return jwt.encode(to_encode, SECRET_KEY, algorithm=ALGORITHM)


def verify_partial_token(token: str) -> Optional[str]:
    """Verify partial token and return username"""
    try:
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        token_type = payload.get("type")
        username = payload.get("sub")
        if token_type != "partial" or not username:
            return None
        return username
    except jwt.ExpiredSignatureError:
        return None
    except jwt.JWTError:
        return None


async def get_current_user(authorization: str = Header(None)):
    """Dependency to get current authenticated user (full token)"""
    if not authorization:
        raise HTTPException(status_code=401, detail="Not authenticated")
    
    try:
        scheme, token = authorization.split()
        if scheme.lower() != 'bearer':
            raise HTTPException(status_code=401, detail="Invalid authentication scheme")
    except ValueError:
        raise HTTPException(status_code=401, detail="Invalid authorization header")
    
    try:
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        username = payload.get("sub")
        token_type = payload.get("type", "full")
        
        if not username:
            raise HTTPException(status_code=401, detail="Invalid token")
        
        # Partial tokens can't access most endpoints
        if token_type == "partial":
            raise HTTPException(status_code=401, detail="2FA verification required")
            
    except jwt.ExpiredSignatureError:
        raise HTTPException(status_code=401, detail="Token expired")
    except jwt.JWTError:
        raise HTTPException(status_code=401, detail="Invalid token")
    
    user = await db.admin_users.find_one({"username": username})
    if not user:
        raise HTTPException(status_code=401, detail="User not found")
    
    return username


async def get_smtp_settings():
    """Get SMTP settings from database"""
    settings = await db.smtp_settings.find_one({}, {"_id": 0})
    return settings


# SMTP Settings Endpoints
@router.get("/smtp", response_model=SMTPSettingsResponse)
async def get_smtp_config(current_user: str = Depends(get_current_user)):
    """Get current SMTP configuration (password hidden)"""
    settings = await get_smtp_settings()
    if not settings:
        return SMTPSettingsResponse(
            host="",
            port=587,
            username="",
            from_email="",
            use_tls=True,
            configured=False
        )
    
    return SMTPSettingsResponse(
        host=settings.get("host", ""),
        port=settings.get("port", 587),
        username=settings.get("username", ""),
        from_email=settings.get("from_email", ""),
        use_tls=settings.get("use_tls", True),
        configured=True,
        last_tested=settings.get("last_tested"),
        test_status=settings.get("test_status")
    )


@router.post("/smtp")
async def save_smtp_settings(
    settings: SMTPSettingsCreate,
    current_user: str = Depends(get_current_user)
):
    """Save SMTP settings (password encrypted)"""
    try:
        # Encrypt the password
        encrypted_password = encrypt_value(settings.password)
        
        smtp_doc = {
            "host": settings.host,
            "port": settings.port,
            "username": settings.username,
            "password_encrypted": encrypted_password,
            "from_email": settings.from_email,
            "use_tls": settings.use_tls,
            "updated_at": datetime.now(timezone.utc),
            "updated_by": current_user
        }
        
        # Upsert (update or insert)
        await db.smtp_settings.update_one(
            {},
            {"$set": smtp_doc},
            upsert=True
        )
        
        logger.info(f"SMTP settings saved by {current_user}")
        return {"success": True, "message": "SMTP settings saved successfully"}
        
    except Exception as e:
        logger.error(f"Error saving SMTP settings: {e}")
        raise HTTPException(status_code=500, detail="Failed to save SMTP settings")


@router.post("/smtp/test", response_model=SMTPTestResponse)
async def test_smtp(
    test_req: SMTPTestRequest,
    current_user: str = Depends(get_current_user)
):
    """Send a test email to verify SMTP configuration"""
    try:
        settings = await get_smtp_settings()
        if not settings:
            return SMTPTestResponse(success=False, message="SMTP not configured")
        
        # Decrypt password
        password = decrypt_value(settings.get("password_encrypted", ""))
        
        # Send test email
        success, message = await send_email(
            smtp_host=settings["host"],
            smtp_port=settings["port"],
            smtp_username=settings["username"],
            smtp_password=password,
            from_email=settings["from_email"],
            to_email=test_req.test_email,
            subject="Portfolio Admin - SMTP Test Email",
            body_html=generate_test_email_html(),
            use_tls=settings.get("use_tls", True)
        )
        
        # Update test status
        await db.smtp_settings.update_one(
            {},
            {"$set": {
                "last_tested": datetime.now(timezone.utc),
                "test_status": "success" if success else "failed"
            }}
        )
        
        return SMTPTestResponse(success=success, message=message)
        
    except Exception as e:
        logger.error(f"SMTP test error: {e}")
        return SMTPTestResponse(success=False, message=str(e))


# 2FA Endpoints
@router.get("/status", response_model=TwoFactorStatusResponse)
async def get_2fa_status(current_user: str = Depends(get_current_user)):
    """Get current 2FA status"""
    user = await db.admin_users.find_one({"username": current_user})
    smtp_settings = await get_smtp_settings()
    
    return TwoFactorStatusResponse(
        enabled=user.get("two_factor_enabled", False) if user else False,
        smtp_configured=bool(smtp_settings)
    )


@router.post("/enable")
async def enable_2fa(current_user: str = Depends(get_current_user)):
    """Enable 2FA for the admin user"""
    try:
        # Check if SMTP is configured
        smtp_settings = await get_smtp_settings()
        if not smtp_settings:
            raise HTTPException(
                status_code=400,
                detail="SMTP must be configured before enabling 2FA"
            )
        
        # Check if last test was successful
        if smtp_settings.get("test_status") != "success":
            raise HTTPException(
                status_code=400,
                detail="Please test SMTP configuration successfully before enabling 2FA"
            )
        
        # Enable 2FA for user
        await db.admin_users.update_one(
            {"username": current_user},
            {"$set": {"two_factor_enabled": True}}
        )
        
        logger.info(f"2FA enabled for user: {current_user}")
        return {"success": True, "message": "Two-factor authentication enabled"}
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error enabling 2FA: {e}")
        raise HTTPException(status_code=500, detail="Failed to enable 2FA")


@router.post("/disable")
async def disable_2fa(
    disable_req: TwoFactorDisableRequest,
    current_user: str = Depends(get_current_user)
):
    """Disable 2FA (requires password confirmation)"""
    try:
        # Verify password
        user = await db.admin_users.find_one({"username": current_user})
        if not user:
            raise HTTPException(status_code=404, detail="User not found")
        
        password_hash = hash_password(disable_req.password)
        if password_hash != user.get("password_hash"):
            return {"success": False, "message": "Invalid password"}
        
        # Disable 2FA
        await db.admin_users.update_one(
            {"username": current_user},
            {"$set": {"two_factor_enabled": False}}
        )
        
        logger.info(f"2FA disabled for user: {current_user}")
        return {"success": True, "message": "Two-factor authentication disabled"}
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error disabling 2FA: {e}")
        raise HTTPException(status_code=500, detail="Failed to disable 2FA")


@router.post("/verify")
async def verify_otp(verify_req: OTPVerifyRequest):
    """Verify OTP and exchange partial token for full token"""
    try:
        # Verify partial token
        username = verify_partial_token(verify_req.partial_token)
        if not username:
            raise HTTPException(status_code=401, detail="Invalid or expired partial token")
        
        # Find OTP
        otp_record = await db.otp_codes.find_one({
            "username": username,
            "code": verify_req.otp_code,
            "verified": False,
            "expires_at": {"$gt": datetime.now(timezone.utc)}
        })
        
        if not otp_record:
            return {"success": False, "message": "Invalid or expired OTP code"}
        
        # Mark OTP as verified
        await db.otp_codes.update_one(
            {"_id": otp_record["_id"]},
            {"$set": {"verified": True}}
        )
        
        # Get user info
        user = await db.admin_users.find_one({"username": username})
        
        # Update last login
        await db.admin_users.update_one(
            {"username": username},
            {"$set": {"last_login": datetime.now(timezone.utc)}}
        )
        
        # Create full token
        full_token = create_full_token(username)
        
        logger.info(f"2FA verified for user: {username}")
        return {
            "success": True,
            "token": full_token,
            "message": "2FA verification successful",
            "user": {
                "username": username,
                "last_login": user.get("last_login") if user else None
            }
        }
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"OTP verification error: {e}")
        raise HTTPException(status_code=500, detail="Verification failed")


@router.post("/resend")
async def resend_otp(resend_req: OTPResendRequest):
    """Resend OTP email"""
    try:
        # Verify partial token
        username = verify_partial_token(resend_req.partial_token)
        if not username:
            raise HTTPException(status_code=401, detail="Invalid or expired session")
        
        # Get user email
        user = await db.admin_users.find_one({"username": username})
        if not user:
            raise HTTPException(status_code=404, detail="User not found")
        
        user_email = user.get("email")
        if not user_email:
            # Use SMTP from_email as fallback
            smtp_settings = await get_smtp_settings()
            if smtp_settings:
                user_email = smtp_settings.get("from_email")
        
        if not user_email:
            raise HTTPException(status_code=400, detail="No email configured for user")
        
        # Generate new OTP
        otp_code = generate_otp()
        expires_at = datetime.now(timezone.utc) + timedelta(minutes=OTP_EXPIRY_MINUTES)
        
        # Invalidate old OTPs
        await db.otp_codes.update_many(
            {"username": username, "verified": False},
            {"$set": {"expires_at": datetime.now(timezone.utc)}}
        )
        
        # Store new OTP
        await db.otp_codes.insert_one({
            "username": username,
            "code": otp_code,
            "created_at": datetime.now(timezone.utc),
            "expires_at": expires_at,
            "verified": False
        })
        
        # Send OTP email
        smtp_settings = await get_smtp_settings()
        password = decrypt_value(smtp_settings.get("password_encrypted", ""))
        
        success, message = await send_email(
            smtp_host=smtp_settings["host"],
            smtp_port=smtp_settings["port"],
            smtp_username=smtp_settings["username"],
            smtp_password=password,
            from_email=smtp_settings["from_email"],
            to_email=user_email,
            subject="Your 2FA Code - Portfolio Admin",
            body_html=generate_otp_email_html(otp_code, username),
            use_tls=smtp_settings.get("use_tls", True)
        )
        
        if not success:
            logger.error(f"Failed to resend OTP: {message}")
            return {"success": False, "message": "Failed to send OTP email"}
        
        return {"success": True, "message": "OTP code sent to your email"}
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Resend OTP error: {e}")
        raise HTTPException(status_code=500, detail="Failed to resend OTP")


# Helper function to send OTP during login (called from auth.py)
async def send_otp_for_login(username: str, user_email: str) -> tuple[bool, str, str]:
    """
    Send OTP for 2FA login flow
    Returns (success, message, partial_token)
    """
    try:
        smtp_settings = await get_smtp_settings()
        if not smtp_settings:
            return False, "SMTP not configured", ""
        
        # Generate OTP
        otp_code = generate_otp()
        expires_at = datetime.now(timezone.utc) + timedelta(minutes=OTP_EXPIRY_MINUTES)
        
        # Store OTP
        await db.otp_codes.insert_one({
            "username": username,
            "code": otp_code,
            "created_at": datetime.now(timezone.utc),
            "expires_at": expires_at,
            "verified": False
        })
        
        # Send email
        password = decrypt_value(smtp_settings.get("password_encrypted", ""))
        success, message = await send_email(
            smtp_host=smtp_settings["host"],
            smtp_port=smtp_settings["port"],
            smtp_username=smtp_settings["username"],
            smtp_password=password,
            from_email=smtp_settings["from_email"],
            to_email=user_email,
            subject="Your 2FA Code - Portfolio Admin",
            body_html=generate_otp_email_html(otp_code, username),
            use_tls=smtp_settings.get("use_tls", True)
        )
        
        if success:
            partial_token = create_partial_token(username)
            return True, "OTP sent to your email", partial_token
        else:
            return False, message, ""
            
    except Exception as e:
        logger.error(f"Send OTP error: {e}")
        return False, str(e), ""
