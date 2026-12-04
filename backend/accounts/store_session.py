import json
import secrets
from datetime import timedelta
from smtplib import SMTPException

from django.contrib.auth import authenticate, login, logout
from django.core.cache import cache
from django.core.mail import send_mail
from django.db import transaction
from django.http import JsonResponse
from django.utils import timezone
from django.utils.crypto import constant_time_compare, salted_hmac
from django.views.decorators.csrf import csrf_protect, ensure_csrf_cookie
from django.views.decorators.http import require_GET, require_POST

from .models import LoginChallenge

CHALLENGE_KEY = "anni_login_challenge"


def otp_digest(challenge_id, code):
    return salted_hmac("anni.customer.email_otp", f"{challenge_id}:{code}", algorithm="sha256").hexdigest()


def session_response(user):
    payload = None
    if user.is_authenticated:
        payload = {
            "username": user.username, "email": user.email,
            "first_name": user.first_name, "last_name": user.last_name,
        }
    response = JsonResponse({"user": payload})
    response["Cache-Control"] = "no-store"
    return response


@require_GET
@ensure_csrf_cookie
def session(request):
    return session_response(request.user)


@require_POST
@csrf_protect
def session_login(request):
    key = "store-login:" + request.META.get("REMOTE_ADDR", "unknown")
    cache.add(key, 0, timeout=60)
    try:
        attempts = cache.incr(key)
    except ValueError:
        cache.add(key, 1, timeout=60)
        attempts = 1
    if attempts > 12:
        return JsonResponse({"detail": "Too many sign-in attempts. Try again shortly."}, status=429)
    try:
        credentials = json.loads(request.body)
    except (ValueError, UnicodeDecodeError):
        return JsonResponse({"detail": "Invalid request."}, status=400)
    if not isinstance(credentials, dict):
        return JsonResponse({"detail": "Invalid request."}, status=400)
    username = credentials.get("username")
    password = credentials.get("password")
    if not isinstance(username, str) or not isinstance(password, str):
        return JsonResponse({"detail": "Enter a username and password."}, status=400)
    user = authenticate(request, username=username, password=password)
    if user is None:
        return JsonResponse({"detail": "Invalid username or password."}, status=401)
    if not user.email:
        return JsonResponse({"detail": "This account needs an email address before you can sign in."}, status=400)

    LoginChallenge.objects.filter(expires_at__lte=timezone.now()).delete()
    previous = request.session.pop(CHALLENGE_KEY, None)
    if previous:
        LoginChallenge.objects.filter(pk=previous).delete()
    challenge = LoginChallenge(user=user, expires_at=timezone.now() + timedelta(minutes=5))
    code = f"{secrets.randbelow(1_000_000):06d}"
    challenge.digest = otp_digest(challenge.id, code)
    challenge.save()
    try:
        delivered = send_mail(
            "Your Anni Clothing sign-in code",
            f"Your sign-in code is {code}. It expires in five minutes.",
            None,
            [user.email],
        )
    except (SMTPException, OSError):
        delivered = 0
    if not delivered:
        challenge.delete()
        return JsonResponse({"detail": "Could not send a code. Try again later."}, status=503)
    request.session[CHALLENGE_KEY] = str(challenge.id)
    response = JsonResponse({"otp_required": True}, status=202)
    response["Cache-Control"] = "no-store"
    return response


@require_POST
@csrf_protect
def session_verify(request):
    try:
        data = json.loads(request.body)
    except (ValueError, UnicodeDecodeError):
        return JsonResponse({"detail": "Invalid request."}, status=400)
    code = data.get("code") if isinstance(data, dict) else None
    if not isinstance(code, str) or len(code) != 6 or not code.isascii() or not code.isdigit():
        return JsonResponse({"detail": "Enter the six-digit code."}, status=400)
    key = request.session.get(CHALLENGE_KEY)
    if not key:
        return JsonResponse({"detail": "Start a new sign-in to get a code."}, status=400)
    with transaction.atomic():
        challenge = LoginChallenge.objects.select_for_update().filter(pk=key).first()
        if not challenge or challenge.expires_at <= timezone.now():
            request.session.pop(CHALLENGE_KEY, None)
            if challenge:
                challenge.delete()
            return JsonResponse({"detail": "That code expired. Start a new sign-in."}, status=400)
        if not constant_time_compare(challenge.digest, otp_digest(challenge.id, code)):
            challenge.attempts += 1
            if challenge.attempts >= 5:
                challenge.delete()
                request.session.pop(CHALLENGE_KEY, None)
                return JsonResponse({"detail": "Too many incorrect codes. Start a new sign-in."}, status=429)
            challenge.save(update_fields=["attempts"])
            return JsonResponse({"detail": "Incorrect code. Please try again."}, status=400)
        user = challenge.user
        challenge.delete()
    request.session.pop(CHALLENGE_KEY, None)
    if not user.is_active:
        return JsonResponse({"detail": "This account is inactive."}, status=403)
    login(request, user, backend="django.contrib.auth.backends.ModelBackend")
    return session_response(request.user)


@require_POST
@csrf_protect
def session_logout(request):
    logout(request)
    return session_response(request.user)


@require_POST
@csrf_protect
def session_profile(request):
    if not request.user.is_authenticated:
        return JsonResponse({"detail": "Sign in to update your profile."}, status=401)
    try:
        data = json.loads(request.body)
    except (ValueError, UnicodeDecodeError):
        return JsonResponse({"detail": "Invalid request."}, status=400)
    names = [data.get(field) for field in ("first_name", "last_name")] if isinstance(data, dict) else []
    if not names or any(not isinstance(name, str) or not 1 <= len(name.strip()) <= 150 for name in names):
        return JsonResponse({"detail": "Enter a first and last name of up to 150 characters."}, status=400)
    request.user.first_name, request.user.last_name = (name.strip() for name in names)
    request.user.save(update_fields=["first_name", "last_name"])
    return session_response(request.user)
