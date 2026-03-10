import smtplib
from email.mime.text import MIMEText
from email.mime.multipart import MIMEMultipart
import logging

logger = logging.getLogger(__name__)

async def send_email(
    smtp_host: str,
    smtp_port: int,
    smtp_username: str,
    smtp_password: str,
    from_email: str,
    to_email: str,
    subject: str,
    body_html: str,
    use_tls: bool = True
) -> tuple[bool, str]:
    """
    Send an email using SMTP
    Returns (success: bool, message: str)
    """
    try:
        msg = MIMEMultipart('alternative')
        msg['Subject'] = subject
        msg['From'] = from_email
        msg['To'] = to_email
        
        # Attach HTML body
        html_part = MIMEText(body_html, 'html')
        msg.attach(html_part)
        
        # Connect to SMTP server
        if use_tls:
            server = smtplib.SMTP(smtp_host, smtp_port, timeout=10)
            server.starttls()
        else:
            server = smtplib.SMTP_SSL(smtp_host, smtp_port, timeout=10)
        
        # Login and send
        server.login(smtp_username, smtp_password)
        server.sendmail(from_email, to_email, msg.as_string())
        server.quit()
        
        logger.info(f"Email sent successfully to {to_email}")
        return True, "Email sent successfully"
        
    except smtplib.SMTPAuthenticationError as e:
        logger.error(f"SMTP Authentication failed: {e}")
        return False, "SMTP authentication failed. Check username and password."
    except smtplib.SMTPConnectError as e:
        logger.error(f"SMTP Connection failed: {e}")
        return False, "Could not connect to SMTP server. Check host and port."
    except smtplib.SMTPException as e:
        logger.error(f"SMTP Error: {e}")
        return False, f"SMTP error: {str(e)}"
    except Exception as e:
        logger.error(f"Email send error: {e}")
        return False, f"Failed to send email: {str(e)}"


def generate_otp_email_html(otp_code: str, username: str) -> str:
    """Generate HTML email template for OTP code"""
    return f"""
    <!DOCTYPE html>
    <html>
    <head>
        <style>
            body {{ font-family: 'Segoe UI', Arial, sans-serif; background-color: #0a0e27; color: #e5e7eb; margin: 0; padding: 20px; }}
            .container {{ max-width: 500px; margin: 0 auto; background: linear-gradient(135deg, #1a1f3a 0%, #0f1428 100%); border-radius: 16px; padding: 40px; border: 1px solid #2a3150; }}
            .header {{ text-align: center; margin-bottom: 30px; }}
            .logo {{ font-size: 32px; font-weight: bold; color: #00d4ff; }}
            .otp-box {{ background: #0a0e27; border: 2px solid #00d4ff; border-radius: 12px; padding: 20px; text-align: center; margin: 30px 0; }}
            .otp-code {{ font-size: 36px; font-weight: bold; letter-spacing: 8px; color: #00d4ff; font-family: monospace; }}
            .message {{ color: #9ca3af; text-align: center; line-height: 1.6; }}
            .warning {{ color: #f59e0b; font-size: 14px; margin-top: 20px; text-align: center; }}
            .footer {{ text-align: center; margin-top: 30px; color: #6b7280; font-size: 12px; }}
        </style>
    </head>
    <body>
        <div class="container">
            <div class="header">
                <div class="logo">🔐 Secure Login</div>
            </div>
            <p class="message">Hello <strong>{username}</strong>,</p>
            <p class="message">Your two-factor authentication code is:</p>
            <div class="otp-box">
                <div class="otp-code">{otp_code}</div>
            </div>
            <p class="message">This code will expire in <strong>10 minutes</strong>.</p>
            <p class="warning">⚠️ If you didn't request this code, please ignore this email and ensure your account is secure.</p>
            <div class="footer">
                <p>Vagesh Anagani Portfolio - Admin Panel</p>
                <p>This is an automated security message.</p>
            </div>
        </div>
    </body>
    </html>
    """


def generate_test_email_html() -> str:
    """Generate HTML email template for SMTP test"""
    return """
    <!DOCTYPE html>
    <html>
    <head>
        <style>
            body { font-family: 'Segoe UI', Arial, sans-serif; background-color: #0a0e27; color: #e5e7eb; margin: 0; padding: 20px; }
            .container { max-width: 500px; margin: 0 auto; background: linear-gradient(135deg, #1a1f3a 0%, #0f1428 100%); border-radius: 16px; padding: 40px; border: 1px solid #2a3150; }
            .header { text-align: center; margin-bottom: 30px; }
            .logo { font-size: 32px; font-weight: bold; color: #10b981; }
            .success-box { background: #0a0e27; border: 2px solid #10b981; border-radius: 12px; padding: 20px; text-align: center; margin: 30px 0; }
            .check { font-size: 48px; }
            .message { color: #9ca3af; text-align: center; line-height: 1.6; }
            .footer { text-align: center; margin-top: 30px; color: #6b7280; font-size: 12px; }
        </style>
    </head>
    <body>
        <div class="container">
            <div class="header">
                <div class="logo">✉️ SMTP Test</div>
            </div>
            <div class="success-box">
                <div class="check">✅</div>
                <p style="color: #10b981; font-weight: bold; margin-top: 10px;">SMTP Configuration Successful!</p>
            </div>
            <p class="message">Your SMTP settings are correctly configured. You can now enable Two-Factor Authentication for your admin panel.</p>
            <div class="footer">
                <p>Vagesh Anagani Portfolio - Admin Panel</p>
            </div>
        </div>
    </body>
    </html>
    """
