from fastapi import FastAPI, APIRouter, HTTPException, Request, Response, Depends
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field
from typing import List, Optional, Dict
import uuid
from datetime import datetime, timezone, timedelta
from emergentintegrations.llm.chat import LlmChat, UserMessage
import asyncio
import base64
import aiohttp

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# Create the main app without a prefix
app = FastAPI()

# Create a router with the /api prefix
api_router = APIRouter(prefix="/api")

# Emergent LLM Key
EMERGENT_LLM_KEY = os.environ.get('EMERGENT_LLM_KEY')

# ============= Models =============

class User(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    email: str
    name: str
    picture: str
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class Session(BaseModel):
    session_token: str
    user_id: str
    expires_at: datetime

class BlogEmpire(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    user_id: str
    niche: str
    status: str  # "launching", "active", "paused"
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
    revenue_data: Dict = Field(default_factory=dict)
    config: Dict = Field(default_factory=dict)
    blog_url: Optional[str] = None
    metrics: Dict = Field(default_factory=lambda: {
        "total_revenue": 0,
        "monthly_revenue": 0,
        "total_articles": 0,
        "total_traffic": 0,
        "active_agents": 8
    })

class Agent(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    blog_id: str
    agent_type: str  # "ceo", "research", "content", "marketing", "revenue", "technical"
    status: str  # "idle", "working", "completed"
    current_task: Optional[str] = None
    metrics: Dict = Field(default_factory=dict)
    last_activity: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class Content(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    blog_id: str
    content_type: str  # "article", "social", "email"
    title: str
    content_text: str
    image_url: Optional[str] = None
    status: str  # "draft", "published"
    performance_metrics: Dict = Field(default_factory=dict)
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class RevenueStream(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    blog_id: str
    stream_type: str  # "ads", "affiliate", "products", "sponsored"
    earnings: float
    date: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

# Request/Response Models
class BlogEmpireCreate(BaseModel):
    niche: str
    business_model: List[str]
    target_market: Dict

class SessionDataResponse(BaseModel):
    session_token: str
    user: User

# ============= Authentication =============

async def get_current_user(request: Request) -> Optional[User]:
    """Get current user from session token in cookie or Authorization header"""
    session_token = request.cookies.get("session_token")
    
    if not session_token:
        auth_header = request.headers.get("Authorization")
        if auth_header and auth_header.startswith("Bearer "):
            session_token = auth_header.split(" ")[1]
    
    if not session_token:
        return None
    
    session = await db.sessions.find_one({"session_token": session_token})
    if not session or session['expires_at'] < datetime.now(timezone.utc):
        return None
    
    user = await db.users.find_one({"id": session['user_id']})
    return User(**user) if user else None

@api_router.get("/auth/session")
async def get_session(request: Request):
    """Check if user has valid session"""
    user = await get_current_user(request)
    if not user:
        raise HTTPException(status_code=401, detail="Not authenticated")
    return {"user": user}

@api_router.post("/auth/session-data")
async def process_session_id(request: Request, response: Response):
    """Process session_id from Emergent OAuth and create session"""
    session_id = request.headers.get("X-Session-ID")
    if not session_id:
        raise HTTPException(status_code=400, detail="X-Session-ID header required")
    
    # Call Emergent Auth API to get user data
    async with aiohttp.ClientSession() as session:
        async with session.get(
            "https://demobackend.emergentagent.com/auth/v1/env/oauth/session-data",
            headers={"X-Session-ID": session_id}
        ) as resp:
            if resp.status != 200:
                raise HTTPException(status_code=400, detail="Invalid session_id")
            data = await resp.json()
    
    # Check if user exists
    existing_user = await db.users.find_one({"email": data["email"]})
    
    if existing_user:
        user = User(**existing_user)
    else:
        user = User(
            id=str(uuid.uuid4()),
            email=data["email"],
            name=data["name"],
            picture=data["picture"]
        )
        await db.users.insert_one(user.dict())
    
    # Create session
    session_token = data["session_token"]
    expires_at = datetime.now(timezone.utc) + timedelta(days=7)
    
    new_session = Session(
        session_token=session_token,
        user_id=user.id,
        expires_at=expires_at
    )
    
    # Delete old sessions for this user
    await db.sessions.delete_many({"user_id": user.id})
    await db.sessions.insert_one(new_session.dict())
    
    # Set cookie
    response.set_cookie(
        key="session_token",
        value=session_token,
        httponly=True,
        secure=True,
        samesite="none",
        path="/",
        max_age=7 * 24 * 60 * 60
    )
    
    return {"session_token": session_token, "user": user}

@api_router.post("/auth/logout")
async def logout(request: Request, response: Response):
    """Logout user and clear session"""
    session_token = request.cookies.get("session_token")
    if session_token:
        await db.sessions.delete_one({"session_token": session_token})
    
    response.delete_cookie(key="session_token", path="/")
    return {"message": "Logged out successfully"}

# ============= Blog Empire Endpoints =============

@api_router.post("/blog-empires", response_model=BlogEmpire)
async def create_blog_empire(empire_data: BlogEmpireCreate, request: Request):
    """Launch a new blog empire"""
    user = await get_current_user(request)
    if not user:
        raise HTTPException(status_code=401, detail="Not authenticated")
    
    empire = BlogEmpire(
        user_id=user.id,
        niche=empire_data.niche,
        status="launching",
        config={
            "business_model": empire_data.business_model,
            "target_market": empire_data.target_market
        },
        blog_url=f"https://{empire_data.niche.lower().replace(' ', '-')}-blog.com"
    )
    
    await db.blog_empires.insert_one(empire.dict())
    
    # Initialize agents for this blog
    agent_types = [
        ("ceo", "CEO Agent"),
        ("research", "Research & Intelligence"),
        ("content", "Content Production"),
        ("marketing", "Marketing & Distribution"),
        ("revenue", "Revenue Optimization"),
        ("technical", "Technical Operations")
    ]
    
    for agent_type, name in agent_types:
        agent = Agent(
            blog_id=empire.id,
            agent_type=agent_type,
            status="working",
            current_task=f"Initializing {name}..."
        )
        await db.agents.insert_one(agent.dict())
    
    # Start background task to update empire status
    asyncio.create_task(update_empire_status(empire.id))
    
    return empire

@api_router.get("/blog-empires", response_model=List[BlogEmpire])
async def get_blog_empires(request: Request):
    """Get all blog empires for current user"""
    user = await get_current_user(request)
    if not user:
        raise HTTPException(status_code=401, detail="Not authenticated")
    
    empires = await db.blog_empires.find({"user_id": user.id}).to_list(100)
    return [BlogEmpire(**empire) for empire in empires]

@api_router.get("/blog-empires/{empire_id}", response_model=BlogEmpire)
async def get_blog_empire(empire_id: str, request: Request):
    """Get specific blog empire"""
    user = await get_current_user(request)
    if not user:
        raise HTTPException(status_code=401, detail="Not authenticated")
    
    empire = await db.blog_empires.find_one({"id": empire_id, "user_id": user.id})
    if not empire:
        raise HTTPException(status_code=404, detail="Blog empire not found")
    
    return BlogEmpire(**empire)

# ============= Agent Endpoints =============

@api_router.get("/blog-empires/{empire_id}/agents", response_model=List[Agent])
async def get_agents(empire_id: str, request: Request):
    """Get all agents for a blog empire"""
    user = await get_current_user(request)
    if not user:
        raise HTTPException(status_code=401, detail="Not authenticated")
    
    # Verify user owns this empire
    empire = await db.blog_empires.find_one({"id": empire_id, "user_id": user.id})
    if not empire:
        raise HTTPException(status_code=404, detail="Blog empire not found")
    
    agents = await db.agents.find({"blog_id": empire_id}).to_list(100)
    return [Agent(**agent) for agent in agents]

# ============= Content Generation Endpoints =============

@api_router.post("/blog-empires/{empire_id}/generate-content")
async def generate_content(empire_id: str, request: Request):
    """Generate content using GPT-5"""
    user = await get_current_user(request)
    if not user:
        raise HTTPException(status_code=401, detail="Not authenticated")
    
    empire = await db.blog_empires.find_one({"id": empire_id, "user_id": user.id})
    if not empire:
        raise HTTPException(status_code=404, detail="Blog empire not found")
    
    # Generate article using GPT-5
    chat = LlmChat(
        api_key=EMERGENT_LLM_KEY,
        session_id=f"blog-{empire_id}-{uuid.uuid4()}",
        system_message=f"You are an expert content writer for a blog about {empire['niche']}. Write high-quality, SEO-optimized articles."
    ).with_model("openai", "gpt-5")
    
    prompt = f"Write a comprehensive blog article about {empire['niche']}. Include an engaging title and well-structured content with introduction, main points, and conclusion. Keep it around 800 words."
    
    user_message = UserMessage(text=prompt)
    response = await chat.send_message(user_message)
    
    # Extract title from response (first line)
    lines = response.strip().split('\n')
    title = lines[0].replace('#', '').strip()
    content_text = '\n'.join(lines[1:]).strip()
    
    # Save content
    content = Content(
        blog_id=empire_id,
        content_type="article",
        title=title,
        content_text=content_text,
        status="draft"
    )
    
    await db.content.insert_one(content.dict())
    
    # Update empire metrics
    await db.blog_empires.update_one(
        {"id": empire_id},
        {"$inc": {"metrics.total_articles": 1}}
    )
    
    return {"message": "Content generated", "content": content}

@api_router.post("/blog-empires/{empire_id}/generate-image")
async def generate_image(empire_id: str, prompt: str, request: Request):
    """Generate image using Nano Banana"""
    user = await get_current_user(request)
    if not user:
        raise HTTPException(status_code=401, detail="Not authenticated")
    
    empire = await db.blog_empires.find_one({"id": empire_id, "user_id": user.id})
    if not empire:
        raise HTTPException(status_code=404, detail="Blog empire not found")
    
    # Generate image using Nano Banana
    chat = LlmChat(
        api_key=EMERGENT_LLM_KEY,
        session_id=f"image-{empire_id}-{uuid.uuid4()}",
        system_message="You are a helpful AI assistant"
    ).with_model("gemini", "gemini-2.5-flash-image-preview").with_params(modalities=["image", "text"])
    
    msg = UserMessage(text=prompt)
    text, images = await chat.send_message_multimodal_response(msg)
    
    if images and len(images) > 0:
        image_data = images[0]['data']
        return {
            "message": "Image generated",
            "image_base64": image_data,
            "mime_type": images[0]['mime_type']
        }
    
    raise HTTPException(status_code=500, detail="Failed to generate image")

@api_router.get("/blog-empires/{empire_id}/content", response_model=List[Content])
async def get_content(empire_id: str, request: Request):
    """Get all content for a blog empire"""
    user = await get_current_user(request)
    if not user:
        raise HTTPException(status_code=401, detail="Not authenticated")
    
    empire = await db.blog_empires.find_one({"id": empire_id, "user_id": user.id})
    if not empire:
        raise HTTPException(status_code=404, detail="Blog empire not found")
    
    content = await db.content.find({"blog_id": empire_id}).to_list(100)
    return [Content(**c) for c in content]

# ============= Revenue Endpoints =============

@api_router.get("/blog-empires/{empire_id}/revenue")
async def get_revenue(empire_id: str, request: Request):
    """Get revenue data for a blog empire"""
    user = await get_current_user(request)
    if not user:
        raise HTTPException(status_code=401, detail="Not authenticated")
    
    empire = await db.blog_empires.find_one({"id": empire_id, "user_id": user.id})
    if not empire:
        raise HTTPException(status_code=404, detail="Blog empire not found")
    
    revenue_streams = await db.revenue_streams.find({"blog_id": empire_id}).to_list(100)
    
    total_revenue = sum(stream['earnings'] for stream in revenue_streams)
    
    return {
        "total_revenue": total_revenue,
        "streams": [RevenueStream(**stream) for stream in revenue_streams]
    }

# ============= Dashboard Stats =============

@api_router.get("/dashboard/stats")
async def get_dashboard_stats(request: Request):
    """Get overall dashboard statistics"""
    user = await get_current_user(request)
    if not user:
        raise HTTPException(status_code=401, detail="Not authenticated")
    
    empires = await db.blog_empires.find({"user_id": user.id}).to_list(100)
    
    total_revenue = sum(empire.get('metrics', {}).get('total_revenue', 0) for empire in empires)
    total_articles = sum(empire.get('metrics', {}).get('total_articles', 0) for empire in empires)
    total_traffic = sum(empire.get('metrics', {}).get('total_traffic', 0) for empire in empires)
    
    return {
        "total_empires": len(empires),
        "total_revenue": total_revenue,
        "total_articles": total_articles,
        "total_traffic": total_traffic,
        "active_agents": len(empires) * 8
    }

# ============= Background Tasks =============

async def update_empire_status(empire_id: str):
    """Background task to update empire status"""
    await asyncio.sleep(5)
    
    await db.blog_empires.update_one(
        {"id": empire_id},
        {"$set": {"status": "active"}}
    )
    
    # Simulate revenue generation
    revenue_types = ["ads", "affiliate", "products", "sponsored"]
    for revenue_type in revenue_types:
        revenue = RevenueStream(
            blog_id=empire_id,
            stream_type=revenue_type,
            earnings=float(100 + (hash(empire_id + revenue_type) % 500))
        )
        await db.revenue_streams.insert_one(revenue.dict())
    
    # Update metrics
    total_rev = await db.revenue_streams.find({"blog_id": empire_id}).to_list(100)
    total_revenue = sum(r['earnings'] for r in total_rev)
    
    await db.blog_empires.update_one(
        {"id": empire_id},
        {"$set": {
            "metrics.total_revenue": total_revenue,
            "metrics.monthly_revenue": total_revenue * 0.3,
            "metrics.total_traffic": 15000 + (hash(empire_id) % 10000)
        }}
    )

# Include the router in the main app
app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()