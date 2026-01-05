from datetime import datetime, timedelta
from typing import Optional
from jose import JWTError, jwt
from passlib.context import CryptContext
from fastapi import Depends, HTTPException, status
from fastapi.security import OAuth2PasswordBearer
from sqlalchemy.orm import Session
from app.database import get_db
from app.models import User
import bcrypt

# Security configuration
SECRET_KEY = "your-secret-key-change-in-production"  # Change this in production!
ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE_MINUTES = 30

# Configure passlib with bcrypt
# Try to initialize passlib, but fall back to bcrypt directly if it fails
pwd_context = None
try:
    pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")
    # Test if passlib works by trying to hash a test password
    # This will fail if there's a bcrypt version incompatibility
    test_hash = pwd_context.hash("test")
    pwd_context.verify("test", test_hash)
except Exception as e:
    # If passlib initialization fails (e.g., bcrypt version incompatibility),
    # we'll use bcrypt directly instead
    print(f"Passlib initialization failed: {e}")
    print("Using bcrypt directly instead of passlib")
    pwd_context = None

oauth2_scheme = OAuth2PasswordBearer(tokenUrl="api/auth/login")

def verify_password(plain_password: str, hashed_password: str) -> bool:
    """Verify a password against its hash."""
    # Bcrypt has a 72-byte limit, so truncate if necessary
    # Convert to bytes, truncate to 72 bytes, then back to string
    password_bytes = plain_password.encode('utf-8')
    if len(password_bytes) > 72:
        password_bytes = password_bytes[:72]
        plain_password = password_bytes.decode('utf-8', errors='ignore')
    
    # Ensure hashed_password is bytes for bcrypt
    if isinstance(hashed_password, str):
        hashed_bytes = hashed_password.encode('utf-8')
    else:
        hashed_bytes = hashed_password
    
    # Try passlib first if available
    if pwd_context is not None:
        try:
            return pwd_context.verify(plain_password, hashed_password)
        except Exception:
            # If passlib fails, fall back to bcrypt directly
            pass
    
    # Use bcrypt directly (either as fallback or primary method)
    try:
        return bcrypt.checkpw(plain_password.encode('utf-8'), hashed_bytes)
    except Exception:
        return False

def get_password_hash(password: str) -> str:
    """Hash a password. Bcrypt has a 72-byte limit, so we truncate if necessary."""
    # Ensure password is a string
    if not isinstance(password, str):
        password = str(password)
    
    # Remove any leading/trailing whitespace
    password = password.strip()
    
    # Validate password is not empty after stripping
    if not password:
        raise ValueError("Password cannot be empty")
    
    # Bcrypt has a 72-byte limit, so we need to ensure the password is within this limit
    # Convert to bytes to check actual byte length (not character length)
    password_bytes = password.encode('utf-8')
    original_byte_len = len(password_bytes)
    
    # Always ensure password is within 72 bytes before hashing
    # This prevents any passlib/bcrypt errors
    if original_byte_len > 72:
        # Truncate to 72 bytes
        password_bytes = password_bytes[:72]
        # Decode back to string, ignoring any incomplete character sequences
        password = password_bytes.decode('utf-8', errors='ignore')
        print(f"Password truncated from {original_byte_len} to {len(password.encode('utf-8'))} bytes")
    
    # Use bcrypt directly if passlib is not available or fails
    if pwd_context is None:
        try:
            # Generate salt and hash password using bcrypt directly
            salt = bcrypt.gensalt()
            hashed = bcrypt.hashpw(password.encode('utf-8'), salt)
            return hashed.decode('utf-8')
        except Exception as e:
            error_msg = str(e)
            print(f"Bcrypt direct hashing error: {error_msg}")
            raise ValueError(f"Password hashing failed: {error_msg}")
    
    # Try using passlib first
    try:
        hashed = pwd_context.hash(password)
        return hashed
    except (ValueError, AttributeError) as e:
        # If passlib fails (e.g., due to bcrypt version incompatibility), use bcrypt directly
        error_msg = str(e)
        print(f"Passlib failed ({type(e).__name__}): {error_msg}")
        print(f"Falling back to bcrypt directly...")
        
        try:
            # Fallback to bcrypt directly
            salt = bcrypt.gensalt()
            hashed = bcrypt.hashpw(password.encode('utf-8'), salt)
            return hashed.decode('utf-8')
        except Exception as bcrypt_error:
            error_msg = str(bcrypt_error)
            print(f"Bcrypt direct hashing also failed: {error_msg}")
            raise ValueError(f"Password hashing failed: {error_msg}")
    except Exception as e:
        # Catch any other unexpected errors
        error_msg = str(e)
        error_type = type(e).__name__
        print(f"Unexpected password hashing error ({error_type}): {error_msg}")
        print(f"Password length (chars): {len(password)}")
        print(f"Password length (bytes): {len(password.encode('utf-8'))}")
        
        # Try bcrypt directly as fallback
        try:
            salt = bcrypt.gensalt()
            hashed = bcrypt.hashpw(password.encode('utf-8'), salt)
            return hashed.decode('utf-8')
        except Exception:
            # Re-raise the original exception if fallback also fails
            raise

def create_access_token(data: dict, expires_delta: Optional[timedelta] = None):
    """Create a JWT access token."""
    to_encode = data.copy()
    if expires_delta:
        expire = datetime.utcnow() + expires_delta
    else:
        expire = datetime.utcnow() + timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
    to_encode.update({"exp": expire})
    encoded_jwt = jwt.encode(to_encode, SECRET_KEY, algorithm=ALGORITHM)
    return encoded_jwt

def get_user_by_email(db: Session, email: str) -> Optional[User]:
    """Get user by email."""
    return db.query(User).filter(User.email == email).first()

def authenticate_user(db: Session, email: str, password: str) -> Optional[User]:
    """Authenticate a user."""
    user = get_user_by_email(db, email)
    if not user:
        return None
    if not verify_password(password, user.hashed_password):
        return None
    return user

async def get_current_user(
    token: str = Depends(oauth2_scheme),
    db: Session = Depends(get_db)
) -> User:
    """Get current authenticated user from JWT token."""
    credentials_exception = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Could not validate credentials",
        headers={"WWW-Authenticate": "Bearer"},
    )
    try:
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        email: str = payload.get("sub")
        if email is None:
            raise credentials_exception
    except JWTError:
        raise credentials_exception
    
    user = get_user_by_email(db, email=email)
    if user is None:
        raise credentials_exception
    return user

