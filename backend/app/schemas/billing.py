from __future__ import annotations

from datetime import datetime
from decimal import Decimal
from typing import Any, Dict, List, Optional
from uuid import UUID

from pydantic import BaseModel, Field


class PlanFeature(BaseModel):
    name: str
    description: str
    included: bool
    limit: Optional[str] = None


class PlanResponse(BaseModel):
    id: str
    name: str
    tier: str
    price: float
    currency: str = "INR"
    interval: str = "month"
    description: str
    features: list[PlanFeature]
    popular: bool = False
    badge: Optional[str] = None


class CreateOrderRequest(BaseModel):
    plan_id: str
    coupon_code: Optional[str] = None


class CreateOrderResponse(BaseModel):
    razorpay_order_id: str
    amount: float
    currency: str = "INR"
    key_id: str


class VerifyPaymentRequest(BaseModel):
    razorpay_order_id: str
    razorpay_payment_id: str
    razorpay_signature: str


class SubscriptionResponse(BaseModel):
    id: UUID
    tier: str
    status: str
    current_period_start: Optional[datetime] = None
    current_period_end: Optional[datetime] = None
    cancelled_at: Optional[datetime] = None
    features: Optional[Dict[str, Any]] = None
    created_at: datetime
    updated_at: datetime


class PaymentResponse(BaseModel):
    id: UUID
    amount: float
    currency: str
    status: str
    tier: str
    payment_method: Optional[str] = None
    invoice_url: Optional[str] = None
    paid_at: Optional[datetime] = None
    created_at: datetime


class PaymentHistoryResponse(BaseModel):
    payments: list[PaymentResponse]
    total: int


class CancelSubscriptionResponse(BaseModel):
    message: str
    effective_date: Optional[datetime] = None


class InvoiceResponse(BaseModel):
    id: str
    amount: float
    currency: str
    status: str
    date: datetime
    items: list[Dict[str, Any]]
    pdf_url: Optional[str] = None
