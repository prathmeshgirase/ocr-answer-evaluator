from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from app.database import get_db
from app.models import User
from app.schemas import UserCreate, UserResponse, Token, LoginRequest
from app.security import (
    get_password_hash,
    authenticate_user,
    create_access_token,
    get_current_user,
)

router = APIRouter(prefix="/api/auth", tags=["auth"])

@router.post("/register", response_model=Token, status_code=status.HTTP_201_CREATED)
async def register(user_data: UserCreate, db: Session = Depends(get_db)):
    """Register a new user."""
    try:
        # Check if user already exists
        db_user = db.query(User).filter(
            (User.email == user_data.email) | (User.username == user_data.username)
        ).first()
        
        if db_user:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Email or username already registered"
            )
        
        # Create new user
        # Log password info for debugging (without logging the actual password)
        password_len = len(user_data.password)
        password_bytes_len = len(user_data.password.encode('utf-8'))
        print(f"Registering user - Password length: {password_len} chars, {password_bytes_len} bytes")
        
        try:
            hashed_password = get_password_hash(user_data.password)
        except HTTPException:
            # Re-raise HTTP exceptions (they already have proper error messages)
            raise
        except Exception as hash_error:
            # Handle password hashing errors specifically
            error_msg = str(hash_error)
            error_type = type(hash_error).__name__
            
            # Log detailed error information for debugging
            print(f"=== PASSWORD HASHING ERROR ===")
            print(f"Error type: {error_type}")
            print(f"Error message: {error_msg}")
            print(f"Password length: {password_len} chars, {password_bytes_len} bytes")
            print(f"Password (first 10 chars): {user_data.password[:10] if len(user_data.password) > 10 else user_data.password}")
            import traceback
            print(f"Traceback:\n{traceback.format_exc()}")
            print(f"=== END ERROR ===")
            
            # Check if it's specifically a 72-byte length error
            # Only trigger if password is actually > 72 bytes AND error mentions 72/byte
            is_length_error = (
                password_bytes_len > 72 and 
                ("72" in error_msg or "byte" in error_msg.lower() or "too long" in error_msg.lower())
            )
            
            if is_length_error:
                raise HTTPException(
                    status_code=status.HTTP_400_BAD_REQUEST,
                    detail="Password is too long. Please use a password with 72 characters or less."
                )
            
            # For other errors, provide a generic message but log the actual error
            raise HTTPException(
                status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                detail="Password hashing failed. Please try a different password or contact support."
            )
        
        db_user = User(
            email=user_data.email,
            username=user_data.username,
            hashed_password=hashed_password
        )
        db.add(db_user)
        db.commit()
        db.refresh(db_user)
        
        # Create access token
        access_token = create_access_token(data={"sub": db_user.email})
        
        return {
            "access_token": access_token,
            "token_type": "bearer",
            "user": UserResponse.model_validate(db_user)
        }
    except HTTPException:
        # Re-raise HTTP exceptions (like validation errors)
        raise
    except Exception as e:
        # Rollback transaction on error
        db.rollback()
        # Log the error for debugging
        print(f"Registration error: {str(e)}")
        import traceback
        traceback.print_exc()
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Registration failed: {str(e)}"
        )

@router.post("/login", response_model=Token)
async def login(login_data: LoginRequest, db: Session = Depends(get_db)):
    """Login and get access token."""
    # Check if any users exist in the database
    user_count = db.query(User).count()
    
    if user_count == 0:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="No users found in database. Please register first to create an account.",
            headers={"WWW-Authenticate": "Bearer"},
        )
    
    user = authenticate_user(db, login_data.email, login_data.password)
    if not user:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect email or password",
            headers={"WWW-Authenticate": "Bearer"},
        )
    
    access_token = create_access_token(data={"sub": user.email})
    
    return {
        "access_token": access_token,
        "token_type": "bearer",
        "user": UserResponse.model_validate(user)
    }

@router.get("/me", response_model=UserResponse)
async def get_me(current_user: User = Depends(get_current_user)):
    """Get current user information."""
    return UserResponse.model_validate(current_user)

