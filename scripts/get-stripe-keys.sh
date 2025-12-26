#!/bin/bash

# Script to get Stripe keys using Stripe CLI

echo "🔑 Getting Stripe API Keys..."

# Check if stripe CLI is installed
if ! command -v stripe &> /dev/null; then
    echo "❌ Stripe CLI is not installed. Please install it first:"
    echo "   brew install stripe/stripe-cli/stripe"
    exit 1
fi

# Get publishable key
PUBLISHABLE_KEY=$(stripe keys --list | grep "pk_test" | head -1 | awk '{print $1}')

# Get secret key
SECRET_KEY=$(stripe keys --list | grep "sk_test" | head -1 | awk '{print $1}')

if [ -z "$PUBLISHABLE_KEY" ] || [ -z "$SECRET_KEY" ]; then
    echo "⚠️  No test keys found. Logging in to Stripe..."
    stripe login
    
    # Try again after login
    PUBLISHABLE_KEY=$(stripe keys --list | grep "pk_test" | head -1 | awk '{print $1}')
    SECRET_KEY=$(stripe keys --list | grep "sk_test" | head -1 | awk '{print $1}')
fi

if [ -z "$PUBLISHABLE_KEY" ] || [ -z "$SECRET_KEY" ]; then
    echo "❌ Failed to get Stripe keys. Please run 'stripe login' manually."
    exit 1
fi

echo ""
echo "✅ Stripe Keys Found:"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "PUBLISHABLE KEY: $PUBLISHABLE_KEY"
echo "SECRET KEY: $SECRET_KEY"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""
echo "📝 Add these to your .env files:"
echo ""
echo "Backend (.env):"
echo "STRIPE_SECRET_KEY=$SECRET_KEY"
echo ""
echo "Frontend (.env.local):"
echo "NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=$PUBLISHABLE_KEY"
echo ""

# Try to set webhook secret
echo "🔔 Setting up webhook secret..."
WEBHOOK_SECRET=$(stripe listen --print-secret 2>&1 | head -1)
if [[ $WEBHOOK_SECRET == whsec_* ]]; then
    echo "STRIPE_WEBHOOK_SECRET=$WEBHOOK_SECRET"
    echo ""
fi

echo "💡 To forward webhooks to your local server, run:"
echo "   stripe listen --forward-to localhost:3000/payments/webhook"

