from __future__ import annotations

import hashlib
import hmac
import json
import logging
from datetime import datetime, timezone
from decimal import Decimal
from typing import Optional
from uuid import UUID

import razorpay
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.config import settings
from app.models.payment import Payment, PaymentStatus
from app.models.subscription import Subscription, SubscriptionStatus, SubscriptionTier
from app.repositories.base import BaseRepository
from app.schemas.billing import (
    CreateOrderResponse,
    PlanFeature,
    PlanResponse,
    SubscriptionResponse,
    PaymentHistoryResponse,
    PaymentResponse as PaymentResp,
)

logger = logging.getLogger(__name__)

# Plan definitions
PLANS = {
    "free": PlanResponse(
        id="free",
        name="Free",
        tier="free",
        price=0,
        currency="INR",
        interval="month",
        description="Get started with basic AI learning tools",
        features=[
            PlanFeature(name="AI Chat", description="Basic AI chat assistant", included=True, limit="50 messages/month"),
            PlanFeature(name="Content Summaries", description="AI-powered summaries", included=True, limit="10/month"),
            PlanFeature(name="Quiz Generation", description="Generate quizzes", included=True, limit="5/month"),
            PlanFeature(name="Flashcards", description="AI flashcards", included=True, limit="5/month"),
            PlanFeature(name="Mind Maps", description="Visual concept maps", included=True, limit="3/month"),
            PlanFeature(name="Voice Chat", description="AI voice conversations", included=False),
            PlanFeature(name="Speech-to-Text", description="Convert speech to text", included=False),
            PlanFeature(name="Text-to-Speech", description="AI voice narration", included=False),
            PlanFeature(name="Study Planner", description="AI study planning", included=False),
            PlanFeature(name="Exam Prep", description="Exam preparation mode", included=False),
            PlanFeature(name="Mock Interviews", description="AI interview practice", included=False),
            PlanFeature(name="Career Guidance", description="AI career advice", included=False),
            PlanFeature(name="Coding Assistant", description="AI coding help", included=False),
            PlanFeature(name="Priority Support", description="Fast support", included=False),
        ],
        popular=False,
    ),
    "pro": PlanResponse(
        id="pro",
        name="Pro",
        tier="pro",
        price=499,
        currency="INR",
        interval="month",
        description="Unlock advanced AI features for serious learners",
        features=[
            PlanFeature(name="AI Chat", description="Unlimited AI chat", included=True, limit="Unlimited"),
            PlanFeature(name="Content Summaries", description="Unlimited summaries", included=True, limit="Unlimited"),
            PlanFeature(name="Quiz Generation", description="Unlimited quizzes", included=True, limit="Unlimited"),
            PlanFeature(name="Flashcards", description="Unlimited flashcards", included=True, limit="Unlimited"),
            PlanFeature(name="Mind Maps", description="Unlimited mind maps", included=True, limit="Unlimited"),
            PlanFeature(name="Voice Chat", description="AI voice conversations", included=True, limit="100 mins/month"),
            PlanFeature(name="Speech-to-Text", description="Convert speech to text", included=True, limit="100 mins/month"),
            PlanFeature(name="Text-to-Speech", description="AI voice narration", included=True, limit="100 mins/month"),
            PlanFeature(name="Study Planner", description="AI study planning", included=True),
            PlanFeature(name="Exam Prep", description="Exam preparation mode", included=True),
            PlanFeature(name="Mock Interviews", description="AI interview practice", included=False),
            PlanFeature(name="Career Guidance", description="AI career advice", included=False),
            PlanFeature(name="Coding Assistant", description="AI coding help", included=False),
            PlanFeature(name="Priority Support", description="Fast support", included=False),
        ],
        popular=True,
        badge="Most Popular",
    ),
    "premium": PlanResponse(
        id="premium",
        name="Premium",
        tier="premium",
        price=999,
        currency="INR",
        interval="month",
        description="Everything unlocked — the ultimate learning experience",
        features=[
            PlanFeature(name="AI Chat", description="Unlimited AI chat", included=True, limit="Unlimited"),
            PlanFeature(name="Content Summaries", description="Unlimited summaries", included=True, limit="Unlimited"),
            PlanFeature(name="Quiz Generation", description="Unlimited quizzes", included=True, limit="Unlimited"),
            PlanFeature(name="Flashcards", description="Unlimited flashcards", included=True, limit="Unlimited"),
            PlanFeature(name="Mind Maps", description="Unlimited mind maps", included=True, limit="Unlimited"),
            PlanFeature(name="Voice Chat", description="Unlimited voice chat", included=True, limit="Unlimited"),
            PlanFeature(name="Speech-to-Text", description="Unlimited STT", included=True, limit="Unlimited"),
            PlanFeature(name="Text-to-Speech", description="Unlimited TTS", included=True, limit="Unlimited"),
            PlanFeature(name="Study Planner", description="AI study planning", included=True),
            PlanFeature(name="Exam Prep", description="Exam preparation mode", included=True),
            PlanFeature(name="Mock Interviews", description="AI interview practice", included=True),
            PlanFeature(name="Career Guidance", description="AI career advice", included=True),
            PlanFeature(name="Coding Assistant", description="AI coding help", included=True),
            PlanFeature(name="Priority Support", description="Priority email & chat support", included=True),
        ],
        popular=False,
        badge="Best Value",
    ),
}


def has_feature_access(tier: SubscriptionTier, feature_key: str) -> bool:
    plan_id = tier.value
    if plan_id not in PLANS:
        return False
    plan = PLANS[plan_id]
    for f in plan.features:
        key = f.name.lower().replace(" ", "_").replace("-", "_")
        if key == feature_key and f.included:
            return True
    return False


class NoOpRazorpayClient:
    """Fallback when Razorpay is not configured."""

    def __init__(self):
        self.order = self
        self.payment = self

    def create(self, data):
        return {"id": "mock_order_" + str(hash(str(data))), "amount": data.get("amount", 0), "currency": "INR"}

    def fetch(self, id):
        return {"id": id, "status": "mock", "amount": 0}

    def capture(self, id, amount, currency):
        return {"id": id, "status": "captured"}


class BillingService:
    def __init__(self):
        self._client = None

    def _get_client(self):
        if self._client is None:
            key_id = settings.razorpay_key_id if hasattr(settings, 'razorpay_key_id') else ""
            key_secret = settings.razorpay_key_secret if hasattr(settings, 'razorpay_key_secret') else ""
            if key_id and key_secret:
                self._client = razorpay.Client(auth=(key_id, key_secret))
            else:
                logger.warning("Razorpay not configured, using mock client")
                self._client = NoOpRazorpayClient()
        return self._client

    def get_plans(self) -> list[PlanResponse]:
        return list(PLANS.values())

    def get_plan(self, plan_id: str) -> Optional[PlanResponse]:
        return PLANS.get(plan_id)

    async def create_order(self, plan_id: str, user_id: UUID, db: AsyncSession) -> CreateOrderResponse:
        plan = self.get_plan(plan_id)
        if not plan:
            raise ValueError(f"Invalid plan: {plan_id}")
        
        amount_paise = int(plan.price * 100)
        client = self._get_client()
        order_data = {
            "amount": amount_paise,
            "currency": "INR",
            "receipt": f"receipt_{user_id}_{datetime.now(timezone.utc).timestamp()}",
            "notes": {"user_id": str(user_id), "plan_id": plan_id},
        }
        order = client.order.create(order_data)
        
        repo = BaseRepository(Subscription, db)
        subscription = await repo.create(
            user_id=user_id,
            tier=plan.tier,
            status=SubscriptionStatus.ACTIVE,
            razorpay_order_id=order["id"],
        )
        
        key_id = settings.razorpay_key_id if hasattr(settings, 'razorpay_key_id') else "mock_key"
        return CreateOrderResponse(
            razorpay_order_id=order["id"],
            amount=float(amount_paise / 100),
            currency="INR",
            key_id=key_id,
        )

    async def verify_payment(
        self,
        order_id: str,
        payment_id: str,
        signature: str,
        user_id: UUID,
        db: AsyncSession,
    ) -> bool:
        expected_signature = hmac.new(
            (settings.razorpay_key_secret if hasattr(settings, 'razorpay_key_secret') else "mock_secret").encode(),
            f"{order_id}|{payment_id}".encode(),
            hashlib.sha256,
        ).hexdigest()
        
        if signature != expected_signature:
            logger.error(f"Payment signature mismatch for order {order_id}")
            return False

        client = self._get_client()
        payment = client.payment.fetch(payment_id)
        
        payment_repo = BaseRepository(Payment, db)
        sub_repo = BaseRepository(Subscription, db)
        
        subscription = await sub_repo.find_one(razorpay_order_id=order_id)
        if not subscription:
            logger.error(f"No subscription found for order {order_id}")
            return False

        await payment_repo.create(
            user_id=user_id,
            subscription_id=subscription.id,
            razorpay_payment_id=payment_id,
            razorpay_order_id=order_id,
            amount=float(payment.get("amount", 0)) / 100,
            currency=payment.get("currency", "INR"),
            status=PaymentStatus.SUCCESS,
            tier=subscription.tier.value,
            payment_method=payment.get("method", "unknown"),
            paid_at=datetime.now(timezone.utc),
        )

        await sub_repo.update(
            subscription.id,
            razorpay_subscription_id=payment_id,
            status=SubscriptionStatus.ACTIVE,
            current_period_start=datetime.now(timezone.utc),
            current_period_end=datetime.now(timezone.utc).replace(day=28) if hasattr(datetime.now(timezone.utc), 'day') else datetime.now(timezone.utc),
        )

        return True

    async def get_user_subscription(self, user_id: UUID, db: AsyncSession) -> Optional[SubscriptionResponse]:
        repo = BaseRepository(Subscription, db)
        sub = await repo.find_one(user_id=user_id)
        if not sub:
            plan = PLANS["free"]
            return SubscriptionResponse(
                id=UUID(int=0),
                tier="free",
                status="active",
                features={f.name.lower().replace(" ", "_"): f.included for f in plan.features},
                created_at=datetime.now(timezone.utc),
                updated_at=datetime.now(timezone.utc),
            )
        return SubscriptionResponse(
            id=sub.id,
            tier=sub.tier.value,
            status=sub.status.value,
            current_period_start=sub.current_period_start,
            current_period_end=sub.current_period_end,
            cancelled_at=sub.cancelled_at,
            created_at=sub.created_at,
            updated_at=sub.updated_at,
        )

    async def get_payment_history(self, user_id: UUID, db: AsyncSession) -> PaymentHistoryResponse:
        repo = BaseRepository(Payment, db)
        payments = await repo.find_all(user_id=user_id)
        return PaymentHistoryResponse(
            payments=[
                PaymentResp(
                    id=p.id,
                    amount=p.amount,
                    currency=p.currency,
                    status=p.status.value,
                    tier=p.tier,
                    payment_method=p.payment_method,
                    invoice_url=p.invoice_url,
                    paid_at=p.paid_at,
                    created_at=p.created_at,
                )
                for p in payments
            ],
            total=len(payments),
        )

    async def cancel_subscription(self, user_id: UUID, db: AsyncSession) -> dict:
        repo = BaseRepository(Subscription, db)
        sub = await repo.find_one(user_id=user_id)
        if not sub or sub.tier == SubscriptionTier.FREE:
            raise ValueError("No active paid subscription to cancel")
        
        await repo.update(
            sub.id,
            status=SubscriptionStatus.CANCELLED,
            cancelled_at=datetime.now(timezone.utc),
        )
        return {"message": "Subscription cancelled", "effective_date": sub.current_period_end}


billing_service = BillingService()
