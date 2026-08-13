"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Loader2, Check, ShoppingCart } from "lucide-react"
import { toast } from "@/hooks/use-toast"
import apiClient from "@/lib/api-client"
import { useRouter } from "next/navigation"

const plans = [
  { name: "Free", price: "₹0", description: "Basic features for getting started", features: ["5 notes", "3 quizzes/month", "Basic AI chat", "Flashcard access"], popular: false, tier: "free" },
  { name: "Pro", price: "₹499", period: "/mo", description: "Perfect for serious students", features: ["Unlimited notes", "Unlimited quizzes", "Advanced AI chat", "Voice chat", "Study planner", "Exam prep"], popular: true, tier: "pro" },
  { name: "Premium", price: "₹999", period: "/mo", description: "Everything for academic excellence", features: ["Everything in Pro", "Mock interviews", "Career guidance", "Coding assistant", "Priority support"], popular: false, tier: "premium" },
]

export default function PricingPage() {
  const router = useRouter()
  const [isLoading, setIsLoading] = useState<string | null>(null)
  const [currentPlan] = useState("free")

  const handleSubscribe = async (tier: string) => {
    setIsLoading(tier)
    try {
      await apiClient.post("/api/v1/premium/subscribe", { tier })
      toast({ title: "Success", description: `Subscribed to ${tier} plan!`, variant: "success" })
      router.push("/dashboard")
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Something went wrong"
      toast({ title: "Error", description: msg, variant: "destructive" })
    } finally {
      setIsLoading(null)
    }
  }

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-3xl font-bold flex items-center gap-2">
          <ShoppingCart className="h-7 w-7 text-primary" /> Pricing
        </h1>
        <p className="text-muted-foreground">Choose the plan that fits your study needs</p>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {plans.map((plan) => (
          <Card key={plan.tier} className={`relative flex flex-col ${plan.popular ? "border-primary shadow-lg" : ""}`}>
            {plan.popular && <Badge className="absolute -top-3 left-1/2 -translate-x-1/2">Popular</Badge>}
            <CardHeader>
              <CardTitle className="text-xl">{plan.name}</CardTitle>
              <div className="flex items-baseline gap-1">
                <span className="text-3xl font-bold">{plan.price}</span>
                {plan.period && <span className="text-muted-foreground">{plan.period}</span>}
              </div>
              <CardDescription>{plan.description}</CardDescription>
            </CardHeader>
            <CardContent className="flex-1">
              <ul className="space-y-2">
                {plan.features.map((f) => (
                  <li key={f} className="flex items-center gap-2 text-sm">
                    <Check className="h-4 w-4 text-green-500 shrink-0" /> {f}
                  </li>
                ))}
              </ul>
            </CardContent>
            <CardFooter>
              {plan.tier === currentPlan ? (
                <Badge variant="secondary" className="w-full justify-center py-2">Current Plan</Badge>
              ) : (
                <Button className="w-full" onClick={() => handleSubscribe(plan.tier)} disabled={isLoading !== null}>
                  {isLoading === plan.tier ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : null}
                  {plan.tier === "free" ? "Downgrade" : "Subscribe"}
                </Button>
              )}
            </CardFooter>
          </Card>
        ))}
      </div>
    </div>
  )
}
