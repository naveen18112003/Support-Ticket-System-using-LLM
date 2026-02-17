import os
from openai import OpenAI
from rest_framework import viewsets, status, views
from rest_framework.response import Response
from rest_framework.decorators import action
from django.db.models import Count, Avg, Q
from django.utils import timezone
from datetime import timedelta
from .models import Ticket
from .serializers import TicketSerializer

# Configure GitHub Models / OpenAI
client = OpenAI(
    base_url="https://models.inference.ai.azure.com",
    api_key=os.getenv('GITHUB_TOKEN')
)

class TicketViewSet(viewsets.ModelViewSet):
    queryset = Ticket.objects.all()
    serializer_class = TicketSerializer

    def get_queryset(self):
        queryset = Ticket.objects.all()
        category = self.request.query_params.get('category')
        priority = self.request.query_params.get('priority')
        status_param = self.request.query_params.get('status')
        search = self.request.query_params.get('search')

        if category:
            queryset = queryset.filter(category=category)
        if priority:
            queryset = queryset.filter(priority=priority)
        if status_param:
            queryset = queryset.filter(status=status_param)
        if search:
            queryset = queryset.filter(
                Q(title__icontains=search) | Q(description__icontains=search)
            )
        
        return queryset

class StatsView(views.APIView):
    def get(self, request):
        total_tickets = Ticket.objects.count()
        open_tickets = Ticket.objects.filter(status='open').count()
        
        # Priority breakdown
        priority_counts = Ticket.objects.values('priority').annotate(count=Count('priority'))
        priority_breakdown = {p: 0 for p, _ in Ticket.PRIORITY_CHOICES}
        for item in priority_counts:
            priority_breakdown[item['priority']] = item['count']

        # Category breakdown
        category_counts = Ticket.objects.values('category').annotate(count=Count('category'))
        category_breakdown = {c: 0 for c, _ in Ticket.CATEGORY_CHOICES}
        for item in category_counts:
            category_breakdown[item['category']] = item['count']

        # Average tickets per day (last 30 days)
        last_30_days = timezone.now() - timedelta(days=30)
        tickets_last_30 = Ticket.objects.filter(created_at__gte=last_30_days).count()
        avg_tickets_per_day = round(tickets_last_30 / 30, 2) if total_tickets > 0 else 0

        data = {
            "total_tickets": total_tickets,
            "open_tickets": open_tickets,
            "avg_tickets_per_day": avg_tickets_per_day,
            "priority_breakdown": priority_breakdown,
            "category_breakdown": category_breakdown
        }
        return Response(data)

class ClassifyView(views.APIView):
    def post(self, request):
        description = request.data.get('description')
        if not description:
            return Response({"error": "Description is required"}, status=status.HTTP_400_BAD_REQUEST)

        prompt = f"""
        You are a support ticket triage assistant.
        Given the user's issue description, classify it into one of these categories: billing, technical, account, general.
        Also assign one priority from: low, medium, high, critical.

        Rules:
        - Choose only one category from the list.
        - Choose only one priority from the list.
        - Base your decision on urgency, impact, and severity.
        - If the issue mentions crashes, errors, or bugs -> likely technical.
        - If it mentions payments, invoices, refunds -> likely billing.
        - If it mentions login, password, account access -> likely account.
        - Otherwise -> general.

        Respond in strict JSON only in this exact format:
        
        {{
            "suggested_category": "<one of: billing | technical | account | general>",
            "suggested_priority": "<one of: low | medium | high | critical>"
        }}
        
        User description:
        "{description}"
        """

        try:
            response = client.chat.completions.create(
                messages=[
                    {
                        "role": "user",
                        "content": prompt,
                    }
                ],
                model="gpt-4o",
            )
            
            # Extract JSON from response text
            text = response.choices[0].message.content.strip()
            # Handle potential markdown formatting if LLM returns it
            if "```json" in text:
                text = text.split("```json")[1].split("```")[0].strip()
            elif "```" in text:
                text = text.split("```")[1].split("```")[0].strip()
            
            import json
            suggestions = json.loads(text)
            return Response(suggestions)
        except Exception as e:
            # Graceful failure as per requirements
            print(f"LLM Classification error: {e}")
            return Response({
                "suggested_category": "general",
                "suggested_priority": "medium"
            })
