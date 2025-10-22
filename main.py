from fastapi import FastAPI, Depends, HTTPException, status
from typing import Optional
from typing import List
from pydantic import BaseModel
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy import create_engine, Column, Integer, String, Text, DateTime
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import sessionmaker, Session
from datetime import datetime
import hashlib
import os

# Database configuration
# Option 1: Direct connection string (for development)
# DATABASE_URL = "postgresql://postgres:mypassword@localhost:5432/smartcook_db"

# Option 2: Environment variables (recommended for production)
# Docker PostgreSQL credentials
DATABASE_URL = os.getenv(
    "DATABASE_URL", 
    "postgresql://postgres:smartcook@localhost:5432/smartcook_db"
)
engine = create_engine(DATABASE_URL)
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
Base = declarative_base()

# Simple session management (in-memory for demo)
active_sessions = {}  # {session_id: user_id}

# =============================================================================
# PHASE 1: CORE RECIPE SYSTEM
# =============================================================================

# 1. Users Table (Already created)
class User(Base):
    __tablename__ = "users"
    
    user_id = Column(Integer, primary_key=True, autoincrement=True)
    username = Column(String(50), unique=True, nullable=False)
    email = Column(String(100), unique=True, nullable=False)
    password_hash = Column(Text, nullable=False)
    dietary_preferences = Column(Text, nullable=True)  # e.g., "vegan, gluten-free"
    created_at = Column(DateTime, default=datetime.utcnow)

# 2. Ingredients Table
class Ingredient(Base):
    __tablename__ = "ingredients"
    
    ingredient_id = Column(Integer, primary_key=True, autoincrement=True)
    name = Column(String(100), unique=True, nullable=False)
    category = Column(String(50), nullable=True)  # 'vegetable', 'spice', 'protein'
    calories_per_100g = Column(String(20), nullable=True)
    protein_per_100g = Column(String(20), nullable=True)
    carbs_per_100g = Column(String(20), nullable=True)
    fat_per_100g = Column(String(20), nullable=True)
    fiber_per_100g = Column(String(20), nullable=True)
    sugar_per_100g = Column(String(20), nullable=True)
    sodium_per_100g = Column(String(20), nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)

# 3. Recipes Table
class Recipe(Base):
    __tablename__ = "recipes"
    
    recipe_id = Column(Integer, primary_key=True, autoincrement=True)
    title = Column(String(200), nullable=False)
    description = Column(Text, nullable=True)
    instructions = Column(Text, nullable=False)
    prep_time = Column(Integer, nullable=True)  # minutes
    cook_time = Column(Integer, nullable=True)  # minutes
    servings = Column(Integer, nullable=True)
    difficulty_level = Column(String(20), nullable=True)  # 'easy', 'medium', 'hard'
    cuisine_type = Column(String(50), nullable=True)  # 'italian', 'indian', 'mexican'
    is_community = Column(String(10), default='false')  # 'true' or 'false'
    user_id = Column(Integer, nullable=True)  # Will add foreign key later
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow)

# 4. Recipe Ingredients Table (Many-to-Many relationship)
class RecipeIngredient(Base):
    __tablename__ = "recipe_ingredients"
    
    recipe_ingredient_id = Column(Integer, primary_key=True, autoincrement=True)
    recipe_id = Column(Integer, nullable=False)  # Will add foreign key later
    ingredient_id = Column(Integer, nullable=False)  # Will add foreign key later
    quantity = Column(String(20), nullable=False)
    unit = Column(String(20), nullable=False)  # 'g', 'ml', 'cups', 'tbsp'
    notes = Column(Text, nullable=True)  # 'chopped', 'diced', etc.

# Create tables
Base.metadata.create_all(bind=engine)

# Dependency to get database session
def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

# =============================================================================
# SIMPLE AUTHENTICATION UTILITIES
# =============================================================================

def hash_password(password: str) -> str:
    """Simple password hashing using SHA256"""
    return hashlib.sha256(password.encode()).hexdigest()

def verify_password(plain_password: str, hashed_password: str) -> bool:
    """Verify a password against its hash"""
    return hash_password(plain_password) == hashed_password

def authenticate_user(db: Session, email: str, password: str):
    """Authenticate a user by email and password"""
    user = db.query(User).filter(User.email == email).first()
    if not user:
        return False
    if not verify_password(password, user.password_hash):
        return False
    return user

def create_session(user_id: int) -> str:
    """Create a simple session ID"""
    import uuid
    session_id = str(uuid.uuid4())
    active_sessions[session_id] = user_id
    return session_id

def get_user_from_session(session_id: str, db: Session):
    """Get user from session ID"""
    if session_id not in active_sessions:
        return None
    user_id = active_sessions[session_id]
    return db.query(User).filter(User.user_id == user_id).first()

def logout_session(session_id: str):
    """Remove session"""
    if session_id in active_sessions:
        del active_sessions[session_id]

# =============================================================================
# PYDANTIC MODELS FOR API REQUESTS/RESPONSES
# =============================================================================

# Simple Authentication Models
class UserLogin(BaseModel):
    email: str
    password: str

class SessionResponse(BaseModel):
    session_id: str
    user: dict
    message: str

# User Models
class UserCreate(BaseModel):
    username: str
    email: str
    password: str
    dietary_preferences: Optional[str] = None

class UserResponse(BaseModel):
    user_id: int
    username: str
    email: str
    dietary_preferences: Optional[str]
    created_at: datetime
    
    class Config:
        from_attributes = True

# Ingredient Models
class IngredientCreate(BaseModel):
    name: str
    category: Optional[str] = None
    calories_per_100g: Optional[str] = None
    protein_per_100g: Optional[str] = None
    carbs_per_100g: Optional[str] = None
    fat_per_100g: Optional[str] = None
    fiber_per_100g: Optional[str] = None
    sugar_per_100g: Optional[str] = None
    sodium_per_100g: Optional[str] = None

class IngredientResponse(BaseModel):
    ingredient_id: int
    name: str
    category: Optional[str]
    calories_per_100g: Optional[str]
    protein_per_100g: Optional[str]
    carbs_per_100g: Optional[str]
    fat_per_100g: Optional[str]
    fiber_per_100g: Optional[str]
    sugar_per_100g: Optional[str]
    sodium_per_100g: Optional[str]
    created_at: datetime
    
    class Config:
        from_attributes = True

# Recipe Models
class RecipeCreate(BaseModel):
    title: str
    description: Optional[str] = None
    instructions: str
    prep_time: Optional[int] = None
    cook_time: Optional[int] = None
    servings: Optional[int] = None
    difficulty_level: Optional[str] = None
    cuisine_type: Optional[str] = None
    is_community: Optional[str] = 'false'
    user_id: Optional[int] = None

class RecipeResponse(BaseModel):
    recipe_id: int
    title: str
    description: Optional[str]
    instructions: str
    prep_time: Optional[int]
    cook_time: Optional[int]
    servings: Optional[int]
    difficulty_level: Optional[str]
    cuisine_type: Optional[str]
    is_community: str
    user_id: Optional[int]
    created_at: datetime
    updated_at: datetime
    
    class Config:
        from_attributes = True

# Recipe Ingredient Models
class RecipeIngredientCreate(BaseModel):
    recipe_id: int
    ingredient_id: int
    quantity: str
    unit: str
    notes: Optional[str] = None

class RecipeIngredientResponse(BaseModel):
    recipe_ingredient_id: int
    recipe_id: int
    ingredient_id: int
    quantity: str
    unit: str
    notes: Optional[str]
    
    class Config:
        from_attributes = True

app= FastAPI()
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],  # no trailing slash
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get('/')
def index(limit=10,published:bool =True,sort: Optional[str]=None):
    return {'data': f'{limit} blogs for the db'}
@app.get('/about')
def about():
    return {'data':{' about page'}}
@app.get('/blog/undefined')
def undefined():
    return {'data': 'all und3fined'}
@app.get('/blog/{id}')
def show(id: int):
    return {'data': id}

class Blog( BaseModel):
    title: str
    body:str
    published:Optional[bool]


@app.post('/blog')
def create_blog(request: Blog):
    return{ 'data:"Blog is created {Blog.title}'}

class IngredientRequest(BaseModel):
    ingredients: list[str]
  
@app.post("/recommend")
def recommend(request: IngredientRequest):
    recipes = [f"Recipe with {', '.join(request.ingredients)}"]
    return {"recipes": recipes}

# Input model
class IngredientsInput(BaseModel):
    ingredients: List[str]

# Dummy recipe database
recipes = [
    {"id": 1, "name": "Tomato Pasta", "ingredients": ["tomato", "pasta", "garlic"]},
    {"id": 2, "name": "Omelette", "ingredients": ["egg", "onion", "salt"]},
    {"id": 3, "name": "Salad", "ingredients": ["lettuce", "tomato", "cucumber"]},
]

@app.post("/recipes/recommend")
def recommend_recipes(data: IngredientsInput):
    user_ingredients = set(data.ingredients)
    results = []
    for recipe in recipes:
        if user_ingredients.intersection(recipe["ingredients"]):
            results.append(recipe)
    return {"recommended": results}

# main.py (continue in same file)
from pydantic import BaseModel
from typing import List

# Mock storage for meal plans
meal_plans = []

class MealPlanRequest(BaseModel):
    user_id: int
    week: str   # e.g., "2025-W39"
    recipe_ids: List[int]  # list of recipe IDs

@app.post("/mealplan")
def create_meal_plan(request: MealPlanRequest):
    meal_plan = {
        "plan_id": len(meal_plans) + 1,
        "user_id": request.user_id,
        "week": request.week,
        "recipes": [r for r in recipes if r["id"] in request.recipe_ids]
    }
    meal_plans.append(meal_plan)
    return {"message": "Meal plan created successfully", "meal_plan": meal_plan}

@app.get("/mealplan/{user_id}")
def get_meal_plan(user_id: int):
    user_plans = [plan for plan in meal_plans if plan["user_id"] == user_id]
    return {"user_id": user_id, "meal_plans": user_plans}



# main.py (continue in same file)
from pydantic import BaseModel
from typing import List

# Mock storage for meal plans
meal_plans = []

class MealPlanRequest(BaseModel):
    user_id: int
    week: str   # e.g., "2025-W39"
    recipe_ids: List[int]  # list of recipe IDs

@app.post("/mealplan")
def create_meal_plan(request: MealPlanRequest):
    meal_plan = {
        "plan_id": len(meal_plans) + 1,
        "user_id": request.user_id,
        "week": request.week,
        "recipes": [r for r in recipes if r["id"] in request.recipe_ids]
    }
    meal_plans.append(meal_plan)
    return {"message": "Meal plan created successfully", "meal_plan": meal_plan}

@app.get("/mealplan/{user_id}")
def get_meal_plan(user_id: int):
    user_plans = [plan for plan in meal_plans if plan["user_id"] == user_id]
    return {"user_id": user_id, "meal_plans": user_plans}


# main.py (continue in the same file)
@app.get("/shoppinglist/{user_id}")
def generate_shopping_list(user_id: int):
    user_plans = [plan for plan in meal_plans if plan["user_id"] == user_id]
    if not user_plans:
        return {"message": "No meal plans found for this user"}

    # Combine all ingredients from all recipes
    ingredients = []
    for plan in user_plans:
        for recipe in plan["recipes"]:
            ingredients.extend(recipe["ingredients"])

    # Remove duplicates
    unique_ingredients = sorted(list(set(ingredients)))

    return {
        "user_id": user_id,
        "shopping_list": unique_ingredients,
        "total_items": len(unique_ingredients)
    }

# User management endpoints
@app.post("/users/", response_model=UserResponse)
def create_user(user: UserCreate, db: Session = Depends(get_db)):
    # Check if username or email already exists
    existing_user = db.query(User).filter(
        (User.username == user.username) | (User.email == user.email)
    ).first()
    if existing_user:
        raise HTTPException(status_code=400, detail="Username or email already exists")
    
    # Hash the password using simple SHA256
    password_hash = hash_password(user.password)
    
    # Create new user
    db_user = User(
        username=user.username,
        email=user.email,
        password_hash=password_hash,
        dietary_preferences=user.dietary_preferences
    )
    db.add(db_user)
    db.commit()
    db.refresh(db_user)
    return db_user

@app.get("/users/{user_id}", response_model=UserResponse)
def get_user(user_id: int, db: Session = Depends(get_db)):
    user = db.query(User).filter(User.user_id == user_id).first()
    if user is None:
        raise HTTPException(status_code=404, detail="User not found")
    return user

@app.get("/users/", response_model=List[UserResponse])
def get_users(skip: int = 0, limit: int = 100, db: Session = Depends(get_db)):
    users = db.query(User).offset(skip).limit(limit).all()
    return users

# =============================================================================
# SIMPLE AUTHENTICATION ENDPOINTS
# =============================================================================

@app.post("/login", response_model=SessionResponse)
def login(user_credentials: UserLogin, db: Session = Depends(get_db)):
    """Simple login endpoint that returns session ID"""
    user = authenticate_user(db, user_credentials.email, user_credentials.password)
    if not user:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect email or password"
        )
    
    # Create session
    session_id = create_session(user.user_id)
    
    return SessionResponse(
        session_id=session_id,
        user={
            "user_id": user.user_id,
            "username": user.username,
            "email": user.email,
            "dietary_preferences": user.dietary_preferences
        },
        message="Login successful"
    )

@app.post("/logout")
def logout(session_id: str):
    """Simple logout endpoint"""
    logout_session(session_id)
    return {"message": "Successfully logged out"}

@app.get("/me")
def get_current_user(session_id: str, db: Session = Depends(get_db)):
    """Get current user information using session ID"""
    user = get_user_from_session(session_id, db)
    if not user:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid session"
        )
    return {
        "user_id": user.user_id,
        "username": user.username,
        "email": user.email,
        "dietary_preferences": user.dietary_preferences
    }

# =============================================================================
# PHASE 1: CORE RECIPE SYSTEM API ENDPOINTS
# =============================================================================

# Ingredient Endpoints
@app.post("/ingredients/", response_model=IngredientResponse)
def create_ingredient(ingredient: IngredientCreate, db: Session = Depends(get_db)):
    db_ingredient = Ingredient(**ingredient.dict())
    db.add(db_ingredient)
    db.commit()
    db.refresh(db_ingredient)
    return db_ingredient

@app.get("/ingredients/", response_model=List[IngredientResponse])
def get_ingredients(skip: int = 0, limit: int = 100, db: Session = Depends(get_db)):
    ingredients = db.query(Ingredient).offset(skip).limit(limit).all()
    return ingredients

@app.get("/ingredients/{ingredient_id}", response_model=IngredientResponse)
def get_ingredient(ingredient_id: int, db: Session = Depends(get_db)):
    ingredient = db.query(Ingredient).filter(Ingredient.ingredient_id == ingredient_id).first()
    if ingredient is None:
        raise HTTPException(status_code=404, detail="Ingredient not found")
    return ingredient

# Recipe Endpoints
@app.post("/recipes/", response_model=RecipeResponse)
def create_recipe(recipe: RecipeCreate, db: Session = Depends(get_db)):
    db_recipe = Recipe(**recipe.dict())
    db.add(db_recipe)
    db.commit()
    db.refresh(db_recipe)
    return db_recipe

@app.get("/recipes/", response_model=List[RecipeResponse])
def get_recipes(skip: int = 0, limit: int = 100, db: Session = Depends(get_db)):
    recipes = db.query(Recipe).offset(skip).limit(limit).all()
    return recipes

@app.get("/recipes/{recipe_id}", response_model=RecipeResponse)
def get_recipe(recipe_id: int, db: Session = Depends(get_db)):
    recipe = db.query(Recipe).filter(Recipe.recipe_id == recipe_id).first()
    if recipe is None:
        raise HTTPException(status_code=404, detail="Recipe not found")
    return recipe

# Recipe Ingredient Endpoints
@app.post("/recipe-ingredients/", response_model=RecipeIngredientResponse)
def create_recipe_ingredient(recipe_ingredient: RecipeIngredientCreate, db: Session = Depends(get_db)):
    db_recipe_ingredient = RecipeIngredient(**recipe_ingredient.dict())
    db.add(db_recipe_ingredient)
    db.commit()
    db.refresh(db_recipe_ingredient)
    return db_recipe_ingredient

@app.get("/recipe-ingredients/", response_model=List[RecipeIngredientResponse])
def get_recipe_ingredients(skip: int = 0, limit: int = 100, db: Session = Depends(get_db)):
    recipe_ingredients = db.query(RecipeIngredient).offset(skip).limit(limit).all()
    return recipe_ingredients
