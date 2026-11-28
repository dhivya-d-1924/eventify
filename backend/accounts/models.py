from django.contrib.auth.models import AbstractUser
from django.db import models
class User(AbstractUser):
    ROLES = [("admin", "Admin"), ("organizer", "Organizer")]
    role = models.CharField(max_length=20, choices=ROLES, default="organizer")
    email = models.EmailField(unique=True)
    created_at = models.DateTimeField(auto_now_add=True)
    @property
    def is_manager(self):
        return self.role in ("admin", "organizer")
