from flask import Blueprint, request, jsonify, current_app
from . import db
from .models import User
from .utils import send_email, generate_otp, create_inapp_notification, get_user_identity
from flask_jwt_extended import create_access_token, jwt_required, get_jwt_identity, get_jwt
from datetime import timedelta

auth_bp = Blueprint("auth", __name__)

# in-memory store for OTP (for dev). For production use persistent store with TTL.
otp_store = {}

@auth_bp.route("/signup", methods=["POST"])
def signup():
    data = request.json
    required = ("name", "email", "password", "role")
    if not all(k in data for k in required):
        return jsonify({"msg":"Missing fields"}), 400
    if User.query.filter_by(email=data["email"]).first():
        return jsonify({"msg":"Email already registered"}), 400
    # Normalize role to capitalize first letter
    role = data["role"].capitalize() if data.get("role") else "Participant"
    u = User(name=data["name"], email=data["email"], role=role)
    u.set_password(data["password"])
    db.session.add(u)
    db.session.commit()
    # notify admin if organizer created
    if u.role == "Organizer":
        create_inapp_notification(user_id=1, message=f"Organizer {u.name} signed up. Please approve if needed.")
    return jsonify({"msg":"User created", "userId": u.userId, "role": u.role}), 201

@auth_bp.route("/login", methods=["POST"])
def login():
    data = request.json
    if not data or not data.get("email") or not data.get("password"):
        return jsonify({"msg":"Missing credentials"}), 400
    u = User.query.filter_by(email=data["email"]).first()
    if not u or not u.verify_password(data["password"]):
        return jsonify({"msg":"Invalid credentials"}), 401
    # Convert userId to string for JWT identity (must be string, not int)
    access = create_access_token(identity=str(u.userId), additional_claims={"role": u.role}, expires_delta=timedelta(hours=8))
    return jsonify({"access_token": access, "userId": u.userId, "role": u.role}), 200

# ✅ Admin predefined login
@auth_bp.route("/login-admin", methods=["POST"])
def login_admin():
    admin_email = "admin@example.com"
    admin_password = "Admin@123"

    u = User.query.filter_by(email=admin_email).first()
    if not u or not u.verify_password(admin_password):
        return jsonify({"msg":"Admin credentials invalid"}), 401

    access = create_access_token(
        identity=str(u.userId),
        additional_claims={"role": u.role},
        expires_delta=timedelta(hours=8)
    )
    return jsonify({"access_token": access, "userId": u.userId, "role": u.role}), 200

@auth_bp.route("/forgot-password", methods=["POST"])
def forgot_password():
    data = request.json
    if not data or "email" not in data:
        return jsonify({"msg":"Email required"}), 400
    u = User.query.filter_by(email=data["email"]).first()
    if not u:
        return jsonify({"msg":"No user found"}), 404
    otp = generate_otp()
    otp_store[u.email] = otp
    # send OTP email
    try:
        send_email("Password Reset OTP", u.email, f"Your OTP is: {otp}")
    except Exception as e:
        current_app.logger.error(f"Mail send failed: {e}")
    return jsonify({"msg":"OTP sent to email"}), 200

@auth_bp.route("/reset-password", methods=["POST"])
def reset_password():
    data = request.json
    if not all(k in data for k in ("email","otp","new_password")):
        return jsonify({"msg":"Missing fields"}), 400
    expected = otp_store.get(data["email"])
    if not expected or expected != data["otp"]:
        return jsonify({"msg":"Invalid or expired OTP"}), 400
    u = User.query.filter_by(email=data["email"]).first()
    u.set_password(data["new_password"])
    db.session.commit()
    otp_store.pop(data["email"], None)
    return jsonify({"msg":"Password reset success"}), 200

@auth_bp.route("/me", methods=["GET"])
@jwt_required()
def get_current_user():
    identity = get_user_identity()
    user = User.query.get(identity.get("userId"))
    if not user:
        return jsonify({"msg":"User not found"}), 404
    return jsonify({
        "userId": user.userId,
        "name": user.name,
        "email": user.email,
        "role": user.role,
        "created_at": user.created_at.isoformat()
    }), 200

@auth_bp.route("/test-token", methods=["GET"])
@jwt_required()
def test_token():
    """Debug endpoint to test if JWT is working"""
    identity = get_user_identity()
    return jsonify({
        "msg": "Token is valid",
        "identity": identity,
        "jwt_identity": get_jwt_identity(),
        "claims": get_jwt()
    }), 200
