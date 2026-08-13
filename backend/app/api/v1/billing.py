from __future__ import annotations

import logging
from typing import Optional
from uuid import UUID

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.database import get_session
from app.core.dependencies import get_current_user
from app.schemas.billing import (
    CancelSubscriptionResponse,
    CreateOrderRequest,
    CreateOrderResponse,
    InvoiceResponse,
    PaymentHistoryResponse,
    PaymentResponse,
    PlanResponse,
    SubscriptionResponse,
    VerifyPaymentRequest,
)
from app.schemas.common import MessageResponse
from app.schemas.user import UserResponse
from app.services.billing import billing_service

logger = logging.getLogger(__name__)

router = APIRouter()


@router.get("/plans", response_model=list[PlanResponse])
async def get_plans():
    return billing_service.get_plans()


@router.get("/plans/{plan_id}", response_model=PlanResponse)
async def get_plan(plan_id: str):
    plan = billing_service.get_plan(plan_id)
    if not plan:
        raise HTTPException(status_code=404, detail="Plan not found")
    return plan


@router.post("/create-order", response_model=CreateOrderResponse)
async def create_order(
    request: CreateOrderRequest,
    current_user: UserResponse = Depends(get_current_user),
    db: AsyncSession = Depends(get_session),
):
    try:
        return await billing_service.create_order(request.plan_id, current_user.id, db)
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    except Exception as e:
        logger.error(f"Order creation failed: {e}")
        raise HTTPException(status_code=500, detail="Failed to create order")


@router.post("/verify-payment", response_model=MessageResponse)
async def verify_payment(
    request: VerifyPaymentRequest,
    current_user: UserResponse = Depends(get_current_user),
    db: AsyncSession = Depends(get_session),
):
    success = await billing_service.verify_payment(
        request.razorpay_order_id,
        request.razorpay_payment_id,
        request.razorpay_signature,
        current_user.id,
        db,
    )
    if not success:
        raise HTTPException(status_code=400, detail="Payment verification failed")
    return MessageResponse(message="Payment verified and subscription activated")


@router.get("/subscription", response_model=SubscriptionResponse)
async def get_subscription(
    current_user: UserResponse = Depends(get_current_user),
    db: AsyncSession = Depends(get_session),
):
    return await billing_service.get_user_subscription(current_user.id, db)


@router.post("/subscription/cancel", response_model=MessageResponse)
async def cancel_subscription(
    current_user: UserResponse = Depends(get_current_user),
    db: AsyncSession = Depends(get_session),
):
    try:
        result = await billing_service.cancel_subscription(current_user.id, db)
        return MessageResponse(message=result["message"])
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))


@router.get("/payments", response_model=PaymentHistoryResponse)
async def get_payment_history(
    current_user: UserResponse = Depends(get_current_user),
    db: AsyncSession = Depends(get_session),
):
    return await billing_service.get_payment_history(current_user.id, db)
