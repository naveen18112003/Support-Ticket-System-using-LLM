#!/usr/bin/env python
import os
import sys

# Add the backend directory to the path
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

# Set Django settings module
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'support_system.settings')

# Import Django
import django
django.setup()

# Run migrations
from django.core.management import call_command
print("Creating migrations...")
call_command('makemigrations', 'tickets')
print("Running migrations...")
call_command('migrate')
print("Starting server...")
call_command('runserver', '8000')
