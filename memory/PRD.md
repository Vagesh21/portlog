# Vagesh Anagani - Cybersecurity Portfolio (portlog)

## PRD - Product Requirements Document

### Original Problem Statement
Implement 2FA flow and Admin Panel redesign for the cybersecurity portfolio:

1. **2FA Flow Implementation**:
   - Admin login with username/password → if 2FA disabled, grant JWT immediately
   - If 2FA enabled → return partial token and prompt for OTP code
   - 6-digit OTP sent via SMTP email → verify → issue full JWT
   - OTP codes: valid for 10 minutes, stored with MongoDB TTL index

2. **Admin Panel Upgrade**:
   - Dashboard: stats cards with animated counters, visitor world map, charts
   - Visitors Tab: paginated table with visitor details
   - Settings Tab with sub-tabs: SMTP, 2FA, Change Password, Site Settings
   - Content Management: CMS for portfolio content

### User Personas
1. **Vagesh Anagani (Admin)** - Portfolio owner managing content and monitoring analytics
2. **Recruiters/Employers** - Viewing portfolio, projects, and certifications
3. **Technical Contacts** - Developers and cybersecurity professionals

### Core Requirements (Static)
- ✅ React frontend with dark cybersecurity theme
- ✅ FastAPI backend with JWT authentication
- ✅ MongoDB database with TTL indexes
- ✅ Docker-ready deployment
- ✅ 2FA with SMTP email OTP
- ✅ Fernet encryption for SMTP credentials

### What's Been Implemented
**Date: March 10, 2026**

#### Backend 2FA & Security
- ✅ `POST /api/admin/2fa/enable` - Enable 2FA (requires SMTP configured)
- ✅ `POST /api/admin/2fa/disable` - Disable 2FA (requires password)
- ✅ `POST /api/admin/2fa/verify` - Verify OTP, exchange partial token for full JWT
- ✅ `POST /api/admin/2fa/resend` - Resend OTP email
- ✅ `GET /api/admin/2fa/status` - Get 2FA status
- ✅ SMTP Settings API (save, get, test)
- ✅ Fernet encryption for SMTP passwords
- ✅ MongoDB TTL index for OTP auto-expiration

#### Frontend Admin Panel
- ✅ Dashboard with animated counter stats
- ✅ Real-time visitor world map (react-simple-maps)
- ✅ Recharts visualizations (Line, Bar, Pie charts)
- ✅ Visitors tab with paginated table
- ✅ Settings sub-tabs (SMTP, 2FA, Change Password, Site Settings)
- ✅ Content Management for all portfolio sections
- ✅ 2FA login flow with OTP input

#### Content Updates
- ✅ Seeded with Vagesh Anagani's actual data
- ✅ SENTINEL AI-Powered CCTV project
- ✅ Blockchain Secure Transaction System
- ✅ Cybersecurity Lab Environment
- ✅ All certifications (Cisco, NPTEL, Udemy, Coursera)
- ✅ Experience and Education records

### Prioritized Backlog

#### P0 - Critical (None remaining)
All critical features implemented and tested.

#### P1 - High Priority
- [ ] Email notification alerts for new contact messages
- [ ] Session management (view/revoke active sessions)
- [ ] Rate limiting on login attempts

#### P2 - Medium Priority
- [ ] CSV export for visitor data
- [ ] Advanced analytics filtering by date range
- [ ] Backup/restore functionality for content

### Next Tasks
1. Test 2FA flow end-to-end with real SMTP credentials
2. Consider adding WebSocket for real-time visitor notifications
3. Implement email alerts for contact form submissions

### API Endpoints Summary

| Endpoint | Method | Description | Auth Required |
|----------|--------|-------------|---------------|
| `/api/auth/login` | POST | Login (returns full/partial token) | No |
| `/api/auth/change-password` | POST | Change password | Yes |
| `/api/admin/2fa/status` | GET | Get 2FA status | Yes |
| `/api/admin/2fa/smtp` | GET/POST | SMTP settings | Yes |
| `/api/admin/2fa/smtp/test` | POST | Test SMTP | Yes |
| `/api/admin/2fa/enable` | POST | Enable 2FA | Yes |
| `/api/admin/2fa/disable` | POST | Disable 2FA | Yes |
| `/api/admin/2fa/verify` | POST | Verify OTP | No (partial token) |
| `/api/admin/2fa/resend` | POST | Resend OTP | No (partial token) |
| `/api/content/all` | GET | Get all content | No |
| `/api/analytics/stats` | GET | Get analytics | No |

### Default Credentials
- **Username**: admin
- **Password**: password
- **Note**: Change password after first login!

### Tech Stack
- Frontend: React, TailwindCSS, Recharts, react-simple-maps
- Backend: FastAPI, Python, JWT, Fernet encryption
- Database: MongoDB with TTL indexes
- Authentication: JWT with 2FA OTP via email
