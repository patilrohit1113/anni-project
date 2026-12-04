
from django.urls import path
from .catalog import catalog
from .store_session import session, session_login, session_logout, session_profile, session_verify
from .views import RegisterView, LoginView

urlpatterns = [
    path('catalog/', catalog, name='catalog'),
    path('session/', session, name='store-session'),
    path('session/login/', session_login, name='store-session-login'),
    path('session/verify/', session_verify, name='store-session-verify'),
    path('session/logout/', session_logout, name='store-session-logout'),
    path('session/profile/', session_profile, name='store-session-profile'),
    path('register/', RegisterView.as_view(), name='register'),
    path('login/', LoginView.as_view(), name='login'),
]
