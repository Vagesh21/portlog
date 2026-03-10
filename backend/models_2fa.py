from pydantic import BaseModel, Field, EmailStr
from typing import Optional
from datetime import datetime
import uuid

# SMTP Settings Models
class SMTPSettingsCreate(BaseModel):
    host: str
    port: int
    username: str
    password: str
    from_email: EmailStr
    use_tls: bool = True

class SMTPSettingsResponse(BaseModel):
    host: str
    port: int
    username: str
    from_email: str
    use_tls: bool
    configured: bool = True
    last_tested: Optional[datetime] = None
    test_status: Optional[str] = None

class SMTPTestRequest(BaseModel):
    test_email: EmailStr

class SMTPTestResponse(BaseModel):
    success: bool
    message: str

# 2FA Models
class TwoFactorEnableRequest(BaseModel):
    pass  # No additional data needed

class TwoFactorDisableRequest(BaseModel):
    password: str  # Require password to disable 2FA

class OTPVerifyRequest(BaseModel):
    otp_code: str
    partial_token: str

class OTPResendRequest(BaseModel):
    partial_token: str

class TwoFactorStatusResponse(BaseModel):
    enabled: bool
    smtp_configured: bool

class OTPCode(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    username: str
    code: str
    created_at: datetime = Field(default_factory=datetime.utcnow)
    expires_at: datetime
    verified: bool = False

class PartialTokenData(BaseModel):
    username: str
    type: str = "partial"  # "partial" or "full"
    exp: datetime
