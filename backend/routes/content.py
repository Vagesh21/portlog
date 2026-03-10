from fastapi import APIRouter, HTTPException, Depends, Header
from models_content import PersonalInfoUpdate, SkillUpdate, ProjectUpdate, CertificationUpdate, WebsiteSettings, ExperienceUpdate, EducationUpdate
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from typing import List, Optional

logger = logging.getLogger(__name__)

router = APIRouter(prefix="/content", tags=["content"])

# Get database connection
mongo_url = os.environ.get('MONGO_URL')
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ.get('DB_NAME', 'portfolio_db')]

# Default data to seed the database
DEFAULT_PERSONAL_INFO = {
    "name": "Vagesh Anagani",
    "title": "Cybersecurity & AI Systems Engineer",
    "subtitle": "Master's Candidate in Cybersecurity at AIH Melbourne",
    "location": "Melbourne, Australia",
    "email": "vagesh.anagani@gmail.com",
    "phone": "",
    "bio": "Ambitious IT professional and Master's candidate in Cybersecurity at AIH Melbourne, with a B.Tech in Information Technology. Hands-on experience across cybersecurity, AI/ML, networking, and full-stack development. Passionate about building secure, intelligent systems — from CCTV AI monitoring platforms to blockchain security solutions. Strong track record across internships, academic projects, and self-driven builds spanning Python, React, Docker, Linux, and cloud infrastructure.",
    "github": "https://github.com/Vagesh21",
    "linkedin": "https://www.linkedin.com/in/vagesh-anagani-777952240/"
}

DEFAULT_SKILLS = [
    {"category": "Cybersecurity (Penetration Testing, Threat Management)", "level": 90},
    {"category": "Networking (TCP/IP, VLAN, Firewalls)", "level": 85},
    {"category": "Python (FastAPI, AI/ML, Scripting)", "level": 88},
    {"category": "React & TailwindCSS", "level": 80},
    {"category": "MongoDB & SQL Databases", "level": 78},
    {"category": "Docker, Linux & Server Management", "level": 85},
    {"category": "AI/ML (OpenCV, Claude Vision, Classification)", "level": 82},
    {"category": "Blockchain (Ethereum, Smart Contracts)", "level": 75}
]

DEFAULT_PROJECTS = [
    {
        "id": 1,
        "title": "SENTINEL — AI-Powered CCTV Monitoring",
        "description": "Real-time AI-powered CCTV monitoring system with dual TP-Link Tapo cameras via RTSP, Python/OpenCV backend, Claude Vision for scene analysis, face detection, persistent person database, and WebSocket multi-tab dashboard.",
        "category": "AI & Security",
        "duration": "2024 - Present",
        "technologies": ["Python", "OpenCV", "Claude Vision API", "WebSocket", "React", "MongoDB"],
        "status": "Active",
        "highlights": ["Dual camera RTSP streaming integration", "AI-powered scene analysis and threat detection", "Face recognition with persistent database", "Real-time multi-tab dashboard"],
        "metrics": {"security_score": 95, "vulnerabilities_fixed": 8, "performance": 92}
    },
    {
        "id": 2,
        "title": "portlog — Cybersecurity Portfolio",
        "description": "This portfolio website featuring React frontend, FastAPI backend, MongoDB database, Docker containerization, admin CMS, visitor analytics, and JWT authentication.",
        "category": "Full-Stack Development",
        "duration": "2024 - Present",
        "technologies": ["React", "FastAPI", "MongoDB", "Docker", "TailwindCSS", "JWT"],
        "status": "Active",
        "highlights": ["Complete admin CMS for content management", "Real-time visitor analytics dashboard", "Secure JWT-based authentication with 2FA", "Docker deployment ready"],
        "metrics": {"security_score": 92, "vulnerabilities_fixed": 15, "performance": 90}
    },
    {
        "id": 3,
        "title": "Blockchain Secure Transaction System",
        "description": "Bachelor's capstone project implementing Ethereum-based secure transaction flow with smart contracts for tamper-proof financial operations.",
        "category": "Blockchain Security",
        "duration": "Dec 2023 - May 2024",
        "technologies": ["Ethereum", "Geth", "Smart Contracts", "Solidity", "Python"],
        "status": "Completed",
        "highlights": ["Ethereum blockchain implementation", "Secure smart contract development", "Transaction verification system", "Security audit and testing"],
        "metrics": {"security_score": 94, "vulnerabilities_fixed": 12, "performance": 88}
    },
    {
        "id": 4,
        "title": "Invoice Generator",
        "description": "Web application generating DOCX/PDF invoices from templates for Krishna Sai Tours & Travels with automated calculations and professional formatting.",
        "category": "Web Development",
        "duration": "2023",
        "technologies": ["Python", "Flask", "python-docx", "PDF Generation"],
        "status": "Completed",
        "highlights": ["Template-based document generation", "Automated invoice calculations", "Multiple export formats (DOCX, PDF)"],
        "metrics": {"security_score": 85, "vulnerabilities_fixed": 5, "performance": 95}
    },
    {
        "id": 5,
        "title": "Cybersecurity Lab Environment",
        "description": "Comprehensive security testing environment with Kali Linux, Metasploit, vulnerability scanning tools, password list generation (cupp), and Windows Server 2022 Active Directory with roaming profiles and GPOs.",
        "category": "Security Infrastructure",
        "duration": "2023 - Present",
        "technologies": ["Kali Linux", "Metasploit", "Windows Server 2022", "Active Directory", "GPO"],
        "status": "Active",
        "highlights": ["Penetration testing environment setup", "Active Directory domain configuration", "Group Policy management", "Vulnerability assessment tooling"],
        "metrics": {"security_score": 96, "vulnerabilities_fixed": 30, "performance": 88}
    },
    {
        "id": 6,
        "title": "Network Monitor Dashboard",
        "description": "Web dashboard showing live device availability (green/red status) with timestamps, historical graphs, and alerting for network monitoring.",
        "category": "Network Security",
        "duration": "2023",
        "technologies": ["Python", "React", "ICMP", "SQLite", "Recharts"],
        "status": "Completed",
        "highlights": ["Real-time device status monitoring", "Historical availability tracking", "Visual status indicators", "Alert notifications"],
        "metrics": {"security_score": 88, "vulnerabilities_fixed": 8, "performance": 94}
    }
]

DEFAULT_CERTIFICATIONS = [
    {"name": "Introduction to Cybersecurity", "issuer": "Cisco", "year": 2024, "verified": True, "color": "#00d4ff"},
    {"name": "Cybersecurity Essentials", "issuer": "Cisco", "year": 2024, "verified": True, "color": "#10b981"},
    {"name": "CyberOps Associate", "issuer": "Cisco", "year": 2024, "verified": True, "color": "#06b6d4"},
    {"name": "Cyber Threat Management", "issuer": "Cisco", "year": 2024, "verified": True, "color": "#0ea5e9"},
    {"name": "Cloud Computing", "issuer": "NPTEL", "year": 2023, "verified": True, "color": "#8b5cf6"},
    {"name": "Android Application Development", "issuer": "A.P.S.S.D.C", "year": 2023, "verified": True, "color": "#14b8a6"},
    {"name": "Learn Ethical Hacking From Scratch", "issuer": "Udemy", "year": 2023, "verified": True, "color": "#f59e0b"},
    {"name": "Project Management Professional (PMP)", "issuer": "Udemy", "year": 2023, "verified": True, "color": "#ec4899"},
    {"name": "Python Programming", "issuer": "A.P.S.S.D.C", "year": 2022, "verified": True, "color": "#3b82f6"},
    {"name": "AI For Everyone", "issuer": "Coursera", "year": 2021, "verified": True, "color": "#ef4444"}
]

DEFAULT_EXPERIENCE = [
    {
        "id": 1,
        "title": "AI CCTV System Developer",
        "company": "SENTINEL Project",
        "duration": "2024 - Present",
        "location": "Melbourne, Australia",
        "description": "Designing and building a dual-camera AI surveillance system with real-time scene analysis, face detection, and live dashboard.",
        "achievements": ["Integrated dual TP-Link Tapo cameras via RTSP", "Implemented Claude Vision API for intelligent scene analysis", "Built face detection with persistent person database", "Created WebSocket-based real-time multi-tab dashboard"]
    },
    {
        "id": 2,
        "title": "Blockchain Developer",
        "company": "Bachelor's Capstone Project",
        "duration": "Dec 2023 - May 2024",
        "location": "",
        "description": "Implemented Ethereum-based secure transaction flow as final year project.",
        "achievements": ["Developed smart contracts for secure transactions", "Configured Geth Ethereum node", "Implemented transaction verification and auditing", "Documented security best practices"]
    },
    {
        "id": 3,
        "title": "Cybersecurity Virtual Intern",
        "company": "EduSkills",
        "duration": "May 2023 - July 2023",
        "location": "",
        "description": "Completed security assessments and threat analysis tasks in a virtual internship program.",
        "achievements": ["Conducted comprehensive security assessments", "Performed threat analysis and reporting", "Implemented security controls based on ISO 27001", "Documented vulnerability findings and remediations"]
    },
    {
        "id": 4,
        "title": "AI & ML Intern",
        "company": "TeamYuva Techno Solutions",
        "duration": "Aug 2022 - Sep 2022",
        "location": "Hyderabad, India",
        "description": "Built classification models and ML pipelines using Python in an internship focused on AI/ML applications.",
        "achievements": ["Developed machine learning classification models", "Built data preprocessing and ML pipelines", "Implemented pattern recognition algorithms", "Collaborated on cross-functional AI projects"]
    }
]

DEFAULT_EDUCATION = [
    {
        "id": 1,
        "degree": "Master of Business Information Systems (Cybersecurity)",
        "institution": "Australian Institute of Higher Education (AIH)",
        "location": "Melbourne, Australia",
        "expected": "July 2026",
        "completed": "",
        "current": True
    },
    {
        "id": 2,
        "degree": "B.Tech in Information Technology",
        "institution": "SRK Institute Of Technology",
        "location": "India",
        "expected": "",
        "completed": "May 2024",
        "current": False
    }
]

# Seed database endpoint
@router.post("/seed")
async def seed_database():
    """Seed the database with default content"""
    try:
        # Check if already seeded
        existing = await db.personal_info.find_one()
        if existing:
            return {"success": True, "message": "Database already seeded"}
        
        # Seed personal info
        await db.personal_info.insert_one(DEFAULT_PERSONAL_INFO.copy())
        
        # Seed skills
        await db.skills.delete_many({})
        await db.skills.insert_many([s.copy() for s in DEFAULT_SKILLS])
        
        # Seed projects
        await db.projects.delete_many({})
        await db.projects.insert_many([p.copy() for p in DEFAULT_PROJECTS])
        
        # Seed certifications
        await db.certifications.delete_many({})
        await db.certifications.insert_many([c.copy() for c in DEFAULT_CERTIFICATIONS])
        
        # Seed experience
        await db.experience.delete_many({})
        await db.experience.insert_many([e.copy() for e in DEFAULT_EXPERIENCE])
        
        # Seed education
        await db.education.delete_many({})
        await db.education.insert_many([e.copy() for e in DEFAULT_EDUCATION])
        
        logger.info("Database seeded successfully")
        return {"success": True, "message": "Database seeded with default content"}
    except Exception as e:
        logger.error(f"Error seeding database: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Failed to seed database: {str(e)}")

# Get all content at once
@router.get("/all")
async def get_all_content():
    """Get all content for the portfolio"""
    try:
        personal_info = await db.personal_info.find_one({}, {"_id": 0})
        skills = await db.skills.find({}, {"_id": 0}).to_list(100)
        projects = await db.projects.find({}, {"_id": 0}).to_list(100)
        certifications = await db.certifications.find({}, {"_id": 0}).to_list(100)
        experience = await db.experience.find({}, {"_id": 0}).to_list(100)
        education = await db.education.find({}, {"_id": 0}).to_list(100)
        
        return {
            "personal_info": personal_info or DEFAULT_PERSONAL_INFO,
            "skills": skills if skills else DEFAULT_SKILLS,
            "projects": projects if projects else DEFAULT_PROJECTS,
            "certifications": certifications if certifications else DEFAULT_CERTIFICATIONS,
            "experience": experience if experience else DEFAULT_EXPERIENCE,
            "education": education if education else DEFAULT_EDUCATION
        }
    except Exception as e:
        logger.error(f"Error fetching all content: {str(e)}")
        raise HTTPException(status_code=500, detail="Failed to fetch content")

# Personal Info
@router.get("/personal-info")
async def get_personal_info():
    """Get current personal information"""
    try:
        info = await db.personal_info.find_one({}, {"_id": 0})
        if not info:
            return {"message": "No data found"}
        return info
    except Exception as e:
        logger.error(f"Error fetching personal info: {str(e)}")
        raise HTTPException(status_code=500, detail="Failed to fetch personal info")

@router.put("/personal-info")
async def update_personal_info(data: PersonalInfoUpdate):
    """Update personal information"""
    try:
        update_data = {k: v for k, v in data.dict().items() if v is not None}
        if not update_data:
            return {"success": False, "message": "No data to update"}
        
        result = await db.personal_info.update_one(
            {},
            {"$set": update_data},
            upsert=True
        )
        return {"success": True, "message": "Personal info updated successfully"}
    except Exception as e:
        logger.error(f"Error updating personal info: {str(e)}")
        raise HTTPException(status_code=500, detail="Failed to update personal info")

# Skills
@router.get("/skills")
async def get_skills():
    """Get all skills"""
    try:
        skills = await db.skills.find({}, {"_id": 0}).to_list(100)
        return {"skills": skills}
    except Exception as e:
        logger.error(f"Error fetching skills: {str(e)}")
        raise HTTPException(status_code=500, detail="Failed to fetch skills")

@router.post("/skills")
async def add_skill(skill: SkillUpdate):
    """Add a new skill"""
    try:
        await db.skills.insert_one(skill.dict())
        return {"success": True, "message": "Skill added successfully"}
    except Exception as e:
        logger.error(f"Error adding skill: {str(e)}")
        raise HTTPException(status_code=500, detail="Failed to add skill")

@router.put("/skills/{category}")
async def update_skill(category: str, skill: SkillUpdate):
    """Update a skill"""
    try:
        result = await db.skills.update_one(
            {"category": category},
            {"$set": skill.dict()}
        )
        if result.modified_count == 0:
            raise HTTPException(status_code=404, detail="Skill not found")
        return {"success": True, "message": "Skill updated successfully"}
    except Exception as e:
        logger.error(f"Error updating skill: {str(e)}")
        raise HTTPException(status_code=500, detail="Failed to update skill")

@router.delete("/skills/{category}")
async def delete_skill(category: str):
    """Delete a skill"""
    try:
        result = await db.skills.delete_one({"category": category})
        if result.deleted_count == 0:
            raise HTTPException(status_code=404, detail="Skill not found")
        return {"success": True, "message": "Skill deleted successfully"}
    except Exception as e:
        logger.error(f"Error deleting skill: {str(e)}")
        raise HTTPException(status_code=500, detail="Failed to delete skill")

# Projects
@router.get("/projects")
async def get_projects():
    """Get all projects"""
    try:
        projects = await db.projects.find({}, {"_id": 0}).to_list(100)
        return {"projects": projects}
    except Exception as e:
        logger.error(f"Error fetching projects: {str(e)}")
        raise HTTPException(status_code=500, detail="Failed to fetch projects")

@router.post("/projects")
async def add_project(project: ProjectUpdate):
    """Add a new project"""
    try:
        project_dict = project.dict()
        # Generate new ID
        max_project = await db.projects.find_one(sort=[("id", -1)])
        project_dict['id'] = (max_project.get('id', 0) + 1) if max_project else 1
        
        await db.projects.insert_one(project_dict)
        return {"success": True, "message": "Project added successfully", "id": project_dict['id']}
    except Exception as e:
        logger.error(f"Error adding project: {str(e)}")
        raise HTTPException(status_code=500, detail="Failed to add project")

@router.put("/projects/{project_id}")
async def update_project(project_id: int, project: ProjectUpdate):
    """Update a project"""
    try:
        result = await db.projects.update_one(
            {"id": project_id},
            {"$set": project.dict(exclude={'id'})}
        )
        if result.modified_count == 0:
            raise HTTPException(status_code=404, detail="Project not found")
        return {"success": True, "message": "Project updated successfully"}
    except Exception as e:
        logger.error(f"Error updating project: {str(e)}")
        raise HTTPException(status_code=500, detail="Failed to update project")

@router.delete("/projects/{project_id}")
async def delete_project(project_id: int):
    """Delete a project"""
    try:
        result = await db.projects.delete_one({"id": project_id})
        if result.deleted_count == 0:
            raise HTTPException(status_code=404, detail="Project not found")
        return {"success": True, "message": "Project deleted successfully"}
    except Exception as e:
        logger.error(f"Error deleting project: {str(e)}")
        raise HTTPException(status_code=500, detail="Failed to delete project")

# Certifications
@router.get("/certifications")
async def get_certifications():
    """Get all certifications"""
    try:
        certs = await db.certifications.find({}, {"_id": 0}).to_list(100)
        return {"certifications": certs}
    except Exception as e:
        logger.error(f"Error fetching certifications: {str(e)}")
        raise HTTPException(status_code=500, detail="Failed to fetch certifications")

@router.post("/certifications")
async def add_certification(cert: CertificationUpdate):
    """Add a new certification"""
    try:
        await db.certifications.insert_one(cert.dict())
        return {"success": True, "message": "Certification added successfully"}
    except Exception as e:
        logger.error(f"Error adding certification: {str(e)}")
        raise HTTPException(status_code=500, detail="Failed to add certification")

@router.delete("/certifications/{cert_name}")
async def delete_certification(cert_name: str):
    """Delete a certification"""
    try:
        result = await db.certifications.delete_one({"name": cert_name})
        if result.deleted_count == 0:
            raise HTTPException(status_code=404, detail="Certification not found")
        return {"success": True, "message": "Certification deleted successfully"}
    except Exception as e:
        logger.error(f"Error deleting certification: {str(e)}")
        raise HTTPException(status_code=500, detail="Failed to delete certification")

# Website Settings
@router.get("/settings")
async def get_settings():
    """Get website settings"""
    try:
        settings = await db.settings.find_one({}, {"_id": 0})
        if not settings:
            return {
                "theme_color": "#00d4ff",
                "enable_analytics": True,
                "enable_contact_form": True,
                "enable_threat_map": True
            }
        return settings
    except Exception as e:
        logger.error(f"Error fetching settings: {str(e)}")
        raise HTTPException(status_code=500, detail="Failed to fetch settings")

@router.put("/settings")
async def update_settings(settings: WebsiteSettings):
    """Update website settings"""
    try:
        update_data = {k: v for k, v in settings.dict().items() if v is not None}
        result = await db.settings.update_one(
            {},
            {"$set": update_data},
            upsert=True
        )
        return {"success": True, "message": "Settings updated successfully"}
    except Exception as e:
        logger.error(f"Error updating settings: {str(e)}")
        raise HTTPException(status_code=500, detail="Failed to update settings")

# Experience
@router.get("/experience")
async def get_experience():
    """Get all experience"""
    try:
        experience = await db.experience.find({}, {"_id": 0}).to_list(100)
        return {"experience": experience if experience else DEFAULT_EXPERIENCE}
    except Exception as e:
        logger.error(f"Error fetching experience: {str(e)}")
        raise HTTPException(status_code=500, detail="Failed to fetch experience")

@router.post("/experience")
async def add_experience(exp: ExperienceUpdate):
    """Add a new experience"""
    try:
        exp_dict = exp.dict()
        max_exp = await db.experience.find_one(sort=[("id", -1)])
        exp_dict['id'] = (max_exp.get('id', 0) + 1) if max_exp else 1
        await db.experience.insert_one(exp_dict)
        return {"success": True, "message": "Experience added successfully", "id": exp_dict['id']}
    except Exception as e:
        logger.error(f"Error adding experience: {str(e)}")
        raise HTTPException(status_code=500, detail="Failed to add experience")

@router.put("/experience/{exp_id}")
async def update_experience(exp_id: int, exp: ExperienceUpdate):
    """Update experience"""
    try:
        result = await db.experience.update_one(
            {"id": exp_id},
            {"$set": exp.dict(exclude={'id'})}
        )
        if result.modified_count == 0:
            raise HTTPException(status_code=404, detail="Experience not found")
        return {"success": True, "message": "Experience updated successfully"}
    except Exception as e:
        logger.error(f"Error updating experience: {str(e)}")
        raise HTTPException(status_code=500, detail="Failed to update experience")

@router.delete("/experience/{exp_id}")
async def delete_experience(exp_id: int):
    """Delete experience"""
    try:
        result = await db.experience.delete_one({"id": exp_id})
        if result.deleted_count == 0:
            raise HTTPException(status_code=404, detail="Experience not found")
        return {"success": True, "message": "Experience deleted successfully"}
    except Exception as e:
        logger.error(f"Error deleting experience: {str(e)}")
        raise HTTPException(status_code=500, detail="Failed to delete experience")

# Education
@router.get("/education")
async def get_education():
    """Get all education"""
    try:
        education = await db.education.find({}, {"_id": 0}).to_list(100)
        return {"education": education if education else DEFAULT_EDUCATION}
    except Exception as e:
        logger.error(f"Error fetching education: {str(e)}")
        raise HTTPException(status_code=500, detail="Failed to fetch education")

@router.post("/education")
async def add_education(edu: EducationUpdate):
    """Add a new education"""
    try:
        edu_dict = edu.dict()
        max_edu = await db.education.find_one(sort=[("id", -1)])
        edu_dict['id'] = (max_edu.get('id', 0) + 1) if max_edu else 1
        await db.education.insert_one(edu_dict)
        return {"success": True, "message": "Education added successfully", "id": edu_dict['id']}
    except Exception as e:
        logger.error(f"Error adding education: {str(e)}")
        raise HTTPException(status_code=500, detail="Failed to add education")

@router.put("/education/{edu_id}")
async def update_education(edu_id: int, edu: EducationUpdate):
    """Update education"""
    try:
        result = await db.education.update_one(
            {"id": edu_id},
            {"$set": edu.dict(exclude={'id'})}
        )
        if result.modified_count == 0:
            raise HTTPException(status_code=404, detail="Education not found")
        return {"success": True, "message": "Education updated successfully"}
    except Exception as e:
        logger.error(f"Error updating education: {str(e)}")
        raise HTTPException(status_code=500, detail="Failed to update education")

@router.delete("/education/{edu_id}")
async def delete_education(edu_id: int):
    """Delete education"""
    try:
        result = await db.education.delete_one({"id": edu_id})
        if result.deleted_count == 0:
            raise HTTPException(status_code=404, detail="Education not found")
        return {"success": True, "message": "Education deleted successfully"}
    except Exception as e:
        logger.error(f"Error deleting education: {str(e)}")
        raise HTTPException(status_code=500, detail="Failed to delete education")
